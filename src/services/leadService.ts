import crypto from 'node:crypto';
import type { Filter } from 'mongodb';
import { getCollections } from '../db/database';
import type { ContactLeadDoc } from '../db/database';
import {
  AppError,
  LEAD_STATUSES,
  LOCALES,
  WEBHOOK_SYNC_STATUSES,
} from '../types/cms';
import type {
  BulkLeadSyncResult,
  ContactLead,
  CreateLeadInput,
  DeviceClass,
  GoogleSheetTestResult,
  LeadFilterQuery,
  LeadSpamSignals,
  LeadStatus,
  Locale,
  SiteSettings,
  SpamBulkScanResult,
  SpamEvaluationResult,
  UpdateLeadInput,
  WebhookTestResult,
} from '../types/cms';
import { recordEvent } from './analyticsService';
import {
  isGoogleSheetSyncReady,
  syncLeadToGoogleSheet,
  testAndInitializeGoogleSheet,
} from './googleSheetsService';
import {
  appendSpamBlockedDomain,
  cacheGoogleSheetMetadata,
  getSiteSettings,
  isValidWebhookUrl,
} from './settingsService';
import {
  evaluateLeadSpam,
  extractEmailDomain,
  isFreeEmailProvider,
} from './spamService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBHOOK_TIMEOUT_MS = 3000;

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapLeadDoc(doc: ContactLeadDoc): ContactLead {
  const status: LeadStatus = (LEAD_STATUSES as readonly string[]).includes(doc.status)
    ? doc.status
    : 'New';
  const isSpam = typeof doc.isSpam === 'boolean' ? doc.isSpam : status === 'Spam';
  return {
    id: doc.id,
    referenceId: doc.referenceId,
    locale: (LOCALES as readonly string[]).includes(doc.locale) ? doc.locale : 'en',
    fullName: doc.fullName ?? '',
    email: doc.email ?? '',
    company: doc.company ?? '',
    phone: doc.phone ?? '',
    focusArea: doc.focusArea ?? '',
    monthlyVolume: doc.monthlyVolume ?? '',
    message: doc.message ?? '',
    sourcePage: doc.sourcePage || '/contact',
    status,
    adminNotes: doc.adminNotes ?? '',
    isSpam,
    spamScore: Number.isFinite(doc.spamScore) ? Number(doc.spamScore) : 0,
    spamReasons: Array.isArray(doc.spamReasons) ? doc.spamReasons.filter((r) => typeof r === 'string') : [],
    spamReviewedByAdmin: Boolean(doc.spamReviewedByAdmin),
    webhookStatus: (WEBHOOK_SYNC_STATUSES as readonly string[]).includes(doc.webhookStatus)
      ? doc.webhookStatus
      : 'not_configured',
    webhookAttempts: Number.isFinite(doc.webhookAttempts) ? doc.webhookAttempts : 0,
    webhookLastAttemptAt: doc.webhookLastAttemptAt ?? null,
    webhookLastStatusCode: doc.webhookLastStatusCode ?? null,
    webhookLastError: doc.webhookLastError ?? null,
    webhookSyncedAt: doc.webhookSyncedAt ?? null,
    createdAt: doc.createdAt ?? '',
    updatedAt: doc.updatedAt ?? '',
  };
}

interface SingleTargetDeliveryResult {
  ok: boolean;
  statusCode: number | null;
  error: string | null;
}

async function sendHttpWebhook(
  lead: ContactLead,
  webhookUrl: string,
  webhookSecret: string,
  attemptAt: string
): Promise<SingleTargetDeliveryResult> {
  const payload = {
    event: 'insource.lead.created',
    sentAt: attemptAt,
    lead: {
      id: lead.id,
      referenceId: lead.referenceId,
      locale: lead.locale,
      fullName: lead.fullName,
      email: lead.email,
      company: lead.company,
      phone: lead.phone,
      focusArea: lead.focusArea,
      monthlyVolume: lead.monthlyVolume,
      message: lead.message,
      sourcePage: lead.sourcePage,
      status: lead.status,
      createdAt: lead.createdAt,
    },
  };

  const body = JSON.stringify(payload);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'User-Agent': 'Insource-Webhook/1.0',
    'X-Insource-Event': 'insource.lead.created',
    'X-Insource-Delivery': crypto.randomUUID(),
  };

  if (webhookSecret.trim().length > 0) {
    const hmac = crypto.createHmac('sha256', webhookSecret.trim()).update(body, 'utf8').digest('hex');
    headers['X-Insource-Signature-256'] = `sha256=${hmac}`;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    if (response.ok) {
      return { ok: true, statusCode: response.status, error: null };
    }

    let snippet = '';
    try {
      const text = await response.text();
      snippet = text.replace(/\s+/g, ' ').trim().slice(0, 180);
    } catch {
      snippet = '';
    }
    return {
      ok: false,
      statusCode: response.status,
      error: `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240),
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      statusCode: null,
      error: rawMsg.trim().slice(0, 240) || 'Webhook delivery failed',
    };
  }
}

async function deliverLeadToConfiguredDestinations(
  lead: ContactLead,
  settings: SiteSettings,
  options: { checkExistingInSheet?: boolean | undefined } = {}
): Promise<boolean> {
  const { contactLeads } = getCollections();
  const attemptAt = new Date().toISOString();
  const hasGoogleSheet = isGoogleSheetSyncReady(settings);
  const hasWebhook = isValidWebhookUrl(settings.webhookUrl);

  if (!hasGoogleSheet && !hasWebhook) {
    return false;
  }

  const errors: string[] = [];
  let lastStatusCode: number | null = null;

  if (hasGoogleSheet) {
    const sheetRes = await syncLeadToGoogleSheet(lead, settings, {
      checkExisting: options.checkExistingInSheet,
    });
    if (sheetRes.statusCode !== null) {
      lastStatusCode = sheetRes.statusCode;
    }
    if (sheetRes.ok) {
      if (sheetRes.spreadsheetTitle && sheetRes.spreadsheetTitle !== settings.googleSheetTitle) {
        void cacheGoogleSheetMetadata(sheetRes.spreadsheetTitle).catch(() => {});
      }
    } else if (sheetRes.error) {
      errors.push(sheetRes.error);
    }
  }

  if (hasWebhook) {
    const hookRes = await sendHttpWebhook(
      lead,
      settings.webhookUrl,
      settings.webhookSecret,
      attemptAt
    );
    if (hookRes.statusCode !== null) {
      lastStatusCode = hookRes.statusCode;
    }
    if (!hookRes.ok && hookRes.error) {
      errors.push(hookRes.error);
    }
  }

  if (errors.length === 0) {
    await contactLeads.updateOne(
      { id: lead.id },
      {
        $set: {
          webhookStatus: 'synced',
          webhookLastAttemptAt: attemptAt,
          webhookLastStatusCode: lastStatusCode ?? 200,
          webhookLastError: null,
          webhookSyncedAt: attemptAt,
          updatedAt: attemptAt,
        },
        $inc: { webhookAttempts: 1 },
      }
    );
    return true;
  }

  await contactLeads.updateOne(
    { id: lead.id },
    {
      $set: {
        webhookStatus: 'failed',
        webhookLastAttemptAt: attemptAt,
        webhookLastStatusCode: lastStatusCode,
        webhookLastError: errors.join(' | ').slice(0, 240),
        updatedAt: attemptAt,
      },
      $inc: { webhookAttempts: 1 },
    }
  );
  return false;
}

export async function createLead(
  input: CreateLeadInput,
  telemetry?: { referrerHost?: string | undefined; deviceClass?: DeviceClass | undefined },
  spamSignals?: LeadSpamSignals
): Promise<ContactLead> {
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const company = input.company.trim();
  const phone = input.phone.trim();
  const focusArea = input.focusArea.trim();
  const monthlyVolume = (input.monthlyVolume ?? '').trim();
  const message = (input.message ?? '').trim();
  const locale: Locale = input.locale === 'ar' ? 'ar' : 'en';
  const sourcePage = input.sourcePage?.trim() || (locale === 'ar' ? '/ar/contact' : '/contact');

  if (!fullName || fullName.length > 200) {
    throw new AppError(400, 'Full name is required (max 200 characters).', 'VALIDATION_ERROR');
  }
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    throw new AppError(400, 'A valid corporate email address is required.', 'VALIDATION_ERROR');
  }
  if (!company || company.length > 200) {
    throw new AppError(400, 'Company name is required (max 200 characters).', 'VALIDATION_ERROR');
  }
  if (!phone || phone.length > 60) {
    throw new AppError(400, 'Phone or WhatsApp number is required (max 60 characters).', 'VALIDATION_ERROR');
  }
  if (!focusArea || focusArea.length > 200) {
    throw new AppError(400, 'Service or vertical selection is required.', 'VALIDATION_ERROR');
  }
  if (monthlyVolume.length > 200) {
    throw new AppError(400, 'Monthly volume exceeds maximum length.', 'VALIDATION_ERROR');
  }
  if (message.length > 5000) {
    throw new AppError(400, 'Message exceeds 5000 characters.', 'VALIDATION_ERROR');
  }

  const id = crypto.randomUUID();
  const referenceId = `INS-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;
  const nowIso = new Date().toISOString();

  const settings = await getSiteSettings();
  const spamEval = evaluateLeadSpam(
    {
      fullName,
      email,
      company,
      phone,
      focusArea,
      monthlyVolume,
      message,
      locale,
      sourcePage,
    },
    settings,
    spamSignals,
    { recordIpHit: true }
  );

  const hasAnySync = isGoogleSheetSyncReady(settings) || isValidWebhookUrl(settings.webhookUrl);
  const initialWebhookStatus = spamEval.isSpam
    ? 'skipped_spam'
    : hasAnySync
      ? 'pending'
      : 'not_configured';

  const { contactLeads } = getCollections();
  const doc: ContactLeadDoc = {
    id,
    referenceId,
    locale,
    fullName,
    email,
    company,
    phone,
    focusArea,
    monthlyVolume,
    message,
    sourcePage,
    status: spamEval.isSpam ? 'Spam' : 'New',
    adminNotes: '',
    isSpam: spamEval.isSpam,
    spamScore: spamEval.score,
    spamReasons: spamEval.reasons,
    spamReviewedByAdmin: false,
    webhookStatus: initialWebhookStatus,
    webhookAttempts: 0,
    webhookLastAttemptAt: null,
    webhookLastStatusCode: null,
    webhookLastError: null,
    webhookSyncedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await contactLeads.insertOne(doc);

  // Silent quarantine: spam does NOT count as a conversion and does NOT sync to Google Sheets or Webhooks
  if (!spamEval.isSpam) {
    try {
      await recordEvent({
        eventType: 'conversion',
        pagePath: sourcePage,
        locale,
        referrerHost: telemetry?.referrerHost ?? '',
        deviceClass: telemetry?.deviceClass ?? 'desktop',
      });
    } catch (err) {
      console.error('[analytics] Failed to record conversion:', err);
    }

    const created = mapLeadDoc(doc);
    if (hasAnySync) {
      await deliverLeadToConfiguredDestinations(created, settings, { checkExistingInSheet: false });
    }
    return (await getLeadById(id)) ?? created;
  }

  return mapLeadDoc(doc);
}

export async function getLeadById(id: string): Promise<ContactLead | null> {
  if (typeof id !== 'string' || !id.trim()) return null;
  const { contactLeads } = getCollections();
  const doc = await contactLeads.findOne({ id: id.trim() }, { projection: { _id: 0 } });
  return doc ? mapLeadDoc(doc) : null;
}

export async function listLeads(filters: LeadFilterQuery = {}): Promise<ContactLead[]> {
  const { contactLeads } = getCollections();
  const andConditions: Filter<ContactLeadDoc>[] = [];

  if (filters.status && LEAD_STATUSES.includes(filters.status)) {
    andConditions.push({ status: filters.status });
  }

  if (filters.locale && LOCALES.includes(filters.locale)) {
    andConditions.push({ locale: filters.locale });
  }

  if (filters.webhookStatus && WEBHOOK_SYNC_STATUSES.includes(filters.webhookStatus)) {
    andConditions.push({ webhookStatus: filters.webhookStatus });
  }

  if (filters.q && filters.q.trim().length > 0) {
    const regex = new RegExp(escapeRegex(filters.q.trim()), 'i');
    andConditions.push({
      $or: [
        { fullName: regex },
        { email: regex },
        { company: regex },
        { phone: regex },
        { referenceId: regex },
        { focusArea: regex },
        { message: regex },
      ],
    });
  }

  const filter: Filter<ContactLeadDoc> =
    andConditions.length === 0
      ? {}
      : andConditions.length === 1
        ? andConditions[0]!
        : { $and: andConditions };

  const docs = await contactLeads
    .find(filter, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  return docs.map(mapLeadDoc);
}

export async function updateLead(id: string, input: UpdateLeadInput): Promise<ContactLead | null> {
  const existing = await getLeadById(id);
  if (!existing) {
    return null;
  }

  let nextStatus: LeadStatus = existing.status;
  let nextIsSpam = existing.isSpam;
  let nextReviewed = existing.spamReviewedByAdmin;
  let nextReasons = existing.spamReasons;
  let nextWebhookStatus = existing.webhookStatus;

  if (input.status !== undefined) {
    if (!LEAD_STATUSES.includes(input.status)) {
      throw new AppError(400, 'Invalid lead status.', 'INVALID_LEAD_STATUS');
    }
    nextStatus = input.status;
  }

  if (input.markNotSpam === true) {
    nextStatus = input.status && input.status !== 'Spam' ? input.status : 'New';
    nextIsSpam = false;
    nextReviewed = true;
  } else if (input.markAsSpam === true) {
    nextStatus = 'Spam';
    nextIsSpam = true;
    nextReviewed = true;
    if (!nextReasons.includes('Marked as spam by admin')) {
      nextReasons = ['Marked as spam by admin', ...nextReasons].slice(0, 6);
    }
  } else if (input.status !== undefined) {
    if (input.status === 'Spam' && existing.status !== 'Spam') {
      nextIsSpam = true;
      nextReviewed = true;
      if (!nextReasons.includes('Marked as spam by admin')) {
        nextReasons = ['Marked as spam by admin', ...nextReasons].slice(0, 6);
      }
    } else if (input.status !== 'Spam' && existing.status === 'Spam') {
      nextIsSpam = false;
      nextReviewed = true;
    }
  }

  const restoredFromSpam = existing.isSpam && !nextIsSpam;
  if (nextIsSpam && existing.webhookStatus !== 'synced') {
    nextWebhookStatus = 'skipped_spam';
  }

  let nextNotes = existing.adminNotes;
  if (input.adminNotes !== undefined) {
    nextNotes = input.adminNotes.trim().slice(0, 4000);
  }

  const nowIso = new Date().toISOString();
  const { contactLeads } = getCollections();
  await contactLeads.updateOne(
    { id: existing.id },
    {
      $set: {
        status: nextStatus,
        adminNotes: nextNotes,
        isSpam: nextIsSpam,
        spamReviewedByAdmin: nextReviewed,
        spamReasons: nextReasons,
        webhookStatus: nextWebhookStatus,
        updatedAt: nowIso,
      },
    }
  );

  // Optionally add non-free corporate spam sender domain to blocklist
  if (input.blockSenderDomain === true && nextIsSpam) {
    const domain = extractEmailDomain(existing.email);
    if (domain && !isFreeEmailProvider(domain)) {
      await appendSpamBlockedDomain(domain);
    }
  }

  let updated = await getLeadById(existing.id);

  if (updated && !updated.isSpam) {
    const settings = await getSiteSettings();
    const hasGoogleSheet = isGoogleSheetSyncReady(settings);
    const hasWebhook = isValidWebhookUrl(settings.webhookUrl);

    if (restoredFromSpam && (hasGoogleSheet || hasWebhook) && updated.webhookStatus !== 'synced') {
      await deliverLeadToConfiguredDestinations(updated, settings, { checkExistingInSheet: true });
      updated = await getLeadById(existing.id);
    } else if (hasGoogleSheet) {
      // If Direct Google Sheets is active, keep the spreadsheet row's status & notes up to date in-place
      void syncLeadToGoogleSheet(updated, settings, { checkExisting: true }).catch((err) => {
        console.error('[google-sheets] Background row status sync failed:', err);
      });
    }
  }

  return updated;
}

export async function deleteLead(id: string): Promise<boolean> {
  if (typeof id !== 'string' || !id.trim()) return false;
  const { contactLeads } = getCollections();
  const res = await contactLeads.deleteOne({ id: id.trim() });
  return res.deletedCount > 0;
}

export async function scanExistingLeadsForSpam(): Promise<SpamBulkScanResult> {
  const settings = await getSiteSettings();
  const { contactLeads } = getCollections();
  const docs = await contactLeads
    .find({}, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  let scanned = 0;
  let flagged = 0;
  let alreadySpam = 0;
  let skippedReviewed = 0;
  const nowIso = new Date().toISOString();

  for (const doc of docs) {
    const lead = mapLeadDoc(doc);
    if (lead.status === 'Spam' || lead.isSpam) {
      alreadySpam += 1;
      continue;
    }
    if (lead.spamReviewedByAdmin || lead.status === 'Replied') {
      skippedReviewed += 1;
      continue;
    }

    scanned += 1;
    const evaluation = evaluateLeadSpam(
      {
        fullName: lead.fullName,
        email: lead.email,
        company: lead.company,
        phone: lead.phone,
        focusArea: lead.focusArea,
        monthlyVolume: lead.monthlyVolume,
        message: lead.message,
        locale: lead.locale,
        sourcePage: lead.sourcePage,
      },
      settings,
      undefined,
      { recordIpHit: false }
    );

    if (evaluation.isSpam) {
      flagged += 1;
      await contactLeads.updateOne(
        { id: lead.id },
        {
          $set: {
            status: 'Spam',
            isSpam: true,
            spamScore: evaluation.score,
            spamReasons: evaluation.reasons,
            webhookStatus: lead.webhookStatus === 'synced' ? 'synced' : 'skipped_spam',
            updatedAt: nowIso,
          },
        }
      );
    } else if (evaluation.score !== lead.spamScore) {
      await contactLeads.updateOne(
        { id: lead.id },
        {
          $set: {
            spamScore: evaluation.score,
            spamReasons: evaluation.reasons,
          },
        }
      );
    }
  }

  return {
    scanned,
    flagged,
    alreadySpam,
    skippedReviewed,
  };
}

export async function testSpamRules(input: Partial<CreateLeadInput>): Promise<SpamEvaluationResult> {
  const settings = await getSiteSettings();
  return evaluateLeadSpam(
    {
      fullName: (input.fullName ?? '').trim() || 'Test Sender',
      email: (input.email ?? '').trim() || 'sender@example.com',
      company: (input.company ?? '').trim() || 'Test Company',
      phone: (input.phone ?? '').trim() || '+201000000000',
      focusArea: (input.focusArea ?? '').trim() || 'Other',
      message: (input.message ?? '').trim(),
    },
    settings,
    undefined,
    { recordIpHit: false }
  );
}

export async function retryLeadWebhook(id: string): Promise<ContactLead | null> {
  const existing = await getLeadById(id);
  if (!existing) {
    return null;
  }

  if (existing.isSpam || existing.status === 'Spam') {
    throw new AppError(
      400,
      'Mark this lead as "Not Spam" before syncing it to Google Sheets or Webhook.',
      'SPAM_SYNC_BLOCKED'
    );
  }

  const settings = await getSiteSettings();
  const hasGoogleSheet = isGoogleSheetSyncReady(settings);
  const hasWebhook = isValidWebhookUrl(settings.webhookUrl);
  if (!hasGoogleSheet && !hasWebhook) {
    throw new AppError(
      400,
      'No Google Sheet or Webhook URL is configured. Connect a Google Sheet link or save a webhook URL first.',
      'SYNC_NOT_CONFIGURED'
    );
  }

  await deliverLeadToConfiguredDestinations(existing, settings, { checkExistingInSheet: true });
  return getLeadById(existing.id);
}

export async function syncAllUnsyncedLeads(): Promise<BulkLeadSyncResult> {
  const settings = await getSiteSettings();
  const hasGoogleSheet = isGoogleSheetSyncReady(settings);
  const hasWebhook = isValidWebhookUrl(settings.webhookUrl);
  if (!hasGoogleSheet && !hasWebhook) {
    throw new AppError(
      400,
      'Connect your Google Sheet (and Service Account key) or save a webhook URL before syncing leads.',
      'SYNC_NOT_CONFIGURED'
    );
  }

  const { contactLeads } = getCollections();
  const docs = await contactLeads
    .find(
      {
        webhookStatus: { $nin: ['synced', 'skipped_spam'] },
        status: { $ne: 'Spam' },
        isSpam: { $ne: true },
      },
      { projection: { _id: 0 } }
    )
    .sort({ createdAt: 1 })
    .limit(100)
    .toArray();

  let synced = 0;
  let failed = 0;

  for (const doc of docs) {
    const ok = await deliverLeadToConfiguredDestinations(mapLeadDoc(doc), settings, {
      checkExistingInSheet: true,
    });
    if (ok) synced += 1;
    else failed += 1;
  }

  return {
    total: docs.length,
    synced,
    failed,
  };
}

export async function testGoogleSheetConnection(): Promise<GoogleSheetTestResult> {
  const settings = await getSiteSettings();
  const result = await testAndInitializeGoogleSheet(settings);
  if (result.ok && result.spreadsheetTitle) {
    await cacheGoogleSheetMetadata(result.spreadsheetTitle);
  }
  return result;
}

export async function testWebhook(): Promise<WebhookTestResult> {
  const settings = await getSiteSettings();
  if (!isValidWebhookUrl(settings.webhookUrl)) {
    throw new AppError(
      400,
      'Webhook URL is not configured. Save a valid http:// or https:// webhook URL first.',
      'WEBHOOK_NOT_CONFIGURED'
    );
  }

  const started = Date.now();
  const sentAt = new Date(started).toISOString();
  const payload = {
    event: 'insource.webhook.test',
    sentAt,
    message: 'Test webhook delivery from Insource Admin',
  };
  const body = JSON.stringify(payload);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'User-Agent': 'Insource-Webhook/1.0',
    'X-Insource-Event': 'insource.webhook.test',
    'X-Insource-Delivery': crypto.randomUUID(),
  };

  if (settings.webhookSecret.trim().length > 0) {
    const hmac = crypto
      .createHmac('sha256', settings.webhookSecret.trim())
      .update(body, 'utf8')
      .digest('hex');
    headers['X-Insource-Signature-256'] = `sha256=${hmac}`;
  }

  try {
    const res = await fetch(settings.webhookUrl, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    const latencyMs = Date.now() - started;
    if (res.ok) {
      return { ok: true, statusCode: res.status, latencyMs, error: null };
    }

    let snippet = '';
    try {
      snippet = (await res.text()).replace(/\s+/g, ' ').trim().slice(0, 180);
    } catch {
      snippet = '';
    }

    return {
      ok: false,
      statusCode: res.status,
      latencyMs,
      error: `HTTP ${res.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240),
    };
  } catch (err) {
    const latencyMs = Date.now() - started;
    const rawMsg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      statusCode: null,
      latencyMs,
      error: rawMsg.trim().slice(0, 240) || 'Test webhook request failed',
    };
  }
}

export function escapeCsvCell(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) {
    return '""';
  }
  let str = typeof raw === 'number' ? String(raw) : raw;
  if (/^[\t\r ]*[=+\-@]|^[\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function exportLeadsCsv(filters: LeadFilterQuery = {}): Promise<string> {
  const allMatching = await listLeads(filters);
  const leads =
    filters.status === 'Spam'
      ? allMatching
      : allMatching.filter((lead) => lead.status !== 'Spam' && !lead.isSpam);

  const headers = [
    'Reference ID',
    'Created At',
    'Locale',
    'Status',
    'Spam Score',
    'Full Name',
    'Email',
    'Company',
    'Phone',
    'Focus Area',
    'Monthly Volume',
    'Message',
    'Source Page',
    'Sync Status',
    'Sync Attempts',
    'Sync Last Error',
    'Admin Notes',
  ];

  const rows: string[] = [headers.map((h) => escapeCsvCell(h)).join(',')];
  for (const lead of leads) {
    rows.push(
      [
        lead.referenceId,
        lead.createdAt,
        lead.locale,
        lead.status,
        lead.spamScore,
        lead.fullName,
        lead.email,
        lead.company,
        lead.phone,
        lead.focusArea,
        lead.monthlyVolume,
        lead.message,
        lead.sourcePage,
        lead.webhookStatus,
        lead.webhookAttempts,
        lead.webhookLastError,
        lead.adminNotes,
      ]
        .map((cell) => escapeCsvCell(cell))
        .join(',')
    );
  }

  return `\uFEFF${rows.join('\r\n')}\r\n`;
}
