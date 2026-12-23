"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./utils/loadEnv");
const node_crypto_1 = __importDefault(require("node:crypto"));
const express_1 = __importDefault(require("express"));
const node_path_1 = __importDefault(require("node:path"));
const i18n_ar_1 = require("./data/i18n-ar");
const i18n_en_1 = require("./data/i18n-en");
const database_1 = require("./db/database");
const auth_1 = require("./middleware/auth");
const cookies_1 = require("./middleware/cookies");
const locale_1 = require("./middleware/locale");
const admin_1 = require("./routes/admin");
const apiAdmin_1 = require("./routes/apiAdmin");
const blog_1 = require("./routes/blog");
const public_1 = require("./routes/public");
const analyticsService_1 = require("./services/analyticsService");
const cms_1 = require("./types/cms");
const assetVersion_1 = require("./utils/assetVersion");
const dataParser_1 = require("./utils/dataParser");
const devLiveReload_1 = require("./utils/devLiveReload");
const parsedPort = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const PORT = Number.isFinite(parsedPort) && parsedPort >= 0 ? parsedPort : 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = node_path_1.default.resolve(process.cwd(), 'public');
const VIEWS_DIR = node_path_1.default.resolve(process.cwd(), 'views');
const OG_DIR = node_path_1.default.resolve(PUBLIC_DIR, 'images/og');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_DEV = !IS_PRODUCTION;
const IS_LIVE_RELOAD_ENABLED = IS_DEV && process.env.ENABLE_LIVE_RELOAD === '1';
const IMMUTABLE_PATH_RE = /(?:^|\/)(?:assets\/_next\/static\/media|fonts|js\/vendor)\//;
const LONG_CACHE_EXT_RE = /\.(?:woff2?|ttf|eot|webp|png|jpe?g|gif|svg|ico|mp4|webm|mp3)$/i;
const SHORT_META_EXT_RE = /\.(?:webmanifest|xml|txt)$/i;
const assetUrl = (0, assetVersion_1.createAssetUrlHelper)(PUBLIC_DIR, IS_PRODUCTION);
function isHttpsRequest(req) {
    if (req.secure)
        return true;
    const forwarded = req.get('x-forwarded-proto');
    if (typeof forwarded === 'string') {
        const first = forwarded.split(',')[0]?.trim().toLowerCase();
        if (first === 'https')
            return true;
    }
    return false;
}
const app = (0, express_1.default)();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', VIEWS_DIR);
app.set('view cache', IS_PRODUCTION);
let devLiveReload = null;
if (IS_LIVE_RELOAD_ENABLED) {
    devLiveReload = (0, devLiveReload_1.attachDevLiveReload)(app, {
        viewsDir: VIEWS_DIR,
        publicDir: PUBLIC_DIR,
    });
}
// Baseline security headers, per-request cryptographic CSP nonce & template asset helpers
app.use((req, res, next) => {
    const nonce = node_crypto_1.default.randomBytes(16).toString('base64');
    res.locals.cspNonce = nonce;
    res.locals.assetUrl = assetUrl;
    res.locals.liveReloadEnabled = IS_LIVE_RELOAD_ENABLED;
    const isHttps = isHttpsRequest(req);
    const cspDirectives = [
        "default-src 'self'",
        `script-src 'nonce-${nonce}' 'strict-dynamic' 'self' https:`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "media-src 'self' blob:",
        "connect-src 'self' https:",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    ];
    if (isHttps) {
        cspDirectives.push('upgrade-insecure-requests');
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (IS_DEV) {
        res.setHeader('Cache-Control', 'no-store, must-revalidate');
    }
    next();
});
// 1. Health check (before static & locale middleware)
app.get('/health', async (_req, res) => {
    const healthy = await (0, database_1.verifyDbHealthy)(2000);
    if (!healthy) {
        res.status(503).json({ ok: false });
        return;
    }
    res.status(200).json({ ok: true });
});
// 2. Dynamic SEO routes BEFORE express.static(PUBLIC_DIR)
app.get('/sitemap.xml', public_1.sitemapHandler);
app.get('/robots.txt', public_1.robotsHandler);
// 3. Static public assets (read-only) with reasonable Cache-Control lifetimes
app.use(express_1.default.static(PUBLIC_DIR, {
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        const normalized = filePath.replace(/\\/g, '/');
        const reqUrl = res.req?.originalUrl ?? '';
        const hasVersionParam = /[?&]v=[^&]+/.test(reqUrl);
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        if (IS_DEV) {
            res.setHeader('Cache-Control', 'no-store, must-revalidate');
        }
        else if (hasVersionParam || IMMUTABLE_PATH_RE.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000');
        }
        else if (LONG_CACHE_EXT_RE.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
        }
        else if (SHORT_META_EXT_RE.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=3600');
        }
        else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
        }
    },
}));
// 4. OpenGraph & Twitter 1200x630 banners
(0, public_1.registerOgBannerRoutes)(app, OG_DIR);
// 5. Zero-dep cookie parser & hardened body parsers (1mb cap — no base64 uploads)
app.use(cookies_1.cookieParserMiddleware);
app.use(express_1.default.json({ limit: '1mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '1mb' }));
// 6. Global bilingual locale & template locals middleware
app.use(locale_1.localeAndLocalsMiddleware);
// 7. Language switcher & first-party engagement/fingerprint telemetry beacon
app.get('/lang/:locale', public_1.langSwitchHandler);
const beaconRateMap = new Map();
app.post('/api/analytics/collect', express_1.default.text({ type: 'text/plain', limit: '32kb' }), async (req, res) => {
    try {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const bucket = beaconRateMap.get(ip);
        if (bucket && bucket.resetAt > now) {
            if (bucket.count >= 120) {
                res.status(204).end();
                return;
            }
            bucket.count += 1;
        }
        else {
            if (beaconRateMap.size > 1000)
                beaconRateMap.clear();
            beaconRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
        }
        let payload = req.body;
        if (typeof payload === 'string') {
            try {
                payload = JSON.parse(payload);
            }
            catch {
                res.status(204).end();
                return;
            }
        }
        await (0, analyticsService_1.recordEngagementBeacon)(req, payload);
    }
    catch {
        // Silently absorb async telemetry errors so /api/analytics/collect never crashes the process
    }
    if (!res.headersSent) {
        res.status(204).end();
    }
});
// 8. Analytics & Management HTML console (/analytics/manage) & protected API router
app.use(auth_1.ADMIN_BASE_PATH, admin_1.adminRouter);
app.use('/api/admin', apiAdmin_1.apiAdminRouter);
// Short-TTL cached DB health probe for public 503 guard
let cachedDbHealthy = true;
let cachedDbCheckedAt = 0;
async function isDbHealthyCached() {
    const now = Date.now();
    if (now - cachedDbCheckedAt < 2000) {
        return cachedDbHealthy;
    }
    cachedDbCheckedAt = now;
    cachedDbHealthy = await (0, database_1.verifyDbHealthy)(1500);
    return cachedDbHealthy;
}
// 9. Maintenance / DB-Health 503 guard & explicit error view renderer
async function renderErrorView(req, res, statusCode, retryAfterSeconds = 120) {
    const locale = res.locals.locale === 'ar' || req.path === '/ar' || req.path.startsWith('/ar/') ? 'ar' : 'en';
    let ui = locale === 'ar' ? i18n_ar_1.AR_UI : i18n_en_1.EN_UI;
    try {
        ui = res.locals.ui ?? (await (0, dataParser_1.getUiDictionary)(locale));
    }
    catch {
        ui = locale === 'ar' ? i18n_ar_1.AR_UI : i18n_en_1.EN_UI;
    }
    res.removeHeader('Link');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (statusCode === 503) {
        res.setHeader('Retry-After', String(retryAfterSeconds));
        res.setHeader('Cache-Control', 'no-store');
        const pageTitle = ui.error503?.pageTitle ||
            (locale === 'ar'
                ? 'الخدمة غير متاحة مؤقتاً (503) | إنسورس'
                : 'Service Temporarily Unavailable (503) | Insource');
        const description = ui.error503?.description ||
            (locale === 'ar'
                ? 'الخدمة متوقفة مؤقتاً للصيانة. يُرجى إعادة المحاولة بعد لحظات.'
                : 'Service temporarily unavailable. Please try again shortly.');
        res.status(503).render('pages/503', {
            title: pageTitle,
            locale,
            dir: locale === 'ar' ? 'rtl' : 'ltr',
            localePrefix: locale === 'ar' ? '/ar' : '',
            currentPath: '/503',
            isErrorPage: true,
            retryAfterSeconds,
            ui,
            seo: {
                ...(res.locals.seo || {}),
                title: pageTitle,
                description,
                ogTitle: pageTitle,
                ogDescription: description,
                robots: 'noindex, nofollow',
                jsonLd: [],
            },
        });
        return;
    }
    const pageTitle = ui.error404?.pageTitle ||
        (locale === 'ar' ? 'الصفحة غير موجودة (404) | إنسورس' : 'Page Not Found (404) | Insource');
    const description = ui.error404?.description ||
        (locale === 'ar' ? 'الصفحة المطلوبة غير موجودة.' : 'The requested page could not be found.');
    res.status(404).render('pages/404', {
        title: pageTitle,
        locale,
        dir: locale === 'ar' ? 'rtl' : 'ltr',
        localePrefix: locale === 'ar' ? '/ar' : '',
        currentPath: typeof res.locals.currentPath === 'string' ? res.locals.currentPath : req.path,
        requestedPath: req.originalUrl.split('?')[0] || req.path,
        isErrorPage: true,
        ui,
        seo: {
            ...(res.locals.seo || {}),
            title: pageTitle,
            description,
            ogTitle: pageTitle,
            ogDescription: description,
            robots: 'noindex, nofollow',
            jsonLd: [],
        },
    });
}
// Explicit 503 error-document routes (usable by Nginx/Caddy error_page 503 and live verification)
app.get(['/503', '/ar/503'], async (req, res) => {
    await renderErrorView(req, res, 503, 120);
});
// Maintenance mode / database-unavailable 503 guard for public routes
app.use(async (req, res, next) => {
    const maintenanceEnabled = process.env.MAINTENANCE_MODE === '1' || process.env.MAINTENANCE_MODE === 'true';
    const isBypassPath = req.path === '/health' ||
        req.path === auth_1.ADMIN_BASE_PATH ||
        req.path.startsWith(`${auth_1.ADMIN_BASE_PATH}/`) ||
        req.path.startsWith('/api/admin');
    if (!isBypassPath && (maintenanceEnabled || !(await isDbHealthyCached()))) {
        const isApi = req.path.startsWith('/api/') ||
            Boolean(req.headers.accept &&
                req.headers.accept.includes('application/json') &&
                !req.headers.accept.includes('text/html'));
        if (isApi) {
            res.setHeader('Retry-After', '120');
            res.setHeader('Cache-Control', 'no-store');
            res.status(503).json({
                ok: false,
                error: 'Service temporarily unavailable. Please try again shortly.',
                code: 'SERVICE_UNAVAILABLE',
            });
            return;
        }
        await renderErrorView(req, res, 503, 120);
        return;
    }
    next();
});
// 10. Bilingual Blog & Public routes
app.use('/', (0, blog_1.createBlogRouter)('en'));
app.use('/ar', (0, blog_1.createBlogRouter)('ar'));
app.use('/', (0, public_1.createPublicRouter)('en'));
app.use('/ar', (0, public_1.createPublicRouter)('ar'));
// 11. 404 Handler
app.use(async (req, res) => {
    if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, error: 'Not Found', code: 'NOT_FOUND' });
        return;
    }
    await renderErrorView(req, res, 404);
});
// 12. 4-arg Express 5 Error Handler
app.use(async (err, req, res, _next) => {
    const isApi = req.path.startsWith('/api/') ||
        Boolean(req.headers.accept &&
            req.headers.accept.includes('application/json') &&
            !req.headers.accept.includes('text/html'));
    if (err instanceof cms_1.AppError) {
        if (isApi) {
            if (err.statusCode === 503) {
                res.setHeader('Retry-After', '60');
            }
            res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
            return;
        }
        if (err.statusCode === 503) {
            await renderErrorView(req, res, 503, 60);
            return;
        }
        if (err.statusCode === 404) {
            await renderErrorView(req, res, 404);
            return;
        }
        res.status(err.statusCode).send(err.message);
        return;
    }
    const errObj = err;
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413 || errObj?.statusCode === 413) {
        if (isApi) {
            res.status(413).json({ ok: false, error: 'Payload too large.', code: 'PAYLOAD_TOO_LARGE' });
            return;
        }
        res.status(413).send('Payload too large.');
        return;
    }
    if (errObj?.type === 'entity.parse.failed' || (err instanceof SyntaxError && errObj?.status === 400)) {
        if (isApi) {
            res.status(400).json({ ok: false, error: 'Malformed JSON body.', code: 'BAD_JSON' });
            return;
        }
        res.status(400).send('Malformed request body.');
        return;
    }
    const isServiceUnavailable = errObj?.status === 503 ||
        errObj?.statusCode === 503 ||
        errObj?.name === 'MongoNetworkError' ||
        errObj?.name === 'MongoServerSelectionError' ||
        errObj?.name === 'MongoTopologyClosedError' ||
        errObj?.name === 'MongoPoolClearedError';
    console.error('[server] Unhandled error:', err);
    if (isServiceUnavailable) {
        if (isApi) {
            res.setHeader('Retry-After', '60');
            res.status(503).json({
                ok: false,
                error: 'Service temporarily unavailable. Please try again shortly.',
                code: 'SERVICE_UNAVAILABLE',
            });
            return;
        }
        await renderErrorView(req, res, 503, 60);
        return;
    }
    if (isApi) {
        res.status(500).json({ ok: false, error: 'Internal Server Error', code: 'INTERNAL_ERROR' });
        return;
    }
    await renderErrorView(req, res, 503, 60);
});
let httpServer = null;
let shuttingDown = false;
async function gracefulShutdown(signal) {
    if (shuttingDown)
        return;
    shuttingDown = true;
    console.log(`[server] Received ${signal}, shutting down gracefully...`);
    const forceTimer = setTimeout(() => {
        console.error('[server] Forced exit after shutdown timeout.');
        process.exit(1);
    }, 5000);
    forceTimer.unref();
    try {
        devLiveReload?.close();
        if (httpServer) {
            await new Promise((resolve) => {
                httpServer?.close(() => resolve());
                httpServer?.closeAllConnections?.();
            });
        }
        await (0, database_1.closeDb)();
        clearTimeout(forceTimer);
        process.exit(0);
    }
    catch (err) {
        console.error('[server] Error during shutdown:', err);
        process.exit(1);
    }
}
async function bootstrap() {
    if (!process.env.MONGODB_URI?.trim()) {
        console.error('[server] FATAL: MONGODB_URI environment variable is not set. Configure MONGODB_URI (and optionally MONGODB_DB_NAME) before starting the server.');
        process.exit(1);
    }
    try {
        await (0, database_1.initDatabase)();
        console.log(`[db] Connected to MongoDB database "${(0, database_1.getMongoDbName)()}".`);
    }
    catch (err) {
        console.error('[server] FATAL: Unable to connect to MongoDB. Verify MONGODB_URI, network/IP allowlist, and credentials:', err instanceof Error ? err.message : err);
        process.exit(1);
    }
    httpServer = app.listen(PORT, HOST, () => {
        const addr = httpServer?.address();
        const actualPort = typeof addr === 'object' && addr ? addr.port : PORT;
        console.log(`Server running at http://localhost:${actualPort}`);
        if (IS_DEV) {
            console.log(IS_LIVE_RELOAD_ENABLED
                ? '[dev] View cache disabled; live reload active (watching views/, public/css/, public/js/).'
                : '[dev] View cache disabled.');
        }
    });
    process.once('SIGTERM', () => {
        void gracefulShutdown('SIGTERM');
    });
    process.once('SIGINT', () => {
        void gracefulShutdown('SIGINT');
    });
}
void bootstrap();
//# sourceMappingURL=server.js.map