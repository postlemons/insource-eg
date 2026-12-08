"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const database_1 = require("./db/database");
const cookies_1 = require("./middleware/cookies");
const locale_1 = require("./middleware/locale");
const admin_1 = require("./routes/admin");
const apiAdmin_1 = require("./routes/apiAdmin");
const blog_1 = require("./routes/blog");
const public_1 = require("./routes/public");
const analyticsService_1 = require("./services/analyticsService");
const cms_1 = require("./types/cms");
const dataParser_1 = require("./utils/dataParser");
const parsedPort = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const PORT = Number.isFinite(parsedPort) && parsedPort >= 0 ? parsedPort : 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = node_path_1.default.resolve(process.cwd(), 'public');
const OG_DIR = node_path_1.default.resolve(PUBLIC_DIR, 'images/og');
node_fs_1.default.mkdirSync((0, database_1.getDataDir)(), { recursive: true });
node_fs_1.default.mkdirSync((0, database_1.getUploadsDir)(), { recursive: true });
(0, database_1.initDatabase)();
const app = (0, express_1.default)();
app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', node_path_1.default.resolve(process.cwd(), 'views'));
app.set("trust proxy", 1);
// Baseline security headers
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});
// 1. Health check (before static & locale middleware)
app.get('/health', (_req, res) => {
    if (!(0, database_1.verifyDbHealthy)()) {
        res.status(503).json({ ok: false });
        return;
    }
    res.status(200).json({ ok: true });
});
// 2. Dynamic SEO routes BEFORE express.static(PUBLIC_DIR)
app.get('/sitemap.xml', public_1.sitemapHandler);
app.get('/robots.txt', public_1.robotsHandler);
// 3. Uploaded media directory BEFORE PUBLIC_DIR
app.use('/uploads', express_1.default.static((0, database_1.getUploadsDir)(), {
    maxAge: '7d',
    index: false,
    setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
    },
}));
// 4. Static public assets
app.use(express_1.default.static(PUBLIC_DIR));
// 5. OpenGraph & Twitter 1200x630 banners
(0, public_1.registerOgBannerRoutes)(app, OG_DIR);
// 6. Zero-dep cookie parser & body parsers (8mb JSON limit for base64 media uploads)
app.use(cookies_1.cookieParserMiddleware);
app.use(express_1.default.json({ limit: '8mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '2mb' }));
// 7. Global bilingual locale & template locals middleware
app.use(locale_1.localeAndLocalsMiddleware);
// 8. Language switcher & first-party engagement telemetry beacon
app.get('/lang/:locale', public_1.langSwitchHandler);
const beaconRateMap = new Map();
app.post('/api/analytics/collect', express_1.default.text({ type: 'text/plain', limit: '32kb' }), (req, res) => {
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
    (0, analyticsService_1.recordEngagementBeacon)(req, payload);
    res.status(204).end();
});
// 9. Admin HTML & protected API routers
app.use('/admin', admin_1.adminRouter);
app.use('/api/admin', apiAdmin_1.apiAdminRouter);
// 10. Bilingual Blog & Public routes
app.use('/', (0, blog_1.createBlogRouter)('en'));
app.use('/ar', (0, blog_1.createBlogRouter)('ar'));
app.use('/', (0, public_1.createPublicRouter)('en'));
app.use('/ar', (0, public_1.createPublicRouter)('ar'));
// 11. 404 Handler
app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, error: 'Not Found', code: 'NOT_FOUND' });
        return;
    }
    const locale = res.locals.locale === 'ar' ? 'ar' : 'en';
    const ui = (0, dataParser_1.getUiDictionary)(locale);
    res.status(404).render('pages/404', {
        title: ui.error404.pageTitle,
        currentPath: typeof res.locals.currentPath === 'string' ? res.locals.currentPath : req.path,
    });
});
// 12. 4-arg Express 5 Error Handler
app.use((err, req, res, _next) => {
    const isApi = req.path.startsWith('/api/') ||
        Boolean(req.headers.accept && req.headers.accept.includes('application/json'));
    if (err instanceof cms_1.AppError) {
        if (isApi) {
            res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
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
    console.error('[server] Unhandled error:', err);
    if (isApi) {
        res.status(500).json({ ok: false, error: 'Internal Server Error', code: 'INTERNAL_ERROR' });
        return;
    }
    res.status(500).send('Internal Server Error');
});
const server = app.listen(PORT, HOST, () => {
    const addr = server.address();
    const actualPort = typeof addr === 'object' && addr ? addr.port : PORT;
    console.log(`Server running at http://localhost:${actualPort}`);
});
function gracefulShutdown(signal) {
    console.log(`[server] Received ${signal}, shutting down...`);
    server.close(() => {
        (0, database_1.closeDb)();
        process.exit(0);
    });
}
process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.once('SIGINT', () => gracefulShutdown('SIGINT'));
//# sourceMappingURL=server.js.map