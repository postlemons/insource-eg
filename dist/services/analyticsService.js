"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCountryName = getCountryName;
exports.shouldTrackPath = shouldTrackPath;
exports.classifyDevice = classifyDevice;
exports.extractReferrerHost = extractReferrerHost;
exports.resolveCountryCode = resolveCountryCode;
exports.recordEvent = recordEvent;
exports.trackPublicPageview = trackPublicPageview;
exports.parseBeaconPayload = parseBeaconPayload;
exports.recordEngagementBeacon = recordEngagementBeacon;
exports.getAnalyticsSummary = getAnalyticsSummary;
const database_1 = require("../db/database");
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
const STATIC_EXT_REGEX = /\.(?:css|js|mjs|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|json|xml|txt|webmanifest)$/i;
const TIMEZONE_TO_COUNTRY = {
    'Africa/Cairo': 'EG',
    'Asia/Riyadh': 'SA',
    'Asia/Dubai': 'AE',
    'Asia/Kuwait': 'KW',
    'Asia/Qatar': 'QA',
    'Asia/Bahrain': 'BH',
    'Asia/Muscat': 'OM',
    'Asia/Amman': 'JO',
    'Asia/Beirut': 'LB',
    'Asia/Baghdad': 'IQ',
    'Asia/Damascus': 'SY',
    'Asia/Aden': 'YE',
    'Asia/Gaza': 'PS',
    'Asia/Hebron': 'PS',
    'Africa/Casablanca': 'MA',
    'Africa/Tunis': 'TN',
    'Africa/Algiers': 'DZ',
    'Africa/Tripoli': 'LY',
    'Africa/Khartoum': 'SD',
    'America/New_York': 'US',
    'America/Chicago': 'US',
    'America/Denver': 'US',
    'America/Los_Angeles': 'US',
    'America/Phoenix': 'US',
    'America/Detroit': 'US',
    'America/Anchorage': 'US',
    'Pacific/Honolulu': 'US',
    'America/Toronto': 'CA',
    'America/Vancouver': 'CA',
    'America/Edmonton': 'CA',
    'America/Montreal': 'CA',
    'Europe/London': 'GB',
    'Europe/Dublin': 'IE',
    'Europe/Berlin': 'DE',
    'Europe/Paris': 'FR',
    'Europe/Amsterdam': 'NL',
    'Europe/Brussels': 'BE',
    'Europe/Madrid': 'ES',
    'Europe/Rome': 'IT',
    'Europe/Zurich': 'CH',
    'Europe/Vienna': 'AT',
    'Europe/Stockholm': 'SE',
    'Europe/Oslo': 'NO',
    'Europe/Copenhagen': 'DK',
    'Europe/Helsinki': 'FI',
    'Europe/Warsaw': 'PL',
    'Europe/Prague': 'CZ',
    'Europe/Lisbon': 'PT',
    'Europe/Athens': 'GR',
    'Europe/Istanbul': 'TR',
    'Asia/Istanbul': 'TR',
    'Asia/Kolkata': 'IN',
    'Asia/Calcutta': 'IN',
    'Asia/Karachi': 'PK',
    'Asia/Singapore': 'SG',
    'Asia/Kuala_Lumpur': 'MY',
    'Asia/Tokyo': 'JP',
    'Asia/Seoul': 'KR',
    'Asia/Shanghai': 'CN',
    'Asia/Hong_Kong': 'HK',
    'Asia/Manila': 'PH',
    'Asia/Jakarta': 'ID',
    'Australia/Sydney': 'AU',
    'Australia/Melbourne': 'AU',
    'Australia/Brisbane': 'AU',
    'Australia/Perth': 'AU',
    'Pacific/Auckland': 'NZ',
    'America/Sao_Paulo': 'BR',
    'America/Mexico_City': 'MX',
    'Africa/Johannesburg': 'ZA',
    'Africa/Lagos': 'NG',
    'Africa/Nairobi': 'KE',
};
const regionNames = typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;
function getCountryName(code) {
    const clean = code.trim().toUpperCase();
    if (!clean || clean === 'UNKNOWN' || !/^[A-Z]{2}$/.test(clean)) {
        return 'Unknown';
    }
    try {
        return regionNames?.of(clean) || clean;
    }
    catch {
        return clean;
    }
}
function shouldTrackPath(pathname) {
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
function classifyDevice(userAgent) {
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
function extractReferrerHost(referer) {
    if (!referer) {
        return '';
    }
    try {
        const host = new URL(referer).hostname.toLowerCase().replace(/^www\./, '');
        if (host === 'localhost' || host === '127.0.0.1' || host === 'insource-eg.com') {
            return '';
        }
        return host.slice(0, 120);
    }
    catch {
        return '';
    }
}
function sanitizeUtm(raw) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .slice(0, 48);
}
function resolveCountryCode(req, clientTimezone) {
    // 1. Authoritative reverse-proxy / CDN geolocation headers
    const headerKeys = [
        'cf-ipcountry',
        'x-vercel-ip-country',
        'cloudfront-viewer-country',
        'x-country-code',
        'x-geo-country',
    ];
    for (const h of headerKeys) {
        const val = req.get(h);
        if (val) {
            const code = val.trim().toUpperCase();
            if (/^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1') {
                return code;
            }
        }
    }
    // 2. Privacy-first client IANA timezone fallback (no IP storage / no third-party API)
    if (clientTimezone && typeof clientTimezone === 'string') {
        const tz = clientTimezone.trim();
        const mapped = TIMEZONE_TO_COUNTRY[tz];
        if (mapped) {
            return mapped;
        }
    }
    // 3. Accept-Language region subtag fallback (e.g., ar-EG -> EG, en-US -> US)
    const acceptLang = req.get('accept-language');
    if (acceptLang) {
        const firstTag = acceptLang.split(',')[0]?.split(';')[0]?.trim() || '';
        const regionMatch = firstTag.match(/^[a-z]{2,3}[-_]([A-Z]{2})$/i);
        if (regionMatch?.[1]) {
            const code = regionMatch[1].toUpperCase();
            if (/^[A-Z]{2}$/.test(code)) {
                return code;
            }
        }
    }
    return '';
}
function recordEvent(eventType, pagePath, locale, referrerHost = '', deviceClass = 'desktop', countryCode = '', utmSource = '') {
    const db = (0, database_1.getDb)();
    const normalizedPath = pagePath.length > 1 ? pagePath.replace(/\/+$/, '') : pagePath || '/';
    const createdAt = new Date().toISOString();
    db.prepare(`INSERT INTO analytics_events (event_type, path, locale, referrer_host, device_class, country_code, utm_source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(eventType, normalizedPath, locale, referrerHost, deviceClass, countryCode, utmSource, createdAt);
}
function trackPublicPageview(req, locale, pagePath) {
    if (req.method.toUpperCase() !== 'GET') {
        return;
    }
    const targetPath = pagePath ?? req.path;
    if (!shouldTrackPath(targetPath)) {
        return;
    }
    const utmSource = sanitizeUtm(req.query?.utm_source);
    const countryCode = resolveCountryCode(req);
    try {
        recordEvent('pageview', targetPath, locale, extractReferrerHost(req.get('referer')), classifyDevice(req.get('user-agent')), countryCode, utmSource);
    }
    catch (err) {
        console.error('[analytics] Failed to record pageview:', err);
    }
}
function sanitizeId(raw) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 64);
}
function sanitizeLabel(raw, maxLen) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen);
}
function parseBeaconPayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
    }
    const obj = raw;
    const visitId = sanitizeId(obj.visitId);
    const sessionId = sanitizeId(obj.sessionId);
    const rawPath = typeof obj.path === 'string' ? obj.path.trim() : '';
    const pathOnly = rawPath.split('?')[0]?.split('#')[0] || '';
    if (!visitId || !pathOnly.startsWith('/') || !shouldTrackPath(pathOnly)) {
        return null;
    }
    const locale = obj.locale === 'ar' ? 'ar' : 'en';
    const durationMs = Math.min(1_800_000, Math.max(0, Math.round(Number(obj.durationMs || 0) || 0)));
    const maxScrollPct = Math.min(100, Math.max(0, Math.round(Number(obj.maxScrollPct || 0) || 0)));
    const sections = [];
    if (Array.isArray(obj.sections)) {
        for (const item of obj.sections.slice(0, 25)) {
            if (!item || typeof item !== 'object')
                continue;
            const rec = item;
            const key = sanitizeId(rec.key);
            const label = sanitizeLabel(rec.label, 80);
            const dwellMs = Math.min(1_800_000, Math.max(0, Math.round(Number(rec.dwellMs || 0) || 0)));
            if (key && label && dwellMs >= 600) {
                sections.push({ key, label, dwellMs });
            }
        }
    }
    const clicks = [];
    if (Array.isArray(obj.clicks)) {
        for (const item of obj.clicks.slice(0, 10)) {
            if (!item || typeof item !== 'object')
                continue;
            const rec = item;
            const label = sanitizeLabel(rec.label, 80);
            const href = sanitizeLabel(rec.href, 180);
            if (label && href) {
                clicks.push({ label, href });
            }
        }
    }
    return {
        visitId,
        sessionId: sessionId || visitId,
        path: pathOnly.length > 1 ? pathOnly.replace(/\/+$/, '') : '/',
        locale,
        durationMs,
        maxScrollPct,
        timezone: typeof obj.timezone === 'string' ? obj.timezone.trim().slice(0, 64) : undefined,
        utmSource: sanitizeUtm(obj.utmSource) || undefined,
        referrerHost: typeof obj.referrerHost === 'string'
            ? extractReferrerHost(obj.referrerHost.startsWith('http') ? obj.referrerHost : `https://${obj.referrerHost}`) || undefined
            : undefined,
        sections,
        clicks,
    };
}
function recordEngagementBeacon(req, rawBody) {
    const payload = parseBeaconPayload(rawBody);
    if (!payload) {
        return false;
    }
    const db = (0, database_1.getDb)();
    const nowIso = new Date().toISOString();
    const deviceClass = classifyDevice(req.get('user-agent'));
    const countryCode = resolveCountryCode(req, payload.timezone);
    const referrerHost = payload.referrerHost || extractReferrerHost(req.get('referer'));
    const utmSource = payload.utmSource || '';
    db.exec('BEGIN IMMEDIATE');
    try {
        db.prepare(`INSERT INTO analytics_visits (
         visit_id, session_id, path, locale, device_class, country_code,
         referrer_host, utm_source, duration_ms, max_scroll_pct, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(visit_id) DO UPDATE SET
         duration_ms = MAX(analytics_visits.duration_ms, excluded.duration_ms),
         max_scroll_pct = MAX(analytics_visits.max_scroll_pct, excluded.max_scroll_pct),
         country_code = CASE WHEN analytics_visits.country_code = '' THEN excluded.country_code ELSE analytics_visits.country_code END,
         utm_source = CASE WHEN analytics_visits.utm_source = '' THEN excluded.utm_source ELSE analytics_visits.utm_source END,
         referrer_host = CASE WHEN analytics_visits.referrer_host = '' THEN excluded.referrer_host ELSE analytics_visits.referrer_host END,
         updated_at = excluded.updated_at`).run(payload.visitId, payload.sessionId, payload.path, payload.locale, deviceClass, countryCode, referrerHost, utmSource, payload.durationMs, payload.maxScrollPct, nowIso, nowIso);
        if (payload.sections && payload.sections.length > 0) {
            const upsertSection = db.prepare(`INSERT INTO analytics_section_reads (
           visit_id, path, section_key, section_label, locale, dwell_ms, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(visit_id, section_key) DO UPDATE SET
           dwell_ms = MAX(analytics_section_reads.dwell_ms, excluded.dwell_ms),
           section_label = excluded.section_label,
           updated_at = excluded.updated_at`);
            for (const sec of payload.sections) {
                upsertSection.run(payload.visitId, payload.path, sec.key, sec.label, payload.locale, sec.dwellMs, nowIso, nowIso);
            }
        }
        if (payload.clicks && payload.clicks.length > 0) {
            const insertClick = db.prepare(`INSERT INTO analytics_clicks (visit_id, path, locale, target_href, label, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`);
            for (const clk of payload.clicks) {
                insertClick.run(payload.visitId, payload.path, payload.locale, clk.href, clk.label, nowIso);
            }
        }
        db.exec('COMMIT');
        return true;
    }
    catch (err) {
        db.exec('ROLLBACK');
        console.error('[analytics] Failed to record engagement beacon:', err);
        return false;
    }
}
function getAnalyticsSummary(daysInput = 30) {
    const days = Math.min(365, Math.max(1, Math.floor(daysInput)));
    const sinceIso = new Date(Date.now() - days * 86_400_000).toISOString();
    const db = (0, database_1.getDb)();
    // 1. Pageviews & Conversions
    const totalsRow = db
        .prepare(`SELECT
         SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS pageviews,
         SUM(CASE WHEN event_type = 'conversion' THEN 1 ELSE 0 END) AS conversions,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE created_at >= ?`)
        .get(sinceIso);
    const pageviews = totalsRow ? (0, database_1.readNumber)(totalsRow, 'pageviews', 0) : 0;
    const conversions = totalsRow ? (0, database_1.readNumber)(totalsRow, 'conversions', 0) : 0;
    const enViews = totalsRow ? (0, database_1.readNumber)(totalsRow, 'en_views', 0) : 0;
    const arViews = totalsRow ? (0, database_1.readNumber)(totalsRow, 'ar_views', 0) : 0;
    const conversionRate = pageviews > 0 ? Number(((conversions / pageviews) * 100).toFixed(2)) : 0;
    const enPct = pageviews > 0 ? Number(((enViews / pageviews) * 100).toFixed(1)) : 0;
    const arPct = pageviews > 0 ? Number(((arViews / pageviews) * 100).toFixed(1)) : 0;
    // 2. Engagement Totals (Foreground Visit Time, Scroll Depth, Unique Sessions, Bounce Rate)
    const visitTotalsRow = db
        .prepare(`SELECT
         COUNT(*) AS tracked_visits,
         COUNT(DISTINCT session_id) AS unique_sessions,
         AVG(CASE WHEN duration_ms > 0 THEN duration_ms ELSE NULL END) AS avg_duration_ms,
         AVG(max_scroll_pct) AS avg_scroll_pct
       FROM analytics_visits
       WHERE created_at >= ?`)
        .get(sinceIso);
    const trackedVisits = visitTotalsRow ? (0, database_1.readNumber)(visitTotalsRow, 'tracked_visits', 0) : 0;
    const uniqueSessions = visitTotalsRow ? (0, database_1.readNumber)(visitTotalsRow, 'unique_sessions', 0) : 0;
    const avgDurationMs = visitTotalsRow ? (0, database_1.readNumber)(visitTotalsRow, 'avg_duration_ms', 0) : 0;
    const avgScrollPctRaw = visitTotalsRow ? (0, database_1.readNumber)(visitTotalsRow, 'avg_scroll_pct', 0) : 0;
    const avgVisitSec = Math.round(avgDurationMs / 1000);
    const avgScrollPct = Math.round(avgScrollPctRaw);
    const pagesPerSession = uniqueSessions > 0 ? Number((trackedVisits / uniqueSessions).toFixed(1)) : 0;
    const bounceRow = db
        .prepare(`SELECT COUNT(*) AS bounced_sessions
       FROM (
         SELECT session_id
         FROM analytics_visits
         WHERE created_at >= ?
         GROUP BY session_id
         HAVING COUNT(*) = 1 AND MAX(duration_ms) < 10000
       )`)
        .get(sinceIso);
    const bouncedSessions = bounceRow ? (0, database_1.readNumber)(bounceRow, 'bounced_sessions', 0) : 0;
    const bounceRatePct = uniqueSessions > 0 ? Number(((bouncedSessions / uniqueSessions) * 100).toFixed(1)) : 0;
    // 3. Top Pages (joined with avg foreground duration & scroll depth per route)
    const routeEngagementRows = db
        .prepare(`SELECT
         path,
         AVG(CASE WHEN duration_ms > 0 THEN duration_ms ELSE NULL END) AS avg_duration_ms,
         AVG(max_scroll_pct) AS avg_scroll_pct
       FROM analytics_visits
       WHERE created_at >= ?
       GROUP BY path`)
        .all(sinceIso);
    const engagementByPath = new Map();
    for (const r of routeEngagementRows) {
        const p = (0, database_1.readString)(r, 'path', '/');
        engagementByPath.set(p, {
            avgSec: Math.round((0, database_1.readNumber)(r, 'avg_duration_ms', 0) / 1000),
            avgScroll: Math.round((0, database_1.readNumber)(r, 'avg_scroll_pct', 0)),
        });
    }
    const topRows = db
        .prepare(`SELECT
         path,
         COUNT(*) AS views,
         SUM(CASE WHEN locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE event_type = 'pageview' AND created_at >= ?
       GROUP BY path
       ORDER BY views DESC, path ASC
       LIMIT 10`)
        .all(sinceIso);
    const topPages = topRows.map((row) => {
        const routePath = (0, database_1.readString)(row, 'path', '/');
        const eng = engagementByPath.get(routePath);
        return {
            path: routePath,
            views: (0, database_1.readNumber)(row, 'views', 0),
            enViews: (0, database_1.readNumber)(row, 'en_views', 0),
            arViews: (0, database_1.readNumber)(row, 'ar_views', 0),
            avgDurationSec: eng?.avgSec ?? 0,
            avgScrollPct: eng?.avgScroll ?? 0,
        };
    });
    // 4. Daily Time Series
    const dailyRows = db
        .prepare(`SELECT
         substr(created_at, 1, 10) AS day,
         SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS pageviews,
         SUM(CASE WHEN event_type = 'conversion' THEN 1 ELSE 0 END) AS conversions,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'en' THEN 1 ELSE 0 END) AS en_views,
         SUM(CASE WHEN event_type = 'pageview' AND locale = 'ar' THEN 1 ELSE 0 END) AS ar_views
       FROM analytics_events
       WHERE created_at >= ?
       GROUP BY day
       ORDER BY day ASC`)
        .all(sinceIso);
    const dailySeries = dailyRows.map((row) => ({
        date: (0, database_1.readString)(row, 'day'),
        pageviews: (0, database_1.readNumber)(row, 'pageviews', 0),
        conversions: (0, database_1.readNumber)(row, 'conversions', 0),
        enViews: (0, database_1.readNumber)(row, 'en_views', 0),
        arViews: (0, database_1.readNumber)(row, 'ar_views', 0),
    }));
    // 5. Most Read Sections
    const sectionRows = db
        .prepare(`SELECT
         section_key,
         MAX(section_label) AS section_label,
         path,
         COUNT(*) AS reads,
         AVG(dwell_ms) AS avg_dwell_ms
       FROM analytics_section_reads
       WHERE created_at >= ?
       GROUP BY path, section_key
       ORDER BY reads DESC, avg_dwell_ms DESC
       LIMIT 10`)
        .all(sinceIso);
    const topSections = sectionRows.map((row) => ({
        sectionKey: (0, database_1.readString)(row, 'section_key'),
        sectionLabel: (0, database_1.readString)(row, 'section_label'),
        path: (0, database_1.readString)(row, 'path', '/'),
        reads: (0, database_1.readNumber)(row, 'reads', 0),
        avgDwellSec: Math.max(1, Math.round((0, database_1.readNumber)(row, 'avg_dwell_ms', 0) / 1000)),
    }));
    // 6. Top Countries (prefers visit-level timezone/header geo; falls back to event-level headers)
    let countryRows = db
        .prepare(`SELECT
         country_code,
         COUNT(*) AS visits
       FROM analytics_visits
       WHERE created_at >= ? AND country_code != ''
       GROUP BY country_code
       ORDER BY visits DESC, country_code ASC
       LIMIT 8`)
        .all(sinceIso);
    if (countryRows.length === 0) {
        countryRows = db
            .prepare(`SELECT
           country_code,
           COUNT(*) AS visits
         FROM analytics_events
         WHERE event_type = 'pageview' AND created_at >= ? AND country_code != ''
         GROUP BY country_code
         ORDER BY visits DESC, country_code ASC
         LIMIT 8`)
            .all(sinceIso);
    }
    const totalCountryVisits = countryRows.reduce((acc, r) => acc + (0, database_1.readNumber)(r, 'visits', 0), 0);
    const topCountries = countryRows.map((row) => {
        const code = (0, database_1.readString)(row, 'country_code').toUpperCase();
        const visits = (0, database_1.readNumber)(row, 'visits', 0);
        return {
            countryCode: code,
            countryName: getCountryName(code),
            visits,
            sharePct: totalCountryVisits > 0 ? Number(((visits / totalCountryVisits) * 100).toFixed(1)) : 0,
        };
    });
    // 7. Device Breakdown (Desktop / Mobile / Tablet)
    const deviceRows = db
        .prepare(`SELECT
         device_class,
         COUNT(*) AS visits
       FROM analytics_events
       WHERE event_type = 'pageview' AND created_at >= ?
       GROUP BY device_class
       ORDER BY visits DESC`)
        .all(sinceIso);
    const totalDeviceVisits = deviceRows.reduce((acc, r) => acc + (0, database_1.readNumber)(r, 'visits', 0), 0);
    const deviceBreakdown = deviceRows.map((row) => {
        const rawDev = (0, database_1.readString)(row, 'device_class', 'desktop');
        const device = rawDev === 'mobile' || rawDev === 'tablet' ? rawDev : 'desktop';
        const visits = (0, database_1.readNumber)(row, 'visits', 0);
        return {
            device,
            visits,
            sharePct: totalDeviceVisits > 0 ? Number(((visits / totalDeviceVisits) * 100).toFixed(1)) : 0,
        };
    });
    // 8. Top Traffic Sources (UTM source or Referrer Host or Direct)
    const refRows = db
        .prepare(`SELECT
         CASE
           WHEN utm_source != '' THEN 'utm:' || utm_source
           WHEN referrer_host != '' THEN referrer_host
           ELSE 'Direct'
         END AS source,
         COUNT(*) AS visits
       FROM analytics_events
       WHERE event_type = 'pageview' AND created_at >= ?
       GROUP BY source
       ORDER BY visits DESC, source ASC
       LIMIT 8`)
        .all(sinceIso);
    const totalRefVisits = refRows.reduce((acc, r) => acc + (0, database_1.readNumber)(r, 'visits', 0), 0);
    const topReferrers = refRows.map((row) => {
        const visits = (0, database_1.readNumber)(row, 'visits', 0);
        return {
            source: (0, database_1.readString)(row, 'source', 'Direct'),
            visits,
            sharePct: totalRefVisits > 0 ? Number(((visits / totalRefVisits) * 100).toFixed(1)) : 0,
        };
    });
    // 9. Top CTA / Link Clicks
    const clickRows = db
        .prepare(`SELECT
         label,
         target_href,
         path,
         COUNT(*) AS clicks
       FROM analytics_clicks
       WHERE created_at >= ?
       GROUP BY path, target_href, label
       ORDER BY clicks DESC, label ASC
       LIMIT 8`)
        .all(sinceIso);
    const topClicks = clickRows.map((row) => ({
        label: (0, database_1.readString)(row, 'label'),
        targetHref: (0, database_1.readString)(row, 'target_href'),
        path: (0, database_1.readString)(row, 'path', '/'),
        clicks: (0, database_1.readNumber)(row, 'clicks', 0),
    }));
    return {
        totals: {
            pageviews,
            conversions,
            conversionRate,
            enViews,
            arViews,
            uniqueSessions,
            avgVisitSec,
            avgScrollPct,
            pagesPerSession,
            bounceRatePct,
        },
        localeSplit: {
            enPct,
            arPct,
        },
        topPages,
        dailySeries,
        topSections,
        topCountries,
        deviceBreakdown,
        topReferrers,
        topClicks,
    };
}
//# sourceMappingURL=analyticsService.js.map