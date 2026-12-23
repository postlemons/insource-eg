"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiAdminRouter = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const cmsService_1 = require("../services/cmsService");
const leadService_1 = require("../services/leadService");
const settingsService_1 = require("../services/settingsService");
const cms_1 = require("../types/cms");
function extractSingleParam(param) {
    if (Array.isArray(param)) {
        return param[0] ?? '';
    }
    return param ?? '';
}
function readBodyRecord(req) {
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        return req.body;
    }
    return {};
}
function readOptionalString(obj, key) {
    const val = obj[key];
    return typeof val === 'string' ? val : undefined;
}
function parseBlogBody(body) {
    const reqStr = (key) => (typeof body[key] === 'string' ? body[key] : '');
    const rawReadingTime = body.readingTimeMin;
    const readingTimeMin = typeof rawReadingTime === 'number' && Number.isFinite(rawReadingTime)
        ? rawReadingTime
        : typeof rawReadingTime === 'string' && rawReadingTime.trim() !== ''
            ? Number(rawReadingTime)
            : undefined;
    return {
        slug: reqStr('slug'),
        status: body.status === 'published' ? 'published' : 'draft',
        categoryEn: reqStr('categoryEn'),
        categoryAr: reqStr('categoryAr'),
        titleEn: reqStr('titleEn'),
        titleAr: reqStr('titleAr'),
        excerptEn: reqStr('excerptEn'),
        excerptAr: reqStr('excerptAr'),
        bodyEn: reqStr('bodyEn'),
        bodyAr: reqStr('bodyAr'),
        featuredImage: readOptionalString(body, 'featuredImage'),
        featuredImageAltEn: readOptionalString(body, 'featuredImageAltEn'),
        featuredImageAltAr: readOptionalString(body, 'featuredImageAltAr'),
        authorName: readOptionalString(body, 'authorName'),
        readingTimeMin: readingTimeMin !== undefined && Number.isFinite(readingTimeMin) ? readingTimeMin : undefined,
        seoTitleEn: readOptionalString(body, 'seoTitleEn'),
        seoTitleAr: readOptionalString(body, 'seoTitleAr'),
        seoDescEn: readOptionalString(body, 'seoDescEn'),
        seoDescAr: readOptionalString(body, 'seoDescAr'),
    };
}
function parseLeadFilters(query) {
    const rawStatus = typeof query.status === 'string' ? query.status.trim() : '';
    const rawLocale = typeof query.locale === 'string' ? query.locale.trim() : '';
    const rawWebhook = typeof query.webhookStatus === 'string' ? query.webhookStatus.trim() : '';
    const rawQ = typeof query.q === 'string' ? query.q.trim() : '';
    const status = cms_1.LEAD_STATUSES.includes(rawStatus)
        ? rawStatus
        : undefined;
    const locale = cms_1.LOCALES.includes(rawLocale)
        ? rawLocale
        : undefined;
    const webhookStatus = cms_1.WEBHOOK_SYNC_STATUSES.includes(rawWebhook)
        ? rawWebhook
        : undefined;
    return {
        status,
        locale,
        webhookStatus,
        q: rawQ || undefined,
    };
}
exports.apiAdminRouter = express_1.default.Router();
exports.apiAdminRouter.use(auth_1.adminSecurityHeaders);
exports.apiAdminRouter.use(auth_1.requireAdminApi);
// Session endpoint
exports.apiAdminRouter.get('/session', (req, res) => {
    res.status(200).json({
        ok: true,
        user: req.adminUser ?? null,
        csrfToken: req.adminSession?.csrfToken ?? '',
    });
});
// All write endpoints require CSRF middleware
exports.apiAdminRouter.use(auth_1.requireAdminCsrf);
// CMS Content Endpoints
exports.apiAdminRouter.get('/content', async (_req, res) => {
    const sections = await (0, cmsService_1.getEditableSections)();
    res.status(200).json({
        ok: true,
        sections,
    });
});
exports.apiAdminRouter.put('/content/:sectionKey', async (req, res) => {
    const sectionKey = extractSingleParam(req.params.sectionKey);
    const body = readBodyRecord(req);
    const enPayload = body.en ?? {};
    const arPayload = body.ar ?? {};
    const section = await (0, cmsService_1.saveSectionOverride)(sectionKey, enPayload, arPayload);
    res.status(200).json({ ok: true, section });
});
exports.apiAdminRouter.delete('/content/:sectionKey', async (req, res) => {
    const sectionKey = extractSingleParam(req.params.sectionKey);
    const section = await (0, cmsService_1.resetSectionOverride)(sectionKey);
    res.status(200).json({ ok: true, section });
});
// Blog Manager CRUD Endpoints
exports.apiAdminRouter.get('/posts', async (_req, res) => {
    const posts = await (0, blogService_1.listAllPosts)();
    res.status(200).json({ ok: true, posts });
});
exports.apiAdminRouter.post('/posts', async (req, res) => {
    const body = readBodyRecord(req);
    const post = await (0, blogService_1.createPost)(parseBlogBody(body));
    res.status(201).json({ ok: true, post });
});
exports.apiAdminRouter.put('/posts/:id', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const body = readBodyRecord(req);
    const post = await (0, blogService_1.updatePost)(id, parseBlogBody(body));
    if (!post) {
        res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true, post });
});
exports.apiAdminRouter.delete('/posts/:id', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const deleted = await (0, blogService_1.deletePost)(id);
    if (!deleted) {
        res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true });
});
// Contact Inbox & CSV Export & Webhook Retry
exports.apiAdminRouter.get('/leads', async (req, res) => {
    const filters = parseLeadFilters(req.query);
    const leads = await (0, leadService_1.listLeads)(filters);
    res.status(200).json({ ok: true, leads });
});
exports.apiAdminRouter.get('/leads/export.csv', async (req, res) => {
    const filters = parseLeadFilters(req.query);
    const csv = await (0, leadService_1.exportLeadsCsv)(filters);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="insource-leads.csv"');
    res.status(200).send(csv);
});
exports.apiAdminRouter.patch('/leads/:id', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const body = readBodyRecord(req);
    const rawStatus = readOptionalString(body, 'status');
    const status = rawStatus !== undefined && cms_1.LEAD_STATUSES.includes(rawStatus)
        ? rawStatus
        : undefined;
    if (rawStatus !== undefined && status === undefined) {
        throw new cms_1.AppError(400, 'Invalid lead status. Use New, Replied, Archived, or Spam.', 'INVALID_LEAD_STATUS');
    }
    const adminNotes = readOptionalString(body, 'adminNotes');
    const markNotSpam = body.markNotSpam === true;
    const markAsSpam = body.markAsSpam === true;
    const blockSenderDomain = body.blockSenderDomain === true;
    const lead = await (0, leadService_1.updateLead)(id, {
        status,
        adminNotes,
        markNotSpam,
        markAsSpam,
        blockSenderDomain,
    });
    if (!lead) {
        res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
        return;
    }
    const settings = blockSenderDomain ? await (0, settingsService_1.getSiteSettingsPublic)() : undefined;
    res.status(200).json({ ok: true, lead, ...(settings ? { settings } : {}) });
});
exports.apiAdminRouter.delete('/leads/:id', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const deleted = await (0, leadService_1.deleteLead)(id);
    if (!deleted) {
        res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true });
});
exports.apiAdminRouter.post('/leads/scan-spam', async (_req, res) => {
    const result = await (0, leadService_1.scanExistingLeadsForSpam)();
    res.status(200).json({ ok: true, result });
});
exports.apiAdminRouter.post('/leads/sync-all', async (_req, res) => {
    const result = await (0, leadService_1.syncAllUnsyncedLeads)();
    res.status(200).json({ ok: true, result });
});
exports.apiAdminRouter.post('/leads/:id/retry-sync', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const lead = await (0, leadService_1.retryLeadWebhook)(id);
    if (!lead) {
        res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true, lead });
});
// Analytics Endpoint
exports.apiAdminRouter.get('/analytics', async (req, res) => {
    const rawDays = typeof req.query.days === 'string' ? Number(req.query.days) : 30;
    const days = Number.isFinite(rawDays) && rawDays > 0 ? rawDays : 30;
    const summary = await (0, analyticsService_1.getAnalyticsSummary)(days);
    res.status(200).json({ ok: true, ...summary });
});
// Settings, Google Sheets Direct Sync, Spam Rules & Webhook Test
exports.apiAdminRouter.get('/settings', async (_req, res) => {
    const settings = await (0, settingsService_1.getSiteSettingsPublic)();
    res.status(200).json({ ok: true, settings });
});
exports.apiAdminRouter.put('/settings', async (req, res) => {
    const body = readBodyRecord(req);
    const rawSensitivity = readOptionalString(body, 'spamSensitivity');
    const spamSensitivity = rawSensitivity !== undefined &&
        cms_1.SPAM_SENSITIVITIES.includes(rawSensitivity.trim().toLowerCase())
        ? rawSensitivity.trim().toLowerCase()
        : undefined;
    if (rawSensitivity !== undefined && spamSensitivity === undefined) {
        throw new cms_1.AppError(400, 'Invalid spam sensitivity. Use relaxed, balanced, or strict.', 'INVALID_SPAM_SENSITIVITY');
    }
    const settings = await (0, settingsService_1.updateSiteSettings)({
        webhookUrl: readOptionalString(body, 'webhookUrl'),
        webhookSecret: readOptionalString(body, 'webhookSecret'),
        googleSheetUrl: readOptionalString(body, 'googleSheetUrl'),
        googleSheetTab: readOptionalString(body, 'googleSheetTab'),
        googleServiceAccountJson: readOptionalString(body, 'googleServiceAccountJson'),
        clearGoogleServiceAccount: body.clearGoogleServiceAccount === true,
        umamiWebsiteId: readOptionalString(body, 'umamiWebsiteId'),
        umamiScriptUrl: readOptionalString(body, 'umamiScriptUrl'),
        ga4MeasurementId: readOptionalString(body, 'ga4MeasurementId'),
        spamSensitivity,
        spamBlockedKeywords: readOptionalString(body, 'spamBlockedKeywords'),
        spamBlockedDomains: readOptionalString(body, 'spamBlockedDomains'),
        spamAllowedDomains: readOptionalString(body, 'spamAllowedDomains'),
    });
    res.status(200).json({ ok: true, settings });
});
exports.apiAdminRouter.post('/settings/test-google-sheet', async (_req, res) => {
    const result = await (0, leadService_1.testGoogleSheetConnection)();
    const settings = await (0, settingsService_1.getSiteSettingsPublic)();
    res.status(200).json({ ok: true, result, settings });
});
exports.apiAdminRouter.post('/settings/test-webhook', async (_req, res) => {
    const result = await (0, leadService_1.testWebhook)();
    res.status(200).json({ ok: true, result });
});
exports.apiAdminRouter.post('/settings/test-spam', async (req, res) => {
    const body = readBodyRecord(req);
    const fullName = readOptionalString(body, 'fullName');
    const email = readOptionalString(body, 'email');
    const company = readOptionalString(body, 'company');
    const phone = readOptionalString(body, 'phone');
    const focusArea = readOptionalString(body, 'focusArea');
    const message = readOptionalString(body, 'message');
    const payload = {};
    if (fullName !== undefined)
        payload.fullName = fullName;
    if (email !== undefined)
        payload.email = email;
    if (company !== undefined)
        payload.company = company;
    if (phone !== undefined)
        payload.phone = phone;
    if (focusArea !== undefined)
        payload.focusArea = focusArea;
    if (message !== undefined)
        payload.message = message;
    const result = await (0, leadService_1.testSpamRules)(payload);
    res.status(200).json({ ok: true, result });
});
//# sourceMappingURL=apiAdmin.js.map