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
  LeadStatus,
  Locale,
  SiteSettings,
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
  cacheGoogleSheetMetadata,
  getSiteSettings,
  isValidWebhookUrl,
} from './settingsService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBHOOK_TIMEOUT_MS = 3000;

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapLeadDoc(doc: ContactLeadDoc): ContactLead {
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
    status: (LEAD_STATUSES as readonly string[]).includes(doc.status) ? doc.status : 'New',
    adminNotes: doc.adminNotes ?? '',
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
  telemetry?: { referrerHost?: string | undefined; deviceClass?: DeviceClass | undefined }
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
  const hasAnySync = isGoogleSheetSyncReady(settings) || isValidWebhookUrl(settings.webhookUrl);
  const initialWebhookStatus = hasAnySync ? 'pending' : 'not_configured';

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
    status: 'New',
    adminNotes: '',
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
  if (input.status !== undefined) {
    if (!LEAD_STATUSES.includes(input.status)) {
      throw new AppError(400, 'Invalid lead status.', 'INVALID_LEAD_STATUS');
    }
    nextStatus = input.status;
  }

  let nextNotes = existing.adminNotes;
  if (input.adminNotes !== undefined) {
    nextNotes = input.adminNotes.trim().slice(0, 4000);
  }

  const nowIso = new Date().toISOString();
  const { contactLeads } = getCollections();
  await contactLeads.updateOne(
    { id: existing.id },
    { $set: { status: nextStatus, adminNotes: nextNotes, updatedAt: nowIso } }
  );

  const updated = await getLeadById(existing.id);

  // If Direct Google Sheets is active, keep the spreadsheet row's status & notes up to date in-place
  if (updated) {
    const settings = await getSiteSettings();
    if (isGoogleSheetSyncReady(settings)) {
      void syncLeadToGoogleSheet(updated, settings, { checkExisting: true }).catch((err) => {
        console.error('[google-sheets] Background row status sync failed:', err);
      });
    }
  }

  return updated;
}

export async function retryLeadWebhook(id: string): Promise<ContactLead | null> {
  const existing = await getLeadById(id);
  if (!existing) {
    return null;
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
    .find({ webhookStatus: { $ne: 'synced' } }, { projection: { _id: 0 } })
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
  const leads = await listLeads(filters);
  const headers = [
    'Reference ID',
    'Created At',
    'Locale',
    'Status',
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
