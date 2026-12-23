import './utils/loadEnv';
import crypto from 'node:crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type { Server } from 'node:http';
import path from 'node:path';
import { AR_UI } from './data/i18n-ar';
import { EN_UI } from './data/i18n-en';
import { closeDb, getMongoDbName, initDatabase, verifyDbHealthy } from './db/database';
import { ADMIN_BASE_PATH } from './middleware/auth';
import { cookieParserMiddleware } from './middleware/cookies';
import { localeAndLocalsMiddleware } from './middleware/locale';
import { adminRouter } from './routes/admin';
import { apiAdminRouter } from './routes/apiAdmin';
import { createBlogRouter } from './routes/blog';
import {
  createPublicRouter,
  langSwitchHandler,
  registerOgBannerRoutes,
  robotsHandler,
  sitemapHandler,
} from './routes/public';
import { recordEngagementBeacon } from './services/analyticsService';
import { AppError } from './types/cms';
import type { Locale } from './types/cms';
import type { UiDictionary } from './types/i18n';
import { createAssetUrlHelper } from './utils/assetVersion';
import { getUiDictionary } from './utils/dataParser';
import { attachDevLiveReload } from './utils/devLiveReload';
import type { DevLiveReloadHandle } from './utils/devLiveReload';

const parsedPort = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const PORT = Number.isFinite(parsedPort) && parsedPort >= 0 ? parsedPort : 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const VIEWS_DIR = path.resolve(process.cwd(), 'views');
const OG_DIR = path.resolve(PUBLIC_DIR, 'images/og');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_DEV = !IS_PRODUCTION;
const IS_LIVE_RELOAD_ENABLED = IS_DEV && process.env.ENABLE_LIVE_RELOAD === '1';

const IMMUTABLE_PATH_RE = /(?:^|\/)(?:assets\/_next\/static\/media|fonts|js\/vendor)\//;
const LONG_CACHE_EXT_RE = /\.(?:woff2?|ttf|eot|webp|png|jpe?g|gif|svg|ico|mp4|webm|mp3)$/i;
const SHORT_META_EXT_RE = /\.(?:webmanifest|xml|txt)$/i;

const assetUrl = createAssetUrlHelper(PUBLIC_DIR, IS_PRODUCTION);

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const forwarded = req.get('x-forwarded-proto');
  if (typeof forwarded === 'string') {
    const first = forwarded.split(',')[0]?.trim().toLowerCase();
    if (first === 'https') return true;
  }
  return false;
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', VIEWS_DIR);
app.set('view cache', IS_PRODUCTION);

let devLiveReload: DevLiveReloadHandle | null = null;
if (IS_LIVE_RELOAD_ENABLED) {
  devLiveReload = attachDevLiveReload(app, {
    viewsDir: VIEWS_DIR,
    publicDir: PUBLIC_DIR,
  });
}

// Baseline security headers, per-request cryptographic CSP nonce & template asset helpers
app.use((req: Request, res: Response, next: NextFunction): void => {
  const nonce = crypto.randomBytes(16).toString('base64');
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
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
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
app.get('/health', async (_req: Request, res: Response): Promise<void> => {
  const healthy = await verifyDbHealthy(2000);
  if (!healthy) {
    res.status(503).json({ ok: false });
    return;
  }
  res.status(200).json({ ok: true });
});

// 2. Dynamic SEO routes BEFORE express.static(PUBLIC_DIR)
app.get('/sitemap.xml', sitemapHandler);
app.get('/robots.txt', robotsHandler);

// 3. Static public assets (read-only) with reasonable Cache-Control lifetimes
app.use(
  express.static(PUBLIC_DIR, {
    etag: true,
    lastModified: true,
    setHeaders: (res: Response, filePath: string): void => {
      const normalized = filePath.replace(/\\/g, '/');
      const reqUrl = res.req?.originalUrl ?? '';
      const hasVersionParam = /[?&]v=[^&]+/.test(reqUrl);

      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

      if (IS_DEV) {
        res.setHeader('Cache-Control', 'no-store, must-revalidate');
      } else if (hasVersionParam || IMMUTABLE_PATH_RE.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=2592000');
      } else if (LONG_CACHE_EXT_RE.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      } else if (SHORT_META_EXT_RE.test(normalized)) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

// 4. OpenGraph & Twitter 1200x630 banners
registerOgBannerRoutes(app, OG_DIR);

// 5. Zero-dep cookie parser & hardened body parsers (1mb cap — no base64 uploads)
app.use(cookieParserMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 6. Global bilingual locale & template locals middleware
app.use(localeAndLocalsMiddleware);

// 7. Language switcher & first-party engagement/fingerprint telemetry beacon
app.get('/lang/:locale', langSwitchHandler);

const beaconRateMap = new Map<string, { count: number; resetAt: number }>();
app.post(
  '/api/analytics/collect',
  express.text({ type: 'text/plain', limit: '32kb' }),
  async (req: Request, res: Response): Promise<void> => {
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
      } else {
        if (beaconRateMap.size > 1000) beaconRateMap.clear();
        beaconRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      }

      let payload: unknown = req.body;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch {
          res.status(204).end();
          return;
        }
      }

      await recordEngagementBeacon(req, payload);
    } catch {
      // Silently absorb async telemetry errors so /api/analytics/collect never crashes the process
    }
    if (!res.headersSent) {
      res.status(204).end();
    }
  }
);

// 8. Analytics & Management HTML console (/analytics/manage) & protected API router
app.use(ADMIN_BASE_PATH, adminRouter);
app.use('/api/admin', apiAdminRouter);

// Short-TTL cached DB health probe for public 503 guard
let cachedDbHealthy = true;
let cachedDbCheckedAt = 0;

async function isDbHealthyCached(): Promise<boolean> {
  const now = Date.now();
  if (now - cachedDbCheckedAt < 2000) {
    return cachedDbHealthy;
  }
  cachedDbCheckedAt = now;
  cachedDbHealthy = await verifyDbHealthy(1500);
  return cachedDbHealthy;
}

// 9. Maintenance / DB-Health 503 guard & explicit error view renderer
async function renderErrorView(
  req: Request,
  res: Response,
  statusCode: 404 | 503,
  retryAfterSeconds = 120
): Promise<void> {
  const locale: Locale =
    res.locals.locale === 'ar' || req.path === '/ar' || req.path.startsWith('/ar/') ? 'ar' : 'en';
  let ui: UiDictionary = locale === 'ar' ? AR_UI : EN_UI;
  try {
    ui = (res.locals.ui as UiDictionary | undefined) ?? (await getUiDictionary(locale));
  } catch {
    ui = locale === 'ar' ? AR_UI : EN_UI;
  }

  res.removeHeader('Link');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  if (statusCode === 503) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.setHeader('Cache-Control', 'no-store');
    const pageTitle =
      ui.error503?.pageTitle ||
      (locale === 'ar'
        ? 'الخدمة غير متاحة مؤقتاً (503) | إنسورس'
        : 'Service Temporarily Unavailable (503) | Insource');
    const description =
      ui.error503?.description ||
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

  const pageTitle =
    ui.error404?.pageTitle ||
    (locale === 'ar' ? 'الصفحة غير موجودة (404) | إنسورس' : 'Page Not Found (404) | Insource');
  const description =
    ui.error404?.description ||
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
app.get(['/503', '/ar/503'], async (req: Request, res: Response): Promise<void> => {
  await renderErrorView(req, res, 503, 120);
});

// Maintenance mode / database-unavailable 503 guard for public routes
app.use(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const maintenanceEnabled =
    process.env.MAINTENANCE_MODE === '1' || process.env.MAINTENANCE_MODE === 'true';
  const isBypassPath =
    req.path === '/health' ||
    req.path === ADMIN_BASE_PATH ||
    req.path.startsWith(`${ADMIN_BASE_PATH}/`) ||
    req.path.startsWith('/api/admin');

  if (!isBypassPath && (maintenanceEnabled || !(await isDbHealthyCached()))) {
    const isApi =
      req.path.startsWith('/api/') ||
      Boolean(
        req.headers.accept &&
          req.headers.accept.includes('application/json') &&
          !req.headers.accept.includes('text/html')
      );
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
app.use('/', createBlogRouter('en'));
app.use('/ar', createBlogRouter('ar'));
app.use('/', createPublicRouter('en'));
app.use('/ar', createPublicRouter('ar'));

// 11. 404 Handler
app.use(async (req: Request, res: Response): Promise<void> => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ ok: false, error: 'Not Found', code: 'NOT_FOUND' });
    return;
  }

  await renderErrorView(req, res, 404);
});

// 12. 4-arg Express 5 Error Handler
app.use(
  async (err: unknown, req: Request, res: Response, _next: NextFunction): Promise<void> => {
    const isApi =
      req.path.startsWith('/api/') ||
      Boolean(
        req.headers.accept &&
          req.headers.accept.includes('application/json') &&
          !req.headers.accept.includes('text/html')
      );

    if (err instanceof AppError) {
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

    const errObj = err as {
      name?: string;
      type?: string;
      status?: number;
      statusCode?: number;
      code?: string;
      message?: string;
    };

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

    const isServiceUnavailable =
      errObj?.status === 503 ||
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
  }
);

let httpServer: Server | null = null;
let shuttingDown = false;

async function gracefulShutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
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
      await new Promise<void>((resolve) => {
        httpServer?.close(() => resolve());
        httpServer?.closeAllConnections?.();
      });
    }
    await closeDb();
    clearTimeout(forceTimer);
    process.exit(0);
  } catch (err) {
    console.error('[server] Error during shutdown:', err);
    process.exit(1);
  }
}

async function bootstrap(): Promise<void> {
  if (!process.env.MONGODB_URI?.trim()) {
    console.error(
      '[server] FATAL: MONGODB_URI environment variable is not set. Configure MONGODB_URI (and optionally MONGODB_DB_NAME) before starting the server.'
    );
    process.exit(1);
  }

  try {
    await initDatabase();
    console.log(`[db] Connected to MongoDB database "${getMongoDbName()}".`);
  } catch (err) {
    console.error(
      '[server] FATAL: Unable to connect to MongoDB. Verify MONGODB_URI, network/IP allowlist, and credentials:',
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  }

  httpServer = app.listen(PORT, HOST, () => {
    const addr = httpServer?.address();
    const actualPort = typeof addr === 'object' && addr ? addr.port : PORT;
    console.log(`Server running at http://localhost:${actualPort}`);
    if (IS_DEV) {
      console.log(
        IS_LIVE_RELOAD_ENABLED
          ? '[dev] View cache disabled; live reload active (watching views/, public/css/, public/js/).'
          : '[dev] View cache disabled.'
      );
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
