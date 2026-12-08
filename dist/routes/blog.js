"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBlogRouter = createBlogRouter;
const express_1 = __importDefault(require("express"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const locale_1 = require("../middleware/locale");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const dataParser_1 = require("../utils/dataParser");
function extractSingleParam(param) {
    if (Array.isArray(param)) {
        return param[0] ?? '';
    }
    return param ?? '';
}
function viewExists(relativeTemplate) {
    const viewsRoot = node_path_1.default.resolve(process.cwd(), 'views');
    return node_fs_1.default.existsSync(node_path_1.default.join(viewsRoot, relativeTemplate));
}
function renderMinimalBlogIndexHtml(locale, posts, categories, seo, ui) {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const itemsHtml = posts
        .map((p) => `<article class="blog-dispatch-card"><h2><a href="${(0, blogService_1.escapeHtml)(p.href)}">${(0, blogService_1.escapeHtml)(p.title)}</a></h2><p>${(0, blogService_1.escapeHtml)(p.excerpt)}</p><small>${(0, blogService_1.escapeHtml)(p.category)} · ${p.readingTimeMin} ${(0, blogService_1.escapeHtml)(ui.blog.minRead)}</small></article>`)
        .join('\n');
    const catsHtml = categories.map((c) => `<span>${(0, blogService_1.escapeHtml)(c)}</span>`).join(' | ');
    return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <title>${(0, blogService_1.escapeHtml)(seo.title)}</title>
  <meta name="description" content="${(0, blogService_1.escapeHtml)(seo.description)}">
  <link rel="canonical" href="${(0, blogService_1.escapeHtml)(seo.canonical)}">
  <link rel="alternate" hreflang="en" href="${(0, blogService_1.escapeHtml)(seo.enCanonical)}">
  <link rel="alternate" hreflang="ar" href="${(0, blogService_1.escapeHtml)(seo.arCanonical)}">
  <link rel="alternate" hreflang="x-default" href="${(0, blogService_1.escapeHtml)(seo.enCanonical)}">
  ${seo.jsonLd.map((s) => `<script type="application/ld+json">${(0, blogService_1.safeJsonForHtmlScript)(s)}</script>`).join('\n  ')}
</head>
<body>
  <main id="main-content">
    <h1>${(0, blogService_1.escapeHtml)(ui.blog.headline)}</h1>
    <p>${(0, blogService_1.escapeHtml)(ui.blog.description)}</p>
    <div id="blog-category-filter">${catsHtml}</div>
    <section>${itemsHtml}</section>
  </main>
</body>
</html>`;
}
function renderMinimalBlogDetailHtml(locale, post, seo, ui) {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const backHref = (0, locale_1.buildLocalizedPath)('/blog', locale);
    return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <title>${(0, blogService_1.escapeHtml)(seo.title)}</title>
  <meta name="description" content="${(0, blogService_1.escapeHtml)(seo.description)}">
  <link rel="canonical" href="${(0, blogService_1.escapeHtml)(seo.canonical)}">
  <link rel="alternate" hreflang="en" href="${(0, blogService_1.escapeHtml)(seo.enCanonical)}">
  <link rel="alternate" hreflang="ar" href="${(0, blogService_1.escapeHtml)(seo.arCanonical)}">
  <link rel="alternate" hreflang="x-default" href="${(0, blogService_1.escapeHtml)(seo.enCanonical)}">
  ${seo.jsonLd.map((s) => `<script type="application/ld+json">${(0, blogService_1.safeJsonForHtmlScript)(s)}</script>`).join('\n  ')}
</head>
<body>
  <div id="blog-reading-progress"></div>
  <main id="main-content">
    <a href="${(0, blogService_1.escapeHtml)(backHref)}">${(0, blogService_1.escapeHtml)(ui.blog.backToBlog)}</a>
    <article>
      <h1>${(0, blogService_1.escapeHtml)(post.title)}</h1>
      <p>${(0, blogService_1.escapeHtml)(post.excerpt)}</p>
      <img src="${(0, blogService_1.escapeHtml)(post.featuredImage)}" alt="${(0, blogService_1.escapeHtml)(post.featuredImageAlt)}">
      ${post.bodyHtml}
    </article>
  </main>
</body>
</html>`;
}
function createBlogRouter(locale) {
    const router = express_1.default.Router();
    router.get('/blog', async (req, res) => {
        const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
        const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        const preloadedUi = res.locals.ui;
        const [rawPosts, categories, ui, seo] = await Promise.all([
            (0, blogService_1.listPublishedPosts)({
                locale,
                category: category || undefined,
                q: q || undefined,
            }),
            (0, blogService_1.listCategories)(locale),
            preloadedUi ? Promise.resolve(preloadedUi) : (0, dataParser_1.getUiDictionary)(locale),
            (0, dataParser_1.getSeoMetadata)('/blog', locale, undefined, preloadedUi),
        ]);
        const posts = rawPosts.map((p) => (0, blogService_1.localizeBlogPost)(p, locale));
        const localizedPath = (0, locale_1.buildLocalizedPath)('/blog', locale);
        res.locals.seo = seo;
        res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
        (0, analyticsService_1.trackPublicPageview)(req, locale, localizedPath);
        if (req.headers.accept?.includes('application/json') &&
            !req.headers.accept?.includes('text/html')) {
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
    router.get('/blog/:slug', async (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        const preloadedUi = res.locals.ui;
        const [post, ui] = await Promise.all([
            (0, blogService_1.getPublishedPostBySlug)(slug),
            preloadedUi ? Promise.resolve(preloadedUi) : (0, dataParser_1.getUiDictionary)(locale),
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
        const localizedPost = (0, blogService_1.localizeBlogPost)(post, locale);
        const relatedRaw = await (0, blogService_1.listRelatedPosts)(post.slug, post.categoryEn, 3);
        const relatedPosts = relatedRaw.map((p) => (0, blogService_1.localizeBlogPost)(p, locale));
        const routeKey = `/blog/${post.slug}`;
        const localizedPath = (0, locale_1.buildLocalizedPath)(routeKey, locale);
        const canonicalUrl = `https://insource-eg.com${localizedPath}`;
        const blogBreadcrumbJsonLd = {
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
        const seo = await (0, dataParser_1.getSeoMetadata)(routeKey, locale, {
            title: localizedPost.seoTitle,
            description: localizedPost.seoDescription,
            ogType: 'article',
            ogImage: localizedPost.featuredImage,
            ogImageAlt: localizedPost.featuredImageAlt,
            extraJsonLd: [(0, blogService_1.buildBlogPostingJsonLd)(post, locale, canonicalUrl), blogBreadcrumbJsonLd],
        }, ui);
        res.locals.seo = seo;
        res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
        (0, analyticsService_1.trackPublicPageview)(req, locale, localizedPath);
        if (req.headers.accept?.includes('application/json') &&
            !req.headers.accept?.includes('text/html')) {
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
//# sourceMappingURL=blog.js.map