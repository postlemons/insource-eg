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
const auth_1 = require("../middleware/auth");
const locale_1 = require("../middleware/locale");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const leadService_1 = require("../services/leadService");
const spamService_1 = require("../services/spamService");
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
async function sitemapHandler(_req, res) {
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
    const publishedPosts = await (0, blogService_1.listPublishedPosts)();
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
Disallow: ${auth_1.ADMIN_BASE_PATH}
Disallow: /admin
Disallow: /api/
Disallow: /dashboard
Disallow: /lang/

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
        if (strippedPath === auth_1.ADMIN_BASE_PATH ||
            strippedPath.startsWith(`${auth_1.ADMIN_BASE_PATH}/`) ||
            strippedPath.startsWith('/admin') ||
            strippedPath.startsWith('/api')) {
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
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        if (node_fs_1.default.existsSync(filePath)) {
            res.sendFile(filePath);
            return;
        }
        const fallback = node_path_1.default.join(ogDir, 'home-og.png');
        res.sendFile(fallback);
    }
    app.get('/opengraph-image', (_req, res) => {
        serveOgBanner(res, 'home-og.png');
    });
    app.get('/twitter-image', (_req, res) => {
        serveOgBanner(res, 'home-twitter.png');
    });
    const topLevelSections = ['about', 'services', 'pricing', 'contact', 'blog'];
    for (const section of topLevelSections) {
        app.get(`/${section}/opengraph-image`, (_req, res) => {
            serveOgBanner(res, `${section}-og.png`);
        });
        app.get(`/${section}/twitter-image`, (_req, res) => {
            serveOgBanner(res, `${section}-twitter.png`);
        });
    }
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
    router.get('/', async (req, res) => {
        const preloadedUi = res.locals.ui;
        const data = await (0, dataParser_1.getHomePageData)(locale, preloadedUi);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/', locale));
        res.render('pages/home', {
            title: data.title,
            currentPath: '/',
            data,
        });
    });
    router.get('/services', async (req, res) => {
        const preloadedUi = res.locals.ui;
        const data = await (0, dataParser_1.getServicesHubData)(locale, preloadedUi);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/services', locale));
        res.render('pages/services-hub', {
            title: data.title,
            currentPath: '/services',
            data,
        });
    });
    router.get('/services/:slug', async (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        const routeKey = `/services/${slug}`;
        const preloadedUi = res.locals.ui;
        const ui = preloadedUi ?? (await (0, dataParser_1.getUiDictionary)(locale));
        const data = await (0, dataParser_1.getDetailPageData)(routeKey, locale, ui);
        if (!data) {
            res.removeHeader('Link');
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
            res.status(404).render('pages/404', {
                title: ui.detail.notFoundServiceTitle,
                currentPath: routeKey,
                requestedPath: req.originalUrl.split('?')[0] || req.path,
                isErrorPage: true,
                seo: {
                    ...res.locals.seo,
                    title: ui.detail.notFoundServiceTitle,
                    description: ui.error404.description,
                    ogTitle: ui.detail.notFoundServiceTitle,
                    ogDescription: ui.error404.description,
                    robots: 'noindex, nofollow',
                    jsonLd: [],
                },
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
    router.get('/pricing', async (req, res) => {
        const preloadedUi = res.locals.ui;
        const data = await (0, dataParser_1.getPricingData)(locale, preloadedUi);
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/pricing', locale));
        res.render('pages/pricing', {
            title: data.title,
            currentPath: '/pricing',
            data,
            contactFormToken: (0, spamService_1.createContactFormToken)(),
        });
    });
    router.get('/contact', async (req, res) => {
        const preloadedUi = res.locals.ui;
        const data = await (0, dataParser_1.getContactPageData)(locale, preloadedUi);
        const rawService = typeof req.query.service === 'string' ? req.query.service.trim() : '';
        const selectedServiceSlug = /^[a-z0-9-]+$/i.test(rawService) ? rawService.toLowerCase() : '';
        (0, analyticsService_1.trackPublicPageview)(req, locale, (0, locale_1.buildLocalizedPath)('/contact', locale));
        res.render('pages/contact', {
            title: data.title,
            currentPath: '/contact',
            data,
            selectedServiceSlug,
            contactFormToken: (0, spamService_1.createContactFormToken)(),
            submitted: false,
            submissionData: null,
            errorMessage: null,
        });
    });
    router.post('/contact', async (req, res) => {
        const body = (req.body ?? {});
        const effectiveLocale = locale === 'ar' ? 'ar' : body.locale === 'ar' ? 'ar' : 'en';
        const ui = await (0, dataParser_1.getUiDictionary)(effectiveLocale);
        const data = await (0, dataParser_1.getContactPageData)(effectiveLocale, ui);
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
                req,
                rawClientFp: body._clientFp,
            }, {
                honeypotValue: readStr('websiteUrl'),
                formToken: readStr('_formToken'),
                clientIp: req.get('cf-connecting-ip') || req.ip || req.socket.remoteAddress || '',
                userAgent: req.get('user-agent') || '',
            });
            // Silent quarantine: never reveal spam detection to submitter so bots cannot adapt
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
                webhookStatus: lead.isSpam ? 'pending' : lead.webhookStatus,
            };
            if (wantsJson) {
                res.status(200).json({
                    ok: true,
                    message: effectiveLocale === 'ar'
                        ? 'تم استلام طلبك بنجاح. سيتواصل معك قائد العمليات في إنسورس خلال 3 أيام عمل.'
                        : 'Inquiry received. An Insource operations lead will respond within 3 business days.',
                    submission,
                });
                return;
            }
            res.status(200).render('pages/contact', {
                title: data.title,
                currentPath: '/contact',
                data,
                contactFormToken: (0, spamService_1.createContactFormToken)(),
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
                contactFormToken: (0, spamService_1.createContactFormToken)(),
                submitted: false,
                submissionData: null,
                errorMessage: message,
            });
        }
    });
    return router;
}
//# sourceMappingURL=public.js.map