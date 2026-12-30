import express, { Router } from 'express';
import type { Express, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_BASE_PATH } from '../middleware/auth';
import { buildLocalizedPath, sanitizeRelativeRedirect } from '../middleware/locale';
import {
  classifyDevice,
  extractReferrerHost,
  trackPublicPageview,
} from '../services/analyticsService';
import { listPublishedPosts } from '../services/blogService';
import { createLead } from '../services/leadService';
import { createContactFormToken } from '../services/spamService';
import { AppError } from '../types/cms';
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import { ABOUT_PAGE, SUCCESS_PARTNERS } from '../content/about';
import { getAllServiceSlugs } from '../content/services';
import {
  getContactPageData,
  getDetailPageData,
  getHomePageData,
  getPricingData,
  getServicesHubData,
  getUiDictionary,
} from '../utils/dataParser';

function extractSingleParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function sitemapHandler(_req: Request, res: Response): Promise<void> {
  const baseUrl = 'https://insource-eg.com';
  const staticPaths = [
    '/',
    '/services',
    ...getAllServiceSlugs().map((slug) => `/services/${slug}`),
    '/pricing',
    '/about',
    '/blog',
    '/contact',
  ];
  const publishedPosts = await listPublishedPosts();

  const urls: Array<{ enPath: string; arPath: string; lastmod?: string | undefined }> = [];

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

export function robotsHandler(_req: Request, res: Response): void {
  const txt = `User-Agent: *
Allow: /
Disallow: ${ADMIN_BASE_PATH}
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

export function langSwitchHandler(req: Request, res: Response): void {
  const rawLocale = extractSingleParam(req.params.locale).toLowerCase();
  if (rawLocale !== 'en' && rawLocale !== 'ar') {
    res.status(400).json({ ok: false, error: 'Unsupported locale. Use en or ar.' });
    return;
  }

  const targetLocale: Locale = rawLocale;
  res.cookie('insource_lang', targetLocale, {
    maxAge: 365 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
    path: '/',
  });

  const safeRaw = sanitizeRelativeRedirect(req.query.redirect);
  let targetUrl = buildLocalizedPath('/', targetLocale);

  try {
    const parsed = new URL(safeRaw, 'https://insource-eg.com');
    const strippedPath = parsed.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
    if (
      strippedPath === ADMIN_BASE_PATH ||
      strippedPath.startsWith(`${ADMIN_BASE_PATH}/`) ||
      strippedPath.startsWith('/admin') ||
      strippedPath.startsWith('/api')
    ) {
      targetUrl = buildLocalizedPath('/', targetLocale);
    } else {
      targetUrl = `${buildLocalizedPath(strippedPath, targetLocale)}${parsed.search}${parsed.hash}`;
    }
  } catch {
    targetUrl = buildLocalizedPath('/', targetLocale);
  }

  res.redirect(302, targetUrl);
}

export function registerOgBannerRoutes(app: Express, ogDir: string): void {
  function serveOgBanner(res: Response, filename: string): void {
    const filePath = path.join(ogDir, filename);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
      return;
    }
    const fallback = path.join(ogDir, 'home-og.png');
    res.sendFile(fallback);
  }

  app.get('/opengraph-image', (_req: Request, res: Response): void => {
    serveOgBanner(res, 'home-og.png');
  });

  app.get('/twitter-image', (_req: Request, res: Response): void => {
    serveOgBanner(res, 'home-twitter.png');
  });

  const topLevelSections = ['about', 'services', 'pricing', 'contact', 'blog'] as const;
  for (const section of topLevelSections) {
    app.get(`/${section}/opengraph-image`, (_req: Request, res: Response): void => {
      serveOgBanner(res, `${section}-og.png`);
    });
    app.get(`/${section}/twitter-image`, (_req: Request, res: Response): void => {
      serveOgBanner(res, `${section}-twitter.png`);
    });
  }

  app.get('/services/:slug/opengraph-image', (req: Request, res: Response): void => {
    const slug = extractSingleParam(req.params.slug);
    serveOgBanner(res, `services-${slug || 'digital-cx'}-og.png`);
  });

  app.get('/services/:slug/twitter-image', (req: Request, res: Response): void => {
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

function resolveLeadSourcePage(raw: string, locale: Locale): string {
  const trimmed = raw.trim();
  if (ALLOWED_LEAD_SOURCE_PAGES.has(trimmed)) {
    return trimmed;
  }
  return buildLocalizedPath('/contact', locale);
}

export function createPublicRouter(locale: Locale): Router {
  const router = express.Router();

  router.get('/', async (req: Request, res: Response): Promise<void> => {
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const data = await getHomePageData(locale, preloadedUi);
    trackPublicPageview(req, locale, buildLocalizedPath('/', locale));
    res.render('pages/home', {
      title: data.title,
      currentPath: '/',
      data,
    });
  });

  router.get('/services', async (req: Request, res: Response): Promise<void> => {
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const data = await getServicesHubData(locale, preloadedUi);
    trackPublicPageview(req, locale, buildLocalizedPath('/services', locale));
    res.render('pages/services-hub', {
      title: data.title,
      currentPath: '/services',
      data,
    });
  });

  router.get('/services/:slug', async (req: Request, res: Response): Promise<void> => {
    const slug = extractSingleParam(req.params.slug);
    const routeKey = `/services/${slug}`;
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const ui = preloadedUi ?? (await getUiDictionary(locale));
    const data = await getDetailPageData(routeKey, locale, ui);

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

    trackPublicPageview(req, locale, buildLocalizedPath(routeKey, locale));
    res.render('pages/detail', {
      title: data.title,
      currentPath: routeKey,
      data,
    });
  });

  router.get('/about', (req: Request, res: Response): void => {
    const about = ABOUT_PAGE[locale];
    trackPublicPageview(req, locale, buildLocalizedPath('/about', locale));
    res.render('pages/about', {
      title: about.pageTitle,
      currentPath: '/about',
      about,
      partners: SUCCESS_PARTNERS,
    });
  });

  router.get('/pricing', async (req: Request, res: Response): Promise<void> => {
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const data = await getPricingData(locale, preloadedUi);
    trackPublicPageview(req, locale, buildLocalizedPath('/pricing', locale));
    res.render('pages/pricing', {
      title: data.title,
      currentPath: '/pricing',
      data,
      contactFormToken: createContactFormToken(),
    });
  });

  router.get('/contact', async (req: Request, res: Response): Promise<void> => {
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const data = await getContactPageData(locale, preloadedUi);
    const rawService = typeof req.query.service === 'string' ? req.query.service.trim() : '';
    const selectedServiceSlug = /^[a-z0-9-]+$/i.test(rawService) ? rawService.toLowerCase() : '';
    trackPublicPageview(req, locale, buildLocalizedPath('/contact', locale));
    res.render('pages/contact', {
      title: data.title,
      currentPath: '/contact',
      data,
      selectedServiceSlug,
      contactFormToken: createContactFormToken(),
      submitted: false,
      submissionData: null,
      errorMessage: null,
    });
  });

  router.post('/contact', async (req: Request, res: Response): Promise<void> => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const effectiveLocale: Locale =
      locale === 'ar' ? 'ar' : body.locale === 'ar' ? 'ar' : 'en';
    const ui = await getUiDictionary(effectiveLocale);
    const data = await getContactPageData(effectiveLocale, ui);
    const wantsJson = Boolean(
      (req.headers.accept && req.headers.accept.includes('application/json')) ||
        req.is('application/json')
    );

    const readStr = (key: string): string =>
      typeof body[key] === 'string' ? (body[key] as string) : '';

    const sourcePage = resolveLeadSourcePage(readStr('sourcePage'), effectiveLocale);
    const rawInquiryType = readStr('inquiryType').trim();
    const rawMonthlyVolume = readStr('monthlyVolume').trim();
    const normalizedContext =
      rawInquiryType ||
      rawMonthlyVolume ||
      (sourcePage.endsWith('/pricing')
        ? effectiveLocale === 'ar'
          ? 'طلب تسعير مخصص'
          : 'Custom Pricing Inquiry'
        : effectiveLocale === 'ar'
          ? 'استفسار تواصل عام'
          : 'General Contact Inquiry');

    try {
      const lead = await createLead(
        {
          fullName: readStr('fullName'),
          email: readStr('email'),
          company: readStr('company'),
          phone: readStr('phone'),
          focusArea: readStr('focusArea'),
          monthlyVolume: normalizedContext,
          message: readStr('message'),
          locale: effectiveLocale,
          sourcePage,
        },
        {
          referrerHost: extractReferrerHost(req.get('referer')),
          deviceClass: classifyDevice(req.get('user-agent')),
          req,
          rawClientFp: body._clientFp,
        },
        {
          honeypotValue: readStr('websiteUrl'),
          formToken: readStr('_formToken'),
          clientIp: req.get('cf-connecting-ip') || req.ip || req.socket.remoteAddress || '',
          userAgent: req.get('user-agent') || '',
        }
      );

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
          message:
            effectiveLocale === 'ar'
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
        contactFormToken: createContactFormToken(),
        submitted: true,
        submissionData: submission,
        errorMessage: null,
      });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : ui.contact.validationErrorText;
      const status = err instanceof AppError ? err.statusCode : 400;

      if (wantsJson) {
        res.status(status).json({
          ok: false,
          error: message,
          code: err instanceof AppError ? err.code : 'VALIDATION_ERROR',
        });
        return;
      }

      res.status(status).render('pages/contact', {
        title: data.title,
        currentPath: '/contact',
        data,
        contactFormToken: createContactFormToken(),
        submitted: false,
        submissionData: null,
        errorMessage: message,
      });
    }
  });

  return router;
}
