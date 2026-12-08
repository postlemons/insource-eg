import express, { Router } from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { buildLocalizedPath } from '../middleware/locale';
import { trackPublicPageview } from '../services/analyticsService';
import {
  buildBlogPostingJsonLd,
  escapeHtml,
  getPublishedPostBySlug,
  listCategories,
  listPublishedPosts,
  listRelatedPosts,
  localizeBlogPost,
  safeJsonForHtmlScript,
} from '../services/blogService';
import type { Locale, LocalizedBlogPostView } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import { getSeoMetadata, getUiDictionary } from '../utils/dataParser';
import type { SeoPageMetadata } from '../utils/dataParser';

function extractSingleParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

function viewExists(relativeTemplate: string): boolean {
  const viewsRoot = path.resolve(process.cwd(), 'views');
  return fs.existsSync(path.join(viewsRoot, relativeTemplate));
}

function renderMinimalBlogIndexHtml(
  locale: Locale,
  posts: LocalizedBlogPostView[],
  categories: string[],
  seo: SeoPageMetadata,
  ui: UiDictionary
): string {
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const itemsHtml = posts
    .map(
      (p) =>
        `<article class="blog-dispatch-card"><h2><a href="${escapeHtml(p.href)}">${escapeHtml(
          p.title
        )}</a></h2><p>${escapeHtml(p.excerpt)}</p><small>${escapeHtml(p.category)} · ${
          p.readingTimeMin
        } ${escapeHtml(ui.blog.minRead)}</small></article>`
    )
    .join('\n');

  const catsHtml = categories.map((c) => `<span>${escapeHtml(c)}</span>`).join(' | ');

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(seo.title)}</title>
  <meta name="description" content="${escapeHtml(seo.description)}">
  <link rel="canonical" href="${escapeHtml(seo.canonical)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(seo.enCanonical)}">
  <link rel="alternate" hreflang="ar" href="${escapeHtml(seo.arCanonical)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(seo.enCanonical)}">
  ${seo.jsonLd.map((s) => `<script type="application/ld+json">${safeJsonForHtmlScript(s)}</script>`).join('\n  ')}
</head>
<body>
  <main id="main-content">
    <h1>${escapeHtml(ui.blog.headline)}</h1>
    <p>${escapeHtml(ui.blog.description)}</p>
    <div id="blog-category-filter">${catsHtml}</div>
    <section>${itemsHtml}</section>
  </main>
</body>
</html>`;
}

function renderMinimalBlogDetailHtml(
  locale: Locale,
  post: LocalizedBlogPostView,
  seo: SeoPageMetadata,
  ui: UiDictionary
): string {
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const backHref = buildLocalizedPath('/blog', locale);

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(seo.title)}</title>
  <meta name="description" content="${escapeHtml(seo.description)}">
  <link rel="canonical" href="${escapeHtml(seo.canonical)}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(seo.enCanonical)}">
  <link rel="alternate" hreflang="ar" href="${escapeHtml(seo.arCanonical)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(seo.enCanonical)}">
  ${seo.jsonLd.map((s) => `<script type="application/ld+json">${safeJsonForHtmlScript(s)}</script>`).join('\n  ')}
</head>
<body>
  <div id="blog-reading-progress"></div>
  <main id="main-content">
    <a href="${escapeHtml(backHref)}">${escapeHtml(ui.blog.backToBlog)}</a>
    <article>
      <h1>${escapeHtml(post.title)}</h1>
      <p>${escapeHtml(post.excerpt)}</p>
      <img src="${escapeHtml(post.featuredImage)}" alt="${escapeHtml(post.featuredImageAlt)}">
      ${post.bodyHtml}
    </article>
  </main>
</body>
</html>`;
}

export function createBlogRouter(locale: Locale): Router {
  const router = express.Router();

  router.get('/blog', async (req: Request, res: Response): Promise<void> => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const preloadedUi = res.locals.ui as UiDictionary | undefined;

    const [rawPosts, categories, ui, seo] = await Promise.all([
      listPublishedPosts({
        locale,
        category: category || undefined,
        q: q || undefined,
      }),
      listCategories(locale),
      preloadedUi ? Promise.resolve(preloadedUi) : getUiDictionary(locale),
      getSeoMetadata('/blog', locale, undefined, preloadedUi),
    ]);

    const posts = rawPosts.map((p) => localizeBlogPost(p, locale));
    const localizedPath = buildLocalizedPath('/blog', locale);

    res.locals.seo = seo;
    res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
    trackPublicPageview(req, locale, localizedPath);

    if (
      req.headers.accept?.includes('application/json') &&
      !req.headers.accept?.includes('text/html')
    ) {
      res.status(200).json({ ok: true, locale, posts, categories });
      return;
    }

    if (viewExists('pages/blog.ejs')) {
      res.render('pages/blog', {
        title: seo.title,
        currentPath: '/blog',
        posts,
        categories,
        activeCategory: category,
        searchQuery: q,
        data: { posts, categories, activeCategory: category, searchQuery: q },
      });
      return;
    }

    res.status(200).send(renderMinimalBlogIndexHtml(locale, posts, categories, seo, ui));
  });

  router.get('/blog/:slug', async (req: Request, res: Response): Promise<void> => {
    const slug = extractSingleParam(req.params.slug);
    const preloadedUi = res.locals.ui as UiDictionary | undefined;
    const [post, ui] = await Promise.all([
      getPublishedPostBySlug(slug),
      preloadedUi ? Promise.resolve(preloadedUi) : getUiDictionary(locale),
    ]);

    if (!post) {
      res.removeHeader('Link');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.status(404).render('pages/404', {
        title: ui.error404.pageTitle,
        currentPath: `/blog/${slug}`,
        requestedPath: req.originalUrl.split('?')[0] || req.path,
        isErrorPage: true,
        seo: {
          ...res.locals.seo,
          title: ui.error404.pageTitle,
          description: ui.error404.description,
          ogTitle: ui.error404.pageTitle,
          ogDescription: ui.error404.description,
          robots: 'noindex, nofollow',
          jsonLd: [],
        },
      });
      return;
    }

    const localizedPost = localizeBlogPost(post, locale);
    const relatedRaw = await listRelatedPosts(post.slug, post.categoryEn, 3);
    const relatedPosts = relatedRaw.map((p) => localizeBlogPost(p, locale));
    const routeKey = `/blog/${post.slug}`;
    const localizedPath = buildLocalizedPath(routeKey, locale);
    const canonicalUrl = `https://insource-eg.com${localizedPath}`;
    const blogBreadcrumbJsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: locale === 'ar' ? 'الرئيسية' : 'Home',
          item: locale === 'ar' ? 'https://insource-eg.com/ar' : 'https://insource-eg.com/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: locale === 'ar' ? 'المدونة' : 'Blog',
          item: locale === 'ar' ? 'https://insource-eg.com/ar/blog' : 'https://insource-eg.com/blog',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: localizedPost.title,
          item: canonicalUrl,
        },
      ],
    };
    const seo = await getSeoMetadata(
      routeKey,
      locale,
      {
        title: localizedPost.seoTitle,
        description: localizedPost.seoDescription,
        ogType: 'article',
        ogImage: localizedPost.featuredImage,
        ogImageAlt: localizedPost.featuredImageAlt,
        extraJsonLd: [buildBlogPostingJsonLd(post, locale, canonicalUrl), blogBreadcrumbJsonLd],
      },
      ui
    );

    res.locals.seo = seo;
    res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
    trackPublicPageview(req, locale, localizedPath);

    if (
      req.headers.accept?.includes('application/json') &&
      !req.headers.accept?.includes('text/html')
    ) {
      res.status(200).json({ ok: true, locale, post: localizedPost, relatedPosts });
      return;
    }

    if (viewExists('pages/blog-detail.ejs')) {
      res.render('pages/blog-detail', {
        title: localizedPost.seoTitle,
        currentPath: routeKey,
        post: localizedPost,
        relatedPosts,
        data: { post: localizedPost, relatedPosts },
      });
      return;
    }

    res.status(200).send(renderMinimalBlogDetailHtml(locale, localizedPost, seo, ui));
  });

  return router;
}
