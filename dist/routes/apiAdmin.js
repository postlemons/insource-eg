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
const mediaService_1 = require("../services/mediaService");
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
// Media upload handles both multipart/form-data and JSON base64
const multipartRawParser = express_1.default.raw({ type: 'multipart/form-data', limit: '6mb' });
exports.apiAdminRouter.get('/media', (_req, res) => {
    res.status(200).json({
        ok: true,
        assets: (0, mediaService_1.listMediaAssets)(),
        builtinImages: (0, mediaService_1.listBuiltinImages)(),
    });
});
exports.apiAdminRouter.post('/media', multipartRawParser, async (req, res) => {
    const session = req.adminSession;
    if (!session) {
        res.status(401).json({ ok: false, error: 'Unauthorized', code: 'UNAUTHORIZED' });
        return;
    }
    if (req.is('multipart/form-data')) {
        if (!Buffer.isBuffer(req.body)) {
            throw new cms_1.AppError(400, 'Invalid multipart upload body.', 'INVALID_MULTIPART');
        }
        const parsed = (0, mediaService_1.parseMultipartFormData)(req.body, req.headers['content-type']);
        const csrfCandidate = req.get('x-csrf-token')?.trim() || parsed.fields._csrf?.trim();
        if (!(0, auth_1.verifyCsrfToken)(session, csrfCandidate)) {
            res.status(403).json({ ok: false, error: 'Invalid CSRF token', code: 'INVALID_CSRF' });
            return;
        }
        const file = parsed.files.find((f) => f.fieldName === 'file') ?? parsed.files[0];
        if (!file) {
            throw new cms_1.AppError(400, 'Missing file field in multipart upload.', 'MISSING_FILE');
        }
        const asset = await (0, mediaService_1.saveUploadedMedia)({
            originalName: file.originalName,
            declaredMimeType: file.declaredMimeType,
            buffer: file.buffer,
            altEn: parsed.fields.altEn,
            altAr: parsed.fields.altAr,
        });
        res.status(201).json({ ok: true, asset });
        return;
    }
    // JSON base64 upload
    const body = readBodyRecord(req);
    const csrfCandidate = req.get('x-csrf-token')?.trim() || readOptionalString(body, '_csrf')?.trim();
    if (!(0, auth_1.verifyCsrfToken)(session, csrfCandidate)) {
        res.status(403).json({ ok: false, error: 'Invalid CSRF token', code: 'INVALID_CSRF' });
        return;
    }
    const input = {
        filename: typeof body.filename === 'string' ? body.filename : '',
        mimeType: readOptionalString(body, 'mimeType'),
        dataBase64: typeof body.dataBase64 === 'string' ? body.dataBase64 : '',
        altEn: readOptionalString(body, 'altEn'),
        altAr: readOptionalString(body, 'altAr'),
    };
    const asset = await (0, mediaService_1.saveJsonBase64Media)(input);
    res.status(201).json({ ok: true, asset });
});
// All remaining write endpoints require CSRF middleware
exports.apiAdminRouter.use(auth_1.requireAdminCsrf);
exports.apiAdminRouter.delete('/media/:id', async (req, res) => {
    const id = extractSingleParam(req.params.id);
    const deleted = await (0, mediaService_1.deleteMediaAsset)(id);
    if (!deleted) {
        res.status(404).json({ ok: false, error: 'Media asset not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true });
});
// CMS Content Endpoints
exports.apiAdminRouter.get('/content', (_req, res) => {
    res.status(200).json({
        ok: true,
        sections: (0, cmsService_1.getEditableSections)(),
    });
});
exports.apiAdminRouter.put('/content/:sectionKey', (req, res) => {
    const sectionKey = extractSingleParam(req.params.sectionKey);
    const body = readBodyRecord(req);
    const enPayload = body.en ?? {};
    const arPayload = body.ar ?? {};
    const section = (0, cmsService_1.saveSectionOverride)(sectionKey, enPayload, arPayload);
    res.status(200).json({ ok: true, section });
});
exports.apiAdminRouter.delete('/content/:sectionKey', (req, res) => {
    const sectionKey = extractSingleParam(req.params.sectionKey);
    const section = (0, cmsService_1.resetSectionOverride)(sectionKey);
    res.status(200).json({ ok: true, section });
});
// Blog Manager CRUD Endpoints
exports.apiAdminRouter.get('/posts', (_req, res) => {
    res.status(200).json({ ok: true, posts: (0, blogService_1.listAllPosts)() });
});
exports.apiAdminRouter.post('/posts', (req, res) => {
    const body = readBodyRecord(req);
    const post = (0, blogService_1.createPost)(parseBlogBody(body));
    res.status(201).json({ ok: true, post });
});
exports.apiAdminRouter.put('/posts/:id', (req, res) => {
    const id = extractSingleParam(req.params.id);
    const body = readBodyRecord(req);
    const post = (0, blogService_1.updatePost)(id, parseBlogBody(body));
    if (!post) {
        res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true, post });
});
exports.apiAdminRouter.delete('/posts/:id', (req, res) => {
    const id = extractSingleParam(req.params.id);
    const deleted = (0, blogService_1.deletePost)(id);
    if (!deleted) {
        res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true });
});
// Contact Inbox & CSV Export & Webhook Retry
exports.apiAdminRouter.get('/leads', (req, res) => {
    const filters = parseLeadFilters(req.query);
    res.status(200).json({ ok: true, leads: (0, leadService_1.listLeads)(filters) });
});
exports.apiAdminRouter.get('/leads/export.csv', (req, res) => {
    const filters = parseLeadFilters(req.query);
    const csv = (0, leadService_1.exportLeadsCsv)(filters);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="insource-leads.csv"');
    res.status(200).send(csv);
});
exports.apiAdminRouter.patch('/leads/:id', (req, res) => {
    const id = extractSingleParam(req.params.id);
    const body = readBodyRecord(req);
    const rawStatus = readOptionalString(body, 'status');
    const status = rawStatus !== undefined && cms_1.LEAD_STATUSES.includes(rawStatus)
        ? rawStatus
        : undefined;
    if (rawStatus !== undefined && status === undefined) {
        throw new cms_1.AppError(400, 'Invalid lead status. Use New, Replied, or Archived.', 'INVALID_LEAD_STATUS');
    }
    const adminNotes = readOptionalString(body, 'adminNotes');
    const lead = (0, leadService_1.updateLead)(id, { status, adminNotes });
    if (!lead) {
        res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
        return;
    }
    res.status(200).json({ ok: true, lead });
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
exports.apiAdminRouter.get('/analytics', (req, res) => {
    const rawDays = typeof req.query.days === 'string' ? Number(req.query.days) : 30;
    const days = Number.isFinite(rawDays) && rawDays > 0 ? rawDays : 30;
    const summary = (0, analyticsService_1.getAnalyticsSummary)(days);
    res.status(200).json({ ok: true, ...summary });
});
// Settings & Webhook Test
exports.apiAdminRouter.get('/settings', (_req, res) => {
    res.status(200).json({ ok: true, settings: (0, settingsService_1.getSiteSettingsPublic)() });
});
exports.apiAdminRouter.put('/settings', (req, res) => {
    const body = readBodyRecord(req);
    const settings = (0, settingsService_1.updateSiteSettings)({
        webhookUrl: readOptionalString(body, 'webhookUrl'),
        webhookSecret: readOptionalString(body, 'webhookSecret'),
        umamiWebsiteId: readOptionalString(body, 'umamiWebsiteId'),
        umamiScriptUrl: readOptionalString(body, 'umamiScriptUrl'),
        ga4MeasurementId: readOptionalString(body, 'ga4MeasurementId'),
    });
    res.status(200).json({ ok: true, settings });
});
exports.apiAdminRouter.post('/settings/test-webhook', async (_req, res) => {
    const result = await (0, leadService_1.testWebhook)();
    res.status(200).json({ ok: true, result });
});
//# sourceMappingURL=apiAdmin.js.map