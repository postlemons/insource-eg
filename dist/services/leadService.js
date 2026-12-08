"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLead = createLead;
exports.getLeadById = getLeadById;
exports.listLeads = listLeads;
exports.updateLead = updateLead;
exports.retryLeadWebhook = retryLeadWebhook;
exports.testWebhook = testWebhook;
exports.escapeCsvCell = escapeCsvCell;
exports.exportLeadsCsv = exportLeadsCsv;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const cms_1 = require("../types/cms");
const analyticsService_1 = require("./analyticsService");
const settingsService_1 = require("./settingsService");
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEBHOOK_TIMEOUT_MS = 3000;
function mapLeadRow(row) {
    return {
        id: (0, database_1.readString)(row, 'id'),
        referenceId: (0, database_1.readString)(row, 'reference_id'),
        locale: (0, database_1.readEnum)(row, 'locale', cms_1.LOCALES, 'en'),
        fullName: (0, database_1.readString)(row, 'full_name'),
        email: (0, database_1.readString)(row, 'email'),
        company: (0, database_1.readString)(row, 'company'),
        phone: (0, database_1.readString)(row, 'phone'),
        focusArea: (0, database_1.readString)(row, 'focus_area'),
        monthlyVolume: (0, database_1.readString)(row, 'monthly_volume'),
        message: (0, database_1.readString)(row, 'message'),
        sourcePage: (0, database_1.readString)(row, 'source_page', '/contact'),
        status: (0, database_1.readEnum)(row, 'status', cms_1.LEAD_STATUSES, 'New'),
        adminNotes: (0, database_1.readString)(row, 'admin_notes'),
        webhookStatus: (0, database_1.readEnum)(row, 'webhook_status', cms_1.WEBHOOK_SYNC_STATUSES, 'not_configured'),
        webhookAttempts: (0, database_1.readNumber)(row, 'webhook_attempts', 0),
        webhookLastAttemptAt: (0, database_1.readNullableString)(row, 'webhook_last_attempt_at'),
        webhookLastStatusCode: (0, database_1.readNullableNumber)(row, 'webhook_last_status_code'),
        webhookLastError: (0, database_1.readNullableString)(row, 'webhook_last_error'),
        webhookSyncedAt: (0, database_1.readNullableString)(row, 'webhook_synced_at'),
        createdAt: (0, database_1.readString)(row, 'created_at'),
        updatedAt: (0, database_1.readString)(row, 'updated_at'),
    };
}
function escapeLikePattern(raw) {
    return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}
async function deliverWebhookForLead(db, lead, webhookUrl, webhookSecret) {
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
    const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'Insource-Webhook/1.0',
        'X-Insource-Event': 'insource.lead.created',
        'X-Insource-Delivery': node_crypto_1.default.randomUUID(),
    };
    if (webhookSecret.trim().length > 0) {
        const hmac = node_crypto_1.default.createHmac('sha256', webhookSecret.trim()).update(body, 'utf8').digest('hex');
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
            db.prepare(`UPDATE contact_leads
         SET webhook_status = 'synced',
             webhook_attempts = webhook_attempts + 1,
             webhook_last_attempt_at = ?,
             webhook_last_status_code = ?,
             webhook_last_error = NULL,
             webhook_synced_at = ?,
             updated_at = ?
         WHERE id = ?`).run(attemptAt, response.status, attemptAt, attemptAt, lead.id);
            return;
        }
        let snippet = '';
        try {
            const text = await response.text();
            snippet = text.replace(/\s+/g, ' ').trim().slice(0, 180);
        }
        catch {
            snippet = '';
        }
        const errMsg = `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240);
        db.prepare(`UPDATE contact_leads
       SET webhook_status = 'failed',
           webhook_attempts = webhook_attempts + 1,
           webhook_last_attempt_at = ?,
           webhook_last_status_code = ?,
           webhook_last_error = ?,
           updated_at = ?
       WHERE id = ?`).run(attemptAt, response.status, errMsg, attemptAt, lead.id);
    }
    catch (err) {
        const rawMsg = err instanceof Error ? err.message : String(err);
        const errMsg = rawMsg.trim().slice(0, 240) || 'Webhook delivery failed';
        db.prepare(`UPDATE contact_leads
       SET webhook_status = 'failed',
           webhook_attempts = webhook_attempts + 1,
           webhook_last_attempt_at = ?,
           webhook_last_status_code = NULL,
           webhook_last_error = ?,
           updated_at = ?
       WHERE id = ?`).run(attemptAt, errMsg, attemptAt, lead.id);
    }
}
async function createLead(input, telemetry) {
    const fullName = input.fullName.trim();
    const email = input.email.trim();
    const company = input.company.trim();
    const phone = input.phone.trim();
    const focusArea = input.focusArea.trim();
    const monthlyVolume = (input.monthlyVolume ?? '').trim();
    const message = (input.message ?? '').trim();
    const locale = input.locale === 'ar' ? 'ar' : 'en';
    const sourcePage = input.sourcePage?.trim() || (locale === 'ar' ? '/ar/contact' : '/contact');
    if (!fullName || fullName.length > 200) {
        throw new cms_1.AppError(400, 'Full name is required (max 200 characters).', 'VALIDATION_ERROR');
    }
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
        throw new cms_1.AppError(400, 'A valid corporate email address is required.', 'VALIDATION_ERROR');
    }
    if (!company || company.length > 200) {
        throw new cms_1.AppError(400, 'Company name is required (max 200 characters).', 'VALIDATION_ERROR');
    }
    if (!phone || phone.length > 60) {
        throw new cms_1.AppError(400, 'Phone or WhatsApp number is required (max 60 characters).', 'VALIDATION_ERROR');
    }
    if (!focusArea || focusArea.length > 200) {
        throw new cms_1.AppError(400, 'Service or vertical selection is required.', 'VALIDATION_ERROR');
    }
    if (monthlyVolume.length > 200) {
        throw new cms_1.AppError(400, 'Monthly volume exceeds maximum length.', 'VALIDATION_ERROR');
    }
    if (message.length > 5000) {
        throw new cms_1.AppError(400, 'Message exceeds 5000 characters.', 'VALIDATION_ERROR');
    }
    const id = node_crypto_1.default.randomUUID();
    const referenceId = `INS-${Date.now().toString(36).toUpperCase()}-${node_crypto_1.default
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;
    const nowIso = new Date().toISOString();
    const settings = (0, settingsService_1.getSiteSettings)();
    const hasWebhook = (0, settingsService_1.isValidWebhookUrl)(settings.webhookUrl);
    const initialWebhookStatus = hasWebhook ? 'pending' : 'not_configured';
    const db = (0, database_1.getDb)();
    db.prepare(`INSERT INTO contact_leads (
       id, reference_id, locale, full_name, email, company, phone,
       focus_area, monthly_volume, message, source_page,
       status, admin_notes, webhook_status, webhook_attempts,
       created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, 0, ?, ?)`).run(id, referenceId, locale, fullName, email, company, phone, focusArea, monthlyVolume, message, sourcePage, initialWebhookStatus, nowIso, nowIso);
    try {
        (0, analyticsService_1.recordEvent)('conversion', sourcePage, locale, telemetry?.referrerHost ?? '', telemetry?.deviceClass ?? 'desktop');
    }
    catch (err) {
        console.error('[analytics] Failed to record conversion:', err);
    }
    const created = getLeadById(id);
    if (!created) {
        throw new cms_1.AppError(500, 'Failed to persist lead submission.', 'DB_ERROR');
    }
    if (hasWebhook) {
        await deliverWebhookForLead(db, created, settings.webhookUrl, settings.webhookSecret);
    }
    return getLeadById(id) ?? created;
}
function getLeadById(id) {
    const db = (0, database_1.getDb)();
    const row = db.prepare('SELECT * FROM contact_leads WHERE id = ?').get(id);
    return row ? mapLeadRow(row) : null;
}
function listLeads(filters = {}) {
    const db = (0, database_1.getDb)();
    const conditions = [];
    const params = [];
    if (filters.status && cms_1.LEAD_STATUSES.includes(filters.status)) {
        conditions.push('status = ?');
        params.push(filters.status);
    }
    if (filters.locale && cms_1.LOCALES.includes(filters.locale)) {
        conditions.push('locale = ?');
        params.push(filters.locale);
    }
    if (filters.webhookStatus && cms_1.WEBHOOK_SYNC_STATUSES.includes(filters.webhookStatus)) {
        conditions.push('webhook_status = ?');
        params.push(filters.webhookStatus);
    }
    if (filters.q && filters.q.trim().length > 0) {
        const pattern = `%${escapeLikePattern(filters.q.trim())}%`;
        conditions.push(`(full_name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR reference_id LIKE ? ESCAPE '\\' OR focus_area LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')`);
        params.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
        .prepare(`SELECT * FROM contact_leads ${whereClause} ORDER BY created_at DESC`)
        .all(...params);
    return rows.map(mapLeadRow);
}
function updateLead(id, input) {
    const existing = getLeadById(id);
    if (!existing) {
        return null;
    }
    let nextStatus = existing.status;
    if (input.status !== undefined) {
        if (!cms_1.LEAD_STATUSES.includes(input.status)) {
            throw new cms_1.AppError(400, 'Invalid lead status.', 'INVALID_LEAD_STATUS');
        }
        nextStatus = input.status;
    }
    let nextNotes = existing.adminNotes;
    if (input.adminNotes !== undefined) {
        nextNotes = input.adminNotes.trim().slice(0, 4000);
    }
    const nowIso = new Date().toISOString();
    const db = (0, database_1.getDb)();
    db.prepare(`UPDATE contact_leads
     SET status = ?, admin_notes = ?, updated_at = ?
     WHERE id = ?`).run(nextStatus, nextNotes, nowIso, id);
    return getLeadById(id);
}
async function retryLeadWebhook(id) {
    const existing = getLeadById(id);
    if (!existing) {
        return null;
    }
    const settings = (0, settingsService_1.getSiteSettings)();
    if (!(0, settingsService_1.isValidWebhookUrl)(settings.webhookUrl)) {
        throw new cms_1.AppError(400, 'Webhook URL is not configured. Save a valid http:// or https:// webhook URL first.', 'WEBHOOK_NOT_CONFIGURED');
    }
    const db = (0, database_1.getDb)();
    await deliverWebhookForLead(db, existing, settings.webhookUrl, settings.webhookSecret);
    return getLeadById(id);
}
async function testWebhook() {
    const settings = (0, settingsService_1.getSiteSettings)();
    if (!(0, settingsService_1.isValidWebhookUrl)(settings.webhookUrl)) {
        throw new cms_1.AppError(400, 'Webhook URL is not configured. Save a valid http:// or https:// webhook URL first.', 'WEBHOOK_NOT_CONFIGURED');
    }
    const started = Date.now();
    const sentAt = new Date(started).toISOString();
    const payload = {
        event: 'insource.webhook.test',
        sentAt,
        message: 'Test webhook delivery from Insource Admin',
    };
    const body = JSON.stringify(payload);
    const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'Insource-Webhook/1.0',
        'X-Insource-Event': 'insource.webhook.test',
        'X-Insource-Delivery': node_crypto_1.default.randomUUID(),
    };
    if (settings.webhookSecret.trim().length > 0) {
        const hmac = node_crypto_1.default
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
        }
        catch {
            snippet = '';
        }
        return {
            ok: false,
            statusCode: res.status,
            latencyMs,
            error: `HTTP ${res.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240),
        };
    }
    catch (err) {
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
function escapeCsvCell(raw) {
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
function exportLeadsCsv(filters = {}) {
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
    const rows = [headers.map((h) => escapeCsvCell(h)).join(',')];
    for (const lead of leads) {
        rows.push([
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
            .join(','));
    }
    return `\uFEFF${rows.join('\r\n')}\r\n`;
}
//# sourceMappingURL=leadService.js.map