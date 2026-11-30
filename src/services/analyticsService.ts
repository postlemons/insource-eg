import type { Request } from 'express';
import { getDb, readNumber, readString } from '../db/database';
import type {
  AnalyticsDailyPoint,
  AnalyticsEventType,
  AnalyticsSummary,
  AnalyticsTopPage,
  DatabaseRow,
  DeviceClass,
  Locale,
} from '../types/cms';

const EXCLUDED_PREFIXES = [
  '/admin',
  '/api',
  '/uploads',
  '/assets',
  '/css',
  '/js',
  '/images',
  '/fonts',
  '/lang',
];

const EXCLUDED_EXACT_PATHS = new Set([
  '/health',
  '/sitemap.xml',
  '/robots.txt',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/favicon.png',
  '/apple-icon.png',
  '/opengraph-image',
  '/twitter-image',
]);

const STATIC_EXT_REGEX =
  /\.(?:css|js|mjs|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|json|xml|txt|webmanifest)$/i;

export function shouldTrackPath(pathname: string): boolean {
  if (!pathname || !pathname.startsWith('/')) {
    return false;
  }
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (EXCLUDED_EXACT_PATHS.has(normalized)) {
    return false;
  }
  if (normalized.endsWith('/opengraph-image') || normalized.endsWith('/twitter-image')) {
    return false;
  }
  for (const prefix of EXCLUDED_PREFIXES) {
    if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
      return false;
    }
  }
  if (STATIC_EXT_REGEX.test(normalized)) {
    return false;
  }
  return true;
}

export function classifyDevice(userAgent: string | undefined): DeviceClass {
  if (!userAgent) {
    return 'desktop';
  }
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(userAgent)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android.*mobile|blackberry|opera mini|iemobile|wpdesktop/i.test(userAgent)) {
    return 'mobile';
  }
  return 'desktop';
}

export function extractReferrerHost(referer: string | undefined): string {
  if (!referer) {
    return '';
  }
  try {
    return new URL(referer).hostname.toLowerCase();
  } catch {
    return '';
  }
}

export function recordEvent(
  eventType: AnalyticsEventType,
  pagePath: string,
  locale: Locale,
  referrerHost = '',
  deviceClass: DeviceClass = 'desktop'
): void {
  const db = getDb();
  const normalizedPath = pagePath.length > 1 ? pagePath.replace(/\/+$/, '') : pagePath || '/';
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO analytics_events (event_type, path, locale, referrer_host, device_class, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(eventType, normalizedPath, locale, referrerHost, deviceClass, createdAt);
}

export function trackPublicPageview(req: Request, locale: Locale, pagePath?: string): void {
  if (req.method.toUpperCase() !== 'GET') {
    return;
  }
  const targetPath = pagePath ?? req.path;
  if (!shouldTrackPath(targetPath)) {
    return;
  }

  try {
    recordEvent(
      'pageview',
      targetPath,
      locale,
      extractReferrerHost(req.get('referer')),
      classifyDevice(req.get('user-agent'))
    );
  } catch (err) {
    console.error('[analytics] Failed to record pageview:', err);
  }
}

export function getAnalyticsSummary(daysInput = 30): AnalyticsSummary {
  const days = Math.min(365, Math.max(1, Math.floor(daysInput)));
  const sinceIso = new Date(Date.now() - days * 86_400_000).toISOString();
  const db = getDb();

  const totalsRow = db
    .prepare(
      `SELECT
         SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS pageviews,
         SUM(CASE WHEN event_type = 'conversion' THEN 1 ELSE 0 END) AS conversions,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE created_at >= ?`
    )
    .get(sinceIso) as DatabaseRow | undefined;

  const pageviews = totalsRow ? readNumber(totalsRow, 'pageviews', 0) : 0;
  const conversions = totalsRow ? readNumber(totalsRow, 'conversions', 0) : 0;
  const enViews = totalsRow ? readNumber(totalsRow, 'en_views', 0) : 0;
  const arViews = totalsRow ? readNumber(totalsRow, 'ar_views', 0) : 0;

  const conversionRate =
    pageviews > 0 ? Number(((conversions / pageviews) * 100).toFixed(2)) : 0;
  const enPct = pageviews > 0 ? Number(((enViews / pageviews) * 100).toFixed(1)) : 0;
  const arPct = pageviews > 0 ? Number(((arViews / pageviews) * 100).toFixed(1)) : 0;

  const topRows = db
    .prepare(
      `SELECT
         path,
         COUNT(*) AS views,
         SUM(CASE WHEN locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE event_type = 'pageview' AND created_at >= ?
       GROUP BY path
       ORDER BY views DESC, path ASC
       LIMIT 10`
    )
    .all(sinceIso) as DatabaseRow[];

  const topPages: AnalyticsTopPage[] = topRows.map((row) => ({
    path: readString(row, 'path', '/'),
    views: readNumber(row, 'views', 0),
    enViews: readNumber(row, 'en_views', 0),
    arViews: readNumber(row, 'ar_views', 0),
  }));

  const dailyRows = db
    .prepare(
      `SELECT
         substr(created_at, 1, 10) AS day,
         SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS pageviews,
         SUM(CASE WHEN event_type = 'conversion' THEN 1 ELSE 0 END) AS conversions,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE created_at >= ?
       GROUP BY day
       ORDER BY day ASC`
    )
    .all(sinceIso) as DatabaseRow[];

  const dailySeries: AnalyticsDailyPoint[] = dailyRows.map((row) => ({
    date: readString(row, 'day'),
    pageviews: readNumber(row, 'pageviews', 0),
    conversions: readNumber(row, 'conversions', 0),
    enViews: readNumber(row, 'en_views', 0),
    arViews: readNumber(row, 'ar_views', 0),
  }));

  return {
    totals: {
      pageviews,
      conversions,
      conversionRate,
      enViews,
      arViews,
    },
    localeSplit: {
      enPct,
      arPct,
    },
    topPages,
    dailySeries,
  };
}
