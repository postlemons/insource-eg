"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sitemapHandler = sitemapHandler;
exports.robotsHandler = robotsHandler;
exports.langSwitchHandler = langSwitchHandler;
exports.registerOgBannerRoutes = registerOgBannerRoutes;
exports.createPublicRouter = createPublicRouter;
const express_1 = __importDefault(require("express"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const locale_1 = require("../middleware/locale");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const leadService_1 = require("../services/leadService");
const cms_1 = require("../types/cms");
const about_1 = require("../content/about");
const services_1 = require("../content/services");
const dataParser_1 = require("../utils/dataParser");
function extractSingleParam(param) {
    if (Array.isArray(param)) {
        return param[0] ?? '';
    }
    return param ?? '';
}
function escapeXml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}
function sitemapHandler(_req, res) {
    const baseUrl = 'https://insource-eg.com';
    const staticPaths = [
        '/',
        '/services',
        ...(0, services_1.getAllServiceSlugs)().map((slug) => `/services/${slug}`),
        '/pricing',
        '/about',
        '/blog',
        '/contact',
    ];
    const publishedPosts = (0, blogService_1.listPublishedPosts)();
    const urls = [];
    for (const routePath of staticPaths) {
        const clean = routePath === '/' ? '' : routePath;
        urls.push({
            enPath: `${baseUrl}${clean}`,
            arPath: `${baseUrl}/ar${clean}`,
        });
    }
    for (const post of publishedPosts) {
        urls.push({
            enPath: `${baseUrl}/blog/${post.slug}`,
            arPath: `${baseUrl}/ar/blog/${post.slug}`,
            lastmod: (post.updatedAt || post.publishedAt || post.createdAt).slice(0, 10),
        });
    }
    const entriesXml = urls
        .flatMap((entry) => {
        const lastmodTag = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '';
        const alternates = `
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(entry.enPath)}" />
    <xhtml:link rel="alternate" hreflang="ar" href="${escapeXml(entry.arPath)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(entry.enPath)}" />`;
        return [
            `  <url>\n    <loc>${escapeXml(entry.enPath)}</loc>${lastmodTag}${alternates}\n  </url>`,
            `  <url>\n    <loc>${escapeXml(entry.arPath)}</loc>${lastmodTag}${alternates}\n  </url>`,
        ];
    })
        .join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entriesXml}
</urlset>
`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(xml);
}
function robotsHandler(_req, res) {
    const txt = `User-Agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin
Disallow: /dashboard

Host: https://insource-eg.com
Sitemap: https://insource-eg.com/sitemap.xml
`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(txt);
}
function langSwitchHandler(req, res) {
    const rawLocale = extractSingleParam(req.params.locale).toLowerCase();
    if (rawLocale !== 'en' && rawLocale !== 'ar') {
        res.status(400).json({ ok: false, error: 'Unsupported locale. Use en or ar.' });
        return;
    }
    const targetLocale = rawLocale;
    res.cookie('insource_lang', targetLocale, {
        maxAge: 365 * 24 * 60 * 60 * 1000,
        sameSite: 'lax',
        path: '/',
    });
    const safeRaw = (0, locale_1.sanitizeRelativeRedirect)(req.query.redirect);
    let targetUrl = (0, locale_1.buildLocalizedPath)('/', targetLocale);
    try {
        const parsed = new URL(safeRaw, 'https://insource-eg.com');
        const strippedPath = parsed.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
        if (strippedPath.startsWith('/admin') || strippedPath.startsWith('/api')) {
            targetUrl = (0, locale_1.buildLocalizedPath)('/', targetLocale);
        }
        else {
            targetUrl = `${(0, locale_1.buildLocalizedPath)(strippedPath, targetLocale)}${parsed.search}${parsed.hash}`;
        }
    }
    catch {
        targetUrl = (0, locale_1.buildLocalizedPath)('/', targetLocale);
    }
    res.redirect(302, targetUrl);
}
function registerOgBannerRoutes(app, ogDir) {
    function serveOgBanner(res, filename) {
        const filePath = node_path_1.default.join(ogDir, filename);
        if (node_fs_1.default.existsSync(filePath)) {
            res.setHeader('Content-Type', 'image/png');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.sendFile(filePath);
            return;
        }
        const fallback = node_path_1.default.join(ogDir, 'home-og.png');
        res.setHeader('Content-Type', 'image/png');
        res.sendFile(fallback);
    }
    app.get('/opengraph-image', (_req, res) => {
        serveOgBanner(res, 'home-og.png');
    });
    app.get('/twitter-image', (_req, res) => {
        serveOgBanner(res, 'home-twitter.png');
    });
    app.get('/services/:slug/opengraph-image', (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        serveOgBanner(res, `services-${slug || 'digital-cx'}-og.png`);
    });
    app.get('/services/:slug/twitter-image', (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        serveOgBanner(res, `services-${slug || 'digital-cx'}-twitter.png`);
    });
}
const ALLOWED_LEAD_SOURCE_PAGES = new Set([
    '/contact',
    '/ar/contact',
    '/pricing',
    '/ar/pricing',
]);
function resolveLeadSourcePage(raw, locale) {
    const trimmed = raw.trim();
    if (ALLOWED_LEAD_SOURCE_PAGES.has(trimmed)) {
        return trimmed;
    }
    return (0, locale_1.buildLocalizedPath)('/contact', locale);
}
function createPublicRouter(locale) {
    const router = express_1.default.Router();
    router.get('/', (req, res) => {
        const data = (0, dataParser_1.getHomePageData)(locale);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/', locale));
        res.render('pages/home', {
            title: data.title,
            currentPath: '/',
            data,
        });
    });
    router.get('/services', (req, res) => {
        const data = (0, dataParser_1.getServicesHubData)(locale);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/services', locale));
        res.render('pages/services-hub', {
            title: data.title,
            currentPath: '/services',
            data,
        });
    });
    router.get('/services/:slug', (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        const routeKey = `/services/${slug}`;
        const data = (0, dataParser_1.getDetailPageData)(routeKey, locale);
        const ui = (0, dataParser_1.getUiDictionary)(locale);
        if (!data) {
            res.status(404).render('pages/404', {
                title: ui.detail.notFoundServiceTitle,
                currentPath: routeKey,
            });
            return;
        }
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)(routeKey, locale));
        res.render('pages/detail', {
            title: data.title,
            currentPath: routeKey,
            data,
        });
    });
    router.get('/about', (req, res) => {
        const about = about_1.ABOUT_PAGE[locale];
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/about', locale));
        res.render('pages/about', {
            title: about.pageTitle,
            currentPath: '/about',
            about,
            partners: about_1.SUCCESS_PARTNERS,
        });
    });
    router.get('/pricing', (req, res) => {
        const data = (0, dataParser_1.getPricingData)(locale);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/pricing', locale));
        res.render('pages/pricing', {
            title: data.title,
            currentPath: '/pricing',
            data,
        });
    });
    router.get('/contact', (req, res) => {
        const data = (0, dataParser_1.getContactPageData)(locale);
        const rawService = typeof req.query.service === 'string' ? req.query.service.trim() : '';
        const selectedServiceSlug = /^[a-z0-9-]+$/i.test(rawService) ? rawService.toLowerCase() : '';
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/contact', locale));
        res.render('pages/contact', {
            title: data.title,
            currentPath: '/contact',
            data,
            selectedServiceSlug,
            submitted: false,
            submissionData: null,
            errorMessage: null,
        });
    });
    router.post('/contact', async (req, res) => {
        const body = (req.body ?? {});
        const effectiveLocale = locale === 'ar' ? 'ar' : body.locale === 'ar' ? 'ar' : 'en';
        const data = (0, dataParser_1.getContactPageData)(effectiveLocale);
        const ui = (0, dataParser_1.getUiDictionary)(effectiveLocale);
        const wantsJson = Boolean((req.headers.accept && req.headers.accept.includes('application/json')) ||
            req.is('application/json'));
        const readStr = (key) => typeof body[key] === 'string' ? body[key] : '';
        const sourcePage = resolveLeadSourcePage(readStr('sourcePage'), effectiveLocale);
        const rawInquiryType = readStr('inquiryType').trim();
        const rawMonthlyVolume = readStr('monthlyVolume').trim();
        const normalizedContext = rawInquiryType ||
            rawMonthlyVolume ||
            (sourcePage.endsWith('/pricing')
                ? effectiveLocale === 'ar'
                    ? 'طلب تسعير مخصص'
                    : 'Custom Pricing Inquiry'
                : effectiveLocale === 'ar'
                    ? 'استفسار تواصل عام'
                    : 'General Contact Inquiry');
        try {
            const lead = await (0, leadService_1.createLead)({
                fullName: readStr('fullName'),
                email: readStr('email'),
                company: readStr('company'),
                phone: readStr('phone'),
                focusArea: readStr('focusArea'),
                monthlyVolume: normalizedContext,
                message: readStr('message'),
                locale: effectiveLocale,
                sourcePage,
            }, {
                referrerHost: (0, analyticsService_1.extractReferrerHost)(req.get('referer')),
                deviceClass: (0, analyticsService_1.classifyDevice)(req.get('user-agent')),
            });
            const submission = {
                id: lead.id,
                referenceId: lead.referenceId,
                fullName: lead.fullName,
                email: lead.email,
                company: lead.company,
                phone: lead.phone,
                focusArea: lead.focusArea,
                monthlyVolume: lead.monthlyVolume,
                sourcePage: lead.sourcePage,
                message: lead.message,
                locale: lead.locale,
                webhookStatus: lead.webhookStatus,
            };
            if (wantsJson) {
                res.status(200).json({
                    ok: true,
                    message: effectiveLocale === 'ar'
                        ? 'تم استلام طلبك بنجاح. سيتواصل معك قائد العمليات في إنسورس خلال يوم عمل واحد.'
                        : 'Inquiry received. An Insource operations lead will respond within 1 business day.',
                    submission,
                });
                return;
            }
            res.status(200).render('pages/contact', {
                title: data.title,
                currentPath: '/contact',
                data,
                submitted: true,
                submissionData: submission,
                errorMessage: null,
            });
        }
        catch (err) {
            const message = err instanceof cms_1.AppError ? err.message : ui.contact.validationErrorText;
            const status = err instanceof cms_1.AppError ? err.statusCode : 400;
            if (wantsJson) {
                res.status(status).json({
                    ok: false,
                    error: message,
                    code: err instanceof cms_1.AppError ? err.code : 'VALIDATION_ERROR',
                });
                return;
            }
            res.status(status).render('pages/contact', {
                title: data.title,
                currentPath: '/contact',
                data,
                submitted: false,
                submissionData: null,
                errorMessage: message,
            });
        }
    });
    return router;
}
//# sourceMappingURL=public.js.map