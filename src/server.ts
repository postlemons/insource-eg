import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { closeDb, getDataDir, getUploadsDir, initDatabase, verifyDbHealthy } from './db/database';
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
import { getUiDictionary } from './utils/dataParser';

const parsedPort = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const PORT = Number.isFinite(parsedPort) && parsedPort >= 0 ? parsedPort : 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const OG_DIR = path.resolve(PUBLIC_DIR, 'images/og');

fs.mkdirSync(getDataDir(), { recursive: true });
fs.mkdirSync(getUploadsDir(), { recursive: true });
initDatabase();

const app = express();
app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.resolve(process.cwd(), 'views'));
app.set("trust proxy", 1);

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// 1. Health check (before static & locale middleware)
app.get('/health', (_req: Request, res: Response): void => {
  if (!verifyDbHealthy()) {
    res.status(503).json({ ok: false });
    return;
  }
  res.status(200).json({ ok: true });
});

// 2. Dynamic SEO routes BEFORE express.static(PUBLIC_DIR)
app.get('/sitemap.xml', sitemapHandler);
app.get('/robots.txt', robotsHandler);

// 3. Uploaded media directory BEFORE PUBLIC_DIR
app.use(
  '/uploads',
  express.static(getUploadsDir(), {
    maxAge: '7d',
    index: false,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// 4. Static public assets
app.use(express.static(PUBLIC_DIR));

// 5. OpenGraph & Twitter 1200x630 banners
registerOgBannerRoutes(app, OG_DIR);

// 6. Zero-dep cookie parser & body parsers (8mb JSON limit for base64 media uploads)
app.use(cookieParserMiddleware);
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 7. Global bilingual locale & template locals middleware
app.use(localeAndLocalsMiddleware);

// 8. Language switcher & first-party engagement telemetry beacon
app.get('/lang/:locale', langSwitchHandler);

const beaconRateMap = new Map<string, { count: number; resetAt: number }>();
app.post(
  '/api/analytics/collect',
  express.text({ type: 'text/plain', limit: '32kb' }),
  (req: Request, res: Response): void => {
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

    recordEngagementBeacon(req, payload);
    res.status(204).end();
  }
);

// 9. Admin HTML & protected API routers
app.use('/admin', adminRouter);
app.use('/api/admin', apiAdminRouter);

// 10. Bilingual Blog & Public routes
app.use('/', createBlogRouter('en'));
app.use('/ar', createBlogRouter('ar'));
app.use('/', createPublicRouter('en'));
app.use('/ar', createPublicRouter('ar'));

// 11. 404 Handler
app.use((req: Request, res: Response): void => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ ok: false, error: 'Not Found', code: 'NOT_FOUND' });
    return;
  }

  const locale: Locale = res.locals.locale === 'ar' ? 'ar' : 'en';
  const ui = getUiDictionary(locale);
  res.status(404).render('pages/404', {
    title: ui.error404.pageTitle,
    currentPath: typeof res.locals.currentPath === 'string' ? res.locals.currentPath : req.path,
  });
});

// 12. 4-arg Express 5 Error Handler
app.use((err: unknown, req: Request, res: Response, _next: NextFunction): void => {
  const isApi =
    req.path.startsWith('/api/') ||
    Boolean(req.headers.accept && req.headers.accept.includes('application/json'));

  if (err instanceof AppError) {
    if (isApi) {
      res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
      return;
    }
    res.status(err.statusCode).send(err.message);
    return;
  }

  const errObj = err as { type?: string; status?: number; statusCode?: number; message?: string };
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

function gracefulShutdown(signal: string): void {
  console.log(`[server] Received ${signal}, shutting down...`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.once('SIGINT', () => gracefulShutdown('SIGINT'));
