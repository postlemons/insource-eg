import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import {
  getDb,
  readEnum,
  readNullableNumber,
  readNullableString,
  readNumber,
  readString,
} from '../db/database';
import {
  AppError,
  LEAD_STATUSES,
  LOCALES,
  WEBHOOK_SYNC_STATUSES,
} from '../types/cms';
import type {
  ContactLead,
  CreateLeadInput,
  DatabaseRow,
  DeviceClass,
  LeadFilterQuery,
  LeadStatus,
  Locale,
  UpdateLeadInput,
  WebhookTestResult,
} from '../types/cms';
import { recordEvent } from './analyticsService';
import { getSiteSettings, isValidWebhookUrl } from './settingsService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBHOOK_TIMEOUT_MS = 3000;

function mapLeadRow(row: DatabaseRow): ContactLead {
  return {
    id: readString(row, 'id'),
    referenceId: readString(row, 'reference_id'),
    locale: readEnum(row, 'locale', LOCALES, 'en'),
    fullName: readString(row, 'full_name'),
    email: readString(row, 'email'),
    company: readString(row, 'company'),
    phone: readString(row, 'phone'),
    focusArea: readString(row, 'focus_area'),
    monthlyVolume: readString(row, 'monthly_volume'),
    message: readString(row, 'message'),
    sourcePage: readString(row, 'source_page', '/contact'),
    status: readEnum(row, 'status', LEAD_STATUSES, 'New'),
    adminNotes: readString(row, 'admin_notes'),
    webhookStatus: readEnum(row, 'webhook_status', WEBHOOK_SYNC_STATUSES, 'not_configured'),
    webhookAttempts: readNumber(row, 'webhook_attempts', 0),
    webhookLastAttemptAt: readNullableString(row, 'webhook_last_attempt_at'),
    webhookLastStatusCode: readNullableNumber(row, 'webhook_last_status_code'),
    webhookLastError: readNullableString(row, 'webhook_last_error'),
    webhookSyncedAt: readNullableString(row, 'webhook_synced_at'),
    createdAt: readString(row, 'created_at'),
    updatedAt: readString(row, 'updated_at'),
  };
}

function escapeLikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

async function deliverWebhookForLead(
  db: DatabaseSync,
  lead: ContactLead,
  webhookUrl: string,
  webhookSecret: string
): Promise<void> {
  const attemptAt = new Date().toISOString();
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
      db.prepare(
        `UPDATE contact_leads
         SET webhook_status = 'synced',
             webhook_attempts = webhook_attempts + 1,
             webhook_last_attempt_at = ?,
             webhook_last_status_code = ?,
             webhook_last_error = NULL,
             webhook_synced_at = ?,
             updated_at = ?
         WHERE id = ?`
      ).run(attemptAt, response.status, attemptAt, attemptAt, lead.id);
      return;
    }

    let snippet = '';
    try {
      const text = await response.text();
      snippet = text.replace(/\s+/g, ' ').trim().slice(0, 180);
    } catch {
      snippet = '';
    }
    const errMsg = `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240);

    db.prepare(
      `UPDATE contact_leads
       SET webhook_status = 'failed',
           webhook_attempts = webhook_attempts + 1,
           webhook_last_attempt_at = ?,
           webhook_last_status_code = ?,
           webhook_last_error = ?,
           updated_at = ?
       WHERE id = ?`
    ).run(attemptAt, response.status, errMsg, attemptAt, lead.id);
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const errMsg = rawMsg.trim().slice(0, 240) || 'Webhook delivery failed';

    db.prepare(
      `UPDATE contact_leads
       SET webhook_status = 'failed',
           webhook_attempts = webhook_attempts + 1,
           webhook_last_attempt_at = ?,
           webhook_last_status_code = NULL,
           webhook_last_error = ?,
           updated_at = ?
       WHERE id = ?`
    ).run(attemptAt, errMsg, attemptAt, lead.id);
  }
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

  const settings = getSiteSettings();
  const hasWebhook = isValidWebhookUrl(settings.webhookUrl);
  const initialWebhookStatus = hasWebhook ? 'pending' : 'not_configured';

  const db = getDb();
  db.prepare(
    `INSERT INTO contact_leads (
       id, reference_id, locale, full_name, email, company, phone,
       focus_area, monthly_volume, message, source_page,
       status, admin_notes, webhook_status, webhook_attempts,
       created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, 0, ?, ?)`
  ).run(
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
    initialWebhookStatus,
    nowIso,
    nowIso
  );

  try {
    recordEvent(
      'conversion',
      sourcePage,
      locale,
      telemetry?.referrerHost ?? '',
      telemetry?.deviceClass ?? 'desktop'
    );
  } catch (err) {
    console.error('[analytics] Failed to record conversion:', err);
  }

  const created = getLeadById(id);
  if (!created) {
    throw new AppError(500, 'Failed to persist lead submission.', 'DB_ERROR');
  }

  if (hasWebhook) {
    await deliverWebhookForLead(db, created, settings.webhookUrl, settings.webhookSecret);
  }

  return getLeadById(id) ?? created;
}

export function getLeadById(id: string): ContactLead | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM contact_leads WHERE id = ?').get(id) as
    | DatabaseRow
    | undefined;
  return row ? mapLeadRow(row) : null;
}

export function listLeads(filters: LeadFilterQuery = {}): ContactLead[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string> = [];

  if (filters.status && LEAD_STATUSES.includes(filters.status)) {
    conditions.push('status = ?');
    params.push(filters.status);
  }

  if (filters.locale && LOCALES.includes(filters.locale)) {
    conditions.push('locale = ?');
    params.push(filters.locale);
  }

  if (filters.webhookStatus && WEBHOOK_SYNC_STATUSES.includes(filters.webhookStatus)) {
    conditions.push('webhook_status = ?');
    params.push(filters.webhookStatus);
  }

  if (filters.q && filters.q.trim().length > 0) {
    const pattern = `%${escapeLikePattern(filters.q.trim())}%`;
    conditions.push(
      `(full_name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR reference_id LIKE ? ESCAPE '\\' OR focus_area LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')`
    );
    params.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM contact_leads ${whereClause} ORDER BY created_at DESC`)
    .all(...params) as DatabaseRow[];

  return rows.map(mapLeadRow);
}

export function updateLead(id: string, input: UpdateLeadInput): ContactLead | null {
  const existing = getLeadById(id);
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
  const db = getDb();
  db.prepare(
    `UPDATE contact_leads
     SET status = ?, admin_notes = ?, updated_at = ?
     WHERE id = ?`
  ).run(nextStatus, nextNotes, nowIso, id);

  return getLeadById(id);
}

export async function retryLeadWebhook(id: string): Promise<ContactLead | null> {
  const existing = getLeadById(id);
  if (!existing) {
    return null;
  }

  const settings = getSiteSettings();
  if (!isValidWebhookUrl(settings.webhookUrl)) {
    throw new AppError(
      400,
      'Webhook URL is not configured. Save a valid http:// or https:// webhook URL first.',
      'WEBHOOK_NOT_CONFIGURED'
    );
  }

  const db = getDb();
  await deliverWebhookForLead(db, existing, settings.webhookUrl, settings.webhookSecret);
  return getLeadById(id);
}

export async function testWebhook(): Promise<WebhookTestResult> {
  const settings = getSiteSettings();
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

export function exportLeadsCsv(filters: LeadFilterQuery = {}): string {
  const leads = listLeads(filters);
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
    'Webhook Status',
    'Webhook Attempts',
    'Webhook Last Error',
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
