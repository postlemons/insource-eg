"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectLocaleFromPath = detectLocaleFromPath;
exports.stripLocalePrefix = stripLocalePrefix;
exports.buildLocalizedPath = buildLocalizedPath;
exports.sanitizeRelativeRedirect = sanitizeRelativeRedirect;
exports.detectPreferredLocaleFromHeader = detectPreferredLocaleFromHeader;
exports.localeAndLocalsMiddleware = localeAndLocalsMiddleware;
exports.analyticsPageviewMiddleware = analyticsPageviewMiddleware;
const i18n_ar_1 = require("../data/i18n-ar");
const i18n_en_1 = require("../data/i18n-en");
const auth_1 = require("./auth");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const settingsService_1 = require("../services/settingsService");
const dataParser_1 = require("../utils/dataParser");
function detectLocaleFromPath(pathname) {
    return pathname === '/ar' || pathname.startsWith('/ar/') ? 'ar' : 'en';
}
function stripLocalePrefix(pathname) {
    const stripped = pathname.replace(/^\/ar(?=\/|$)/, '');
    if (!stripped || stripped === '/') {
        return '/';
    }
    return stripped.length > 1 ? stripped.replace(/\/+$/, '') : stripped;
}
function buildLocalizedPath(unprefixedPath, locale) {
    const clean = unprefixedPath.startsWith('/') ? unprefixedPath : `/${unprefixedPath}`;
    if (locale === 'ar') {
        return clean === '/' ? '/ar' : `/ar${clean}`;
    }
    return clean;
}
function sanitizeRelativeRedirect(raw) {
    if (typeof raw !== 'string') {
        return '/';
    }
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
        return '/';
    }
    if (/[\r\n\0]/.test(trimmed)) {
        return '/';
    }
    try {
        const parsed = new URL(trimmed, 'https://insource-eg.com');
        if (parsed.origin !== 'https://insource-eg.com') {
            return '/';
        }
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    catch {
        return '/';
    }
}
const CRAWLER_UA_RE = /Googlebot|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|Applebot|AhrefsBot|SemrushBot|PetalBot/i;
const STATIC_EXT_RE = /\.[a-z0-9]{2,6}$/i;
function detectPreferredLocaleFromHeader(acceptLanguage) {
    const raw = Array.isArray(acceptLanguage) ? acceptLanguage.join(',') : acceptLanguage;
    if (!raw || typeof raw !== 'string') {
        return null;
    }
    const parsed = raw
        .split(',')
        .map((entry, idx) => {
        const parts = entry.trim().split(';');
        const tag = (parts[0] || '').trim().toLowerCase();
        let q = 1;
        for (let i = 1; i < parts.length; i++) {
            const param = (parts[i] || '').trim().toLowerCase();
            if (param.startsWith('q=')) {
                const num = parseFloat(param.slice(2));
                if (Number.isFinite(num)) {
                    q = Math.max(0, Math.min(1, num));
                }
            }
        }
        return { tag, q, idx };
    })
        .filter((item) => item.tag.length > 0 && item.q > 0)
        .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.idx - b.idx));
    for (const item of parsed) {
        if (item.tag === 'ar' || item.tag.startsWith('ar-')) {
            return 'ar';
        }
        if (item.tag === 'en' || item.tag.startsWith('en-')) {
            return 'en';
        }
    }
    return null;
}
function isAdminPath(pathname) {
    return (pathname === auth_1.ADMIN_BASE_PATH ||
        pathname.startsWith(`${auth_1.ADMIN_BASE_PATH}/`) ||
        pathname === '/admin' ||
        pathname.startsWith('/admin/'));
}
function shouldAutoRedirectToArabic(req) {
    if (req.method !== 'GET') {
        return false;
    }
    if (req.path === '/ar' || req.path.startsWith('/ar/')) {
        return false;
    }
    if (req.path.startsWith('/api/') ||
        isAdminPath(req.path) ||
        req.path.startsWith('/lang/') ||
        req.path === '/health' ||
        req.path === '/sitemap.xml' ||
        req.path === '/robots.txt' ||
        req.path.endsWith('/opengraph-image') ||
        req.path.endsWith('/twitter-image') ||
        STATIC_EXT_RE.test(req.path)) {
        return false;
    }
    const savedLang = req.cookies?.insource_lang;
    if (savedLang === 'en' || savedLang === 'ar') {
        return false;
    }
    const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : '';
    if (ua && CRAWLER_UA_RE.test(ua)) {
        return false;
    }
    return detectPreferredLocaleFromHeader(req.headers['accept-language']) === 'ar';
}
async function localeAndLocalsMiddleware(req, res, next) {
    if (req.path.startsWith('/api/')) {
        next();
        return;
    }
    if (shouldAutoRedirectToArabic(req)) {
        const queryIdx = req.originalUrl.indexOf('?');
        const querySuffix = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
        const target = `${buildLocalizedPath(req.path, 'ar')}${querySuffix}`;
        res.setHeader('Vary', 'Accept-Language, Cookie');
        res.redirect(302, target);
        return;
    }
    try {
        const locale = detectLocaleFromPath(req.path);
        const dir = locale === 'ar' ? 'rtl' : 'ltr';
        const isRtl = locale === 'ar';
        const currentPath = stripLocalePrefix(req.path);
        const localizedPath = buildLocalizedPath(currentPath, locale);
        const localePrefix = locale === 'ar' ? '/ar' : '';
        const targetSwitchLocale = locale === 'ar' ? 'en' : 'ar';
        const switchLocaleUrl = `/lang/${targetSwitchLocale}?redirect=${encodeURIComponent(currentPath)}`;
        const adminRoute = isAdminPath(req.path);
        let ui;
        try {
            ui = await (0, dataParser_1.getUiDictionary)(locale);
        }
        catch {
            ui = locale === 'ar' ? i18n_ar_1.AR_UI : i18n_en_1.EN_UI;
        }
        const [seo, navLinks, footerLinks, footerData, analyticsConfig, navLatestPosts] = await Promise.all([
            (0, dataParser_1.getSeoMetadata)(currentPath, locale, undefined, ui),
            (0, dataParser_1.getNavigationLinks)(locale, ui),
            (0, dataParser_1.getFooterLinks)(locale, ui),
            (0, dataParser_1.getFooterData)(locale, ui),
            !adminRoute
                ? (0, settingsService_1.getAnalyticsConfig)().catch(() => ({
                    umamiWebsiteId: '',
                    umamiScriptUrl: '',
                    ga4MeasurementId: '',
                }))
                : Promise.resolve({
                    umamiWebsiteId: '',
                    umamiScriptUrl: '',
                    ga4MeasurementId: '',
                }),
            !adminRoute && req.method === 'GET'
                ? (0, blogService_1.listPublishedPosts)({ locale, limit: 3 })
                    .then((posts) => posts.map((post) => (0, blogService_1.localizeBlogPost)(post, locale)))
                    .catch(() => [])
                : Promise.resolve([]),
        ]);
        res.locals.locale = locale;
        res.locals.dir = dir;
        res.locals.isRtl = isRtl;
        res.locals.currentPath = currentPath;
        res.locals.localizedPath = localizedPath;
        res.locals.localePrefix = localePrefix;
        res.locals.switchLocaleUrl = switchLocaleUrl;
        res.locals.enUrl = seo.enCanonical;
        res.locals.arUrl = seo.arCanonical;
        res.locals.seo = seo;
        res.locals.ui = ui;
        res.locals.navLinks = navLinks;
        res.locals.navLatestPosts = navLatestPosts;
        res.locals.footerLinks = footerLinks;
        res.locals.footerData = footerData;
        res.locals.analyticsConfig = analyticsConfig;
        res.locals.safeJson = blogService_1.safeJsonForHtmlScript;
        res.locals.trackPageview = false;
        res.setHeader('Vary', 'Accept-Language, Cookie');
        res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
        next();
    }
    catch (err) {
        next(err);
    }
}
function analyticsPageviewMiddleware(req, res, next) {
    res.on('finish', () => {
        if (res.locals.trackPageview !== true) {
            return;
        }
        if (res.statusCode !== 200 && res.statusCode !== 304) {
            return;
        }
        const locale = res.locals.locale === 'ar' ? 'ar' : 'en';
        const trackedPath = typeof res.locals.localizedPath === 'string' ? res.locals.localizedPath : req.path;
        (0, analyticsService_1.trackPublicPageview)(req, locale, trackedPath);
    });
    next();
}
//# sourceMappingURL=locale.js.map