import type { NextFunction, Request, Response } from 'express';
import { trackPublicPageview } from '../services/analyticsService';
import { safeJsonForHtmlScript } from '../services/blogService';
import { getAnalyticsConfig } from '../services/settingsService';
import type { AnalyticsConfig, Locale, TextDir } from '../types/cms';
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

export function localeAndLocalsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.path.startsWith('/api/')) {
    next();
    return;
  }

  const locale: Locale = detectLocaleFromPath(req.path);
  const dir: TextDir = locale === 'ar' ? 'rtl' : 'ltr';
  const isRtl = locale === 'ar';
  const currentPath = stripLocalePrefix(req.path);
  const localizedPath = buildLocalizedPath(currentPath, locale);
  const localePrefix = locale === 'ar' ? '/ar' : '';
  const targetSwitchLocale: Locale = locale === 'ar' ? 'en' : 'ar';
  const switchLocaleUrl = `/lang/${targetSwitchLocale}?redirect=${encodeURIComponent(currentPath)}`;

  const seo = getSeoMetadata(currentPath, locale);
  const ui = getUiDictionary(locale);
  const navLinks = getNavigationLinks(locale);
  const footerLinks = getFooterLinks(locale);
  const footerData = getFooterData(locale);
  const analyticsConfig: AnalyticsConfig = req.path.startsWith('/admin')
    ? { umamiWebsiteId: '', umamiScriptUrl: '', ga4MeasurementId: '' }
    : getAnalyticsConfig();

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
  res.locals.footerLinks = footerLinks;
  res.locals.footerData = footerData;
  res.locals.analyticsConfig = analyticsConfig;
  res.locals.safeJson = safeJsonForHtmlScript;
  res.locals.trackPageview = false;

  res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
  next();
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
