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
function renderMinimalBlogIndexHtml(locale, posts, categories, seo) {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const ui = (0, dataParser_1.getUiDictionary)(locale);
    const itemsHtml = posts
        .map((p) => `<article class="blog-dispatch-card"><h2><a href="${(0, blogService_1.escapeHtml)(p.href)}">${(0, blogService_1.escapeHtml)(p.title)}</a></h2><p>${(0, blogService_1.escapeHtml)(p.excerpt)}</p><small>${(0, blogService_1.escapeHtml)(p.category)} · ${p.readingTimeMin} ${(0, blogService_1.escapeHtml)(ui.blog.minRead)}</small></article>`)
        .join('\n');
    const catsHtml = categories
        .map((c) => `<span>${(0, blogService_1.escapeHtml)(c)}</span>`)
        .join(' | ');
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
function renderMinimalBlogDetailHtml(locale, post, seo) {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const ui = (0, dataParser_1.getUiDictionary)(locale);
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
    router.get('/blog', (req, res) => {
        const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
        const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        const rawPosts = (0, blogService_1.listPublishedPosts)({
            locale,
            category: category || undefined,
            q: q || undefined,
        });
        const posts = rawPosts.map((p) => (0, blogService_1.localizeBlogPost)(p, locale));
        const categories = (0, blogService_1.listCategories)(locale);
        const localizedPath = (0, locale_1.buildLocalizedPath)('/blog', locale);
        const seo = (0, dataParser_1.getSeoMetadata)('/blog', locale);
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
        res.status(200).send(renderMinimalBlogIndexHtml(locale, posts, categories, seo));
    });
    router.get('/blog/:slug', (req, res) => {
        const slug = extractSingleParam(req.params.slug);
        const post = (0, blogService_1.getPublishedPostBySlug)(slug);
        const ui = (0, dataParser_1.getUiDictionary)(locale);
        if (!post) {
            res.status(404).render('pages/404', {
                title: ui.error404.pageTitle,
                currentPath: `/blog/${slug}`,
            });
            return;
        }
        const localizedPost = (0, blogService_1.localizeBlogPost)(post, locale);
        const relatedPosts = (0, blogService_1.listRelatedPosts)(post.slug, post.categoryEn, 3).map((p) => (0, blogService_1.localizeBlogPost)(p, locale));
        const routeKey = `/blog/${post.slug}`;
        const localizedPath = (0, locale_1.buildLocalizedPath)(routeKey, locale);
        const canonicalUrl = `https://insource-eg.com${localizedPath}`;
        const seo = (0, dataParser_1.getSeoMetadata)(routeKey, locale, {
            title: localizedPost.seoTitle,
            description: localizedPost.seoDescription,
            ogType: 'article',
            ogImage: localizedPost.featuredImage,
            ogImageAlt: localizedPost.featuredImageAlt,
            extraJsonLd: [(0, blogService_1.buildBlogPostingJsonLd)(post, locale, canonicalUrl)],
        });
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
        res.status(200).send(renderMinimalBlogDetailHtml(locale, localizedPost, seo));
    });
    return router;
}
//# sourceMappingURL=blog.js.map