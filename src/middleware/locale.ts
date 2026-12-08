import type { NextFunction, Request, Response } from 'express';
import { AR_UI } from '../data/i18n-ar';
import { EN_UI } from '../data/i18n-en';
import { ADMIN_BASE_PATH } from './auth';
import { trackPublicPageview } from '../services/analyticsService';
import {
  listPublishedPosts,
  localizeBlogPost,
  safeJsonForHtmlScript,
} from '../services/blogService';
import { getAnalyticsConfig } from '../services/settingsService';
import type { AnalyticsConfig, Locale, LocalizedBlogPostView, TextDir } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import {
  getFooterData,
  getFooterLinks,
  getNavigationLinks,
  getSeoMetadata,
  getUiDictionary,
} from '../utils/dataParser';

export function detectLocaleFromPath(pathname: string): Locale {
  return pathname === '/ar' || pathname.startsWith('/ar/') ? 'ar' : 'en';
}

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(/^\/ar(?=\/|$)/, '');
  if (!stripped || stripped === '/') {
    return '/';
  }
  return stripped.length > 1 ? stripped.replace(/\/+$/, '') : stripped;
}

export function buildLocalizedPath(unprefixedPath: string, locale: Locale): string {
  const clean = unprefixedPath.startsWith('/') ? unprefixedPath : `/${unprefixedPath}`;
  if (locale === 'ar') {
    return clean === '/' ? '/ar' : `/ar${clean}`;
  }
  return clean;
}

export function sanitizeRelativeRedirect(raw: unknown): string {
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
  } catch {
    return '/';
  }
}

const CRAWLER_UA_RE =
  /Googlebot|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|Applebot|AhrefsBot|SemrushBot|PetalBot/i;

const STATIC_EXT_RE = /\.[a-z0-9]{2,6}$/i;

export function detectPreferredLocaleFromHeader(
  acceptLanguage: string | string[] | undefined
): Locale | null {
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

function isAdminPath(pathname: string): boolean {
  return (
    pathname === ADMIN_BASE_PATH ||
    pathname.startsWith(`${ADMIN_BASE_PATH}/`) ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/')
  );
}

function shouldAutoRedirectToArabic(req: Request): boolean {
  if (req.method !== 'GET') {
    return false;
  }
  if (req.path === '/ar' || req.path.startsWith('/ar/')) {
    return false;
  }
  if (
    req.path.startsWith('/api/') ||
    isAdminPath(req.path) ||
    req.path.startsWith('/lang/') ||
    req.path === '/health' ||
    req.path === '/sitemap.xml' ||
    req.path === '/robots.txt' ||
    req.path.endsWith('/opengraph-image') ||
    req.path.endsWith('/twitter-image') ||
    STATIC_EXT_RE.test(req.path)
  ) {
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

export async function localeAndLocalsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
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
    const locale: Locale = detectLocaleFromPath(req.path);
    const dir: TextDir = locale === 'ar' ? 'rtl' : 'ltr';
    const isRtl = locale === 'ar';
    const currentPath = stripLocalePrefix(req.path);
    const localizedPath = buildLocalizedPath(currentPath, locale);
    const localePrefix = locale === 'ar' ? '/ar' : '';
    const targetSwitchLocale: Locale = locale === 'ar' ? 'en' : 'ar';
    const switchLocaleUrl = `/lang/${targetSwitchLocale}?redirect=${encodeURIComponent(currentPath)}`;
    const adminRoute = isAdminPath(req.path);

    let ui: UiDictionary;
    try {
      ui = await getUiDictionary(locale);
    } catch {
      ui = locale === 'ar' ? AR_UI : EN_UI;
    }

    const [seo, navLinks, footerLinks, footerData, analyticsConfig, navLatestPosts] =
      await Promise.all([
        getSeoMetadata(currentPath, locale, undefined, ui),
        getNavigationLinks(locale, ui),
        getFooterLinks(locale, ui),
        getFooterData(locale, ui),
        !adminRoute
          ? getAnalyticsConfig().catch<AnalyticsConfig>(() => ({
              umamiWebsiteId: '',
              umamiScriptUrl: '',
              ga4MeasurementId: '',
            }))
          : Promise.resolve<AnalyticsConfig>({
              umamiWebsiteId: '',
              umamiScriptUrl: '',
              ga4MeasurementId: '',
            }),
        !adminRoute && req.method === 'GET'
          ? listPublishedPosts({ locale, limit: 3 })
              .then((posts) => posts.map((post) => localizeBlogPost(post, locale)))
              .catch<LocalizedBlogPostView[]>(() => [])
          : Promise.resolve<LocalizedBlogPostView[]>([]),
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
    res.locals.safeJson = safeJsonForHtmlScript;
    res.locals.trackPageview = false;

    res.setHeader('Vary', 'Accept-Language, Cookie');
    res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
    next();
  } catch (err) {
    next(err);
  }
}

export function analyticsPageviewMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  res.on('finish', () => {
    if (res.locals.trackPageview !== true) {
      return;
    }
    if (res.statusCode !== 200 && res.statusCode !== 304) {
      return;
    }
    const locale: Locale = res.locals.locale === 'ar' ? 'ar' : 'en';
    const trackedPath =
      typeof res.locals.localizedPath === 'string' ? res.locals.localizedPath : req.path;
    trackPublicPageview(req, locale, trackedPath);
  });
  next();
}
