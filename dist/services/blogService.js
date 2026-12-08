"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.escapeHtml = escapeHtml;
exports.safeJsonForHtmlScript = safeJsonForHtmlScript;
exports.renderSafeMarkdown = renderSafeMarkdown;
exports.normalizeSlug = normalizeSlug;
exports.isValidSlug = isValidSlug;
exports.calculateReadingTime = calculateReadingTime;
exports.localizeBlogPost = localizeBlogPost;
exports.listPublishedPosts = listPublishedPosts;
exports.listCategories = listCategories;
exports.getPublishedPostBySlug = getPublishedPostBySlug;
exports.listRelatedPosts = listRelatedPosts;
exports.listAllPosts = listAllPosts;
exports.getPostById = getPostById;
exports.createPost = createPost;
exports.updatePost = updatePost;
exports.deletePost = deletePost;
exports.buildBlogPostingJsonLd = buildBlogPostingJsonLd;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const cms_1 = require("../types/cms");
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function escapeHtml(raw) {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function safeJsonForHtmlScript(value) {
    const serialized = JSON.stringify(value) ?? 'null';
    return serialized
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}
function isSafeMarkdownHref(href) {
    const trimmed = href.trim();
    if (trimmed.startsWith('https://')) {
        return true;
    }
    if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
        return true;
    }
    return false;
}
function applyInlineEmphasis(escaped) {
    return escaped
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}
function formatInlineMarkdown(escapedLine) {
    // 1. Protect inline code spans first
    const codeTokens = [];
    let text = escapedLine.replace(/`([^`]+)`/g, (_match, code) => {
        const idx = codeTokens.length;
        codeTokens.push(`<code class="px-1.5 py-0.5 rounded bg-base-200 font-mono text-[0.9em]">${code}</code>`);
        return `\u0000CODE${idx}\u0000`;
    });
    // 2. Markdown links [label](url) — format label emphasis, then tokenize <a> so href is never touched by */**
    const linkTokens = [];
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, rawUrl) => {
        const unescapedUrl = rawUrl.replace(/&amp;/g, '&');
        if (!isSafeMarkdownHref(unescapedUrl)) {
            return label;
        }
        const safeHref = escapeHtml(unescapedUrl);
        const isExternal = unescapedUrl.startsWith('https://');
        const relAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        const formattedLabel = applyInlineEmphasis(label);
        const idx = linkTokens.length;
        linkTokens.push(`<a href="${safeHref}" class="text-secondary underline decoration-[#95eb4b]/70 underline-offset-4 hover:opacity-80 font-semibold"${relAttrs}>${formattedLabel}</a>`);
        return `\u0000LINK${idx}\u0000`;
    });
    // 3. Strong & emphasis on remaining text (safe from <a> attributes and <code>)
    text = applyInlineEmphasis(text);
    // 4. Restore link tokens BEFORE code tokens (link labels may contain CODE tokens)
    text = text.replace(/\u0000LINK(\d+)\u0000/g, (_m, idxStr) => {
        const idx = Number(idxStr);
        return linkTokens[idx] ?? '';
    });
    // 5. Restore code tokens
    text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idxStr) => {
        const idx = Number(idxStr);
        return codeTokens[idx] ?? '';
    });
    return text;
}
function renderSafeMarkdown(md, dir = 'ltr') {
    const normalized = (md || '').replace(/\0/g, '').replace(/\r\n?/g, '\n');
    const escaped = escapeHtml(normalized);
    const lines = escaped.split('\n');
    const blocks = [];
    let paragraphLines = [];
    let listItems = [];
    let quoteLines = [];
    let headingSeq = 0;
    const flushParagraph = () => {
        if (paragraphLines.length > 0) {
            const joined = paragraphLines.map((l) => formatInlineMarkdown(l)).join(' ');
            blocks.push(`<p class="leading-relaxed my-4 text-base-content/85">${joined}</p>`);
            paragraphLines = [];
        }
    };
    const flushList = () => {
        if (listItems.length > 0) {
            const itemsHtml = listItems
                .map((item) => `<li class="leading-relaxed">${formatInlineMarkdown(item)}</li>`)
                .join('');
            blocks.push(`<ul class="list-disc ps-6 space-y-2 my-5 text-base-content/85">${itemsHtml}</ul>`);
            listItems = [];
        }
    };
    const flushQuote = () => {
        if (quoteLines.length > 0) {
            const joined = quoteLines.map((l) => formatInlineMarkdown(l)).join('<br>');
            blocks.push(`<blockquote>${joined}</blockquote>`);
            quoteLines = [];
        }
    };
    for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        if (trimmed.length === 0) {
            flushParagraph();
            flushList();
            flushQuote();
            continue;
        }
        if (trimmed.startsWith('### ')) {
            flushParagraph();
            flushList();
            flushQuote();
            const content = formatInlineMarkdown(trimmed.slice(4).trim());
            blocks.push(`<h3 class="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] mt-9 mb-3 text-base-content">${content}</h3>`);
            continue;
        }
        if (trimmed.startsWith('## ')) {
            flushParagraph();
            flushList();
            flushQuote();
            headingSeq += 1;
            const content = formatInlineMarkdown(trimmed.slice(3).trim());
            blocks.push(`<h2 id="section-${headingSeq}" class="font-display text-2xl sm:text-[1.85rem] font-medium tracking-[-0.025em] mt-12 mb-4 text-base-content">${content}</h2>`);
            continue;
        }
        if (trimmed.startsWith('# ')) {
            flushParagraph();
            flushList();
            flushQuote();
            const content = formatInlineMarkdown(trimmed.slice(2).trim());
            blocks.push(`<h2 class="font-display text-2xl sm:text-[1.85rem] font-medium tracking-[-0.025em] mt-12 mb-4 text-base-content">${content}</h2>`);
            continue;
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            flushParagraph();
            flushQuote();
            listItems.push(trimmed.slice(2).trim());
            continue;
        }
        if (trimmed.startsWith('&gt; ')) {
            flushParagraph();
            flushList();
            quoteLines.push(trimmed.slice(5).trim());
            continue;
        }
        flushList();
        flushQuote();
        paragraphLines.push(trimmed);
    }
    flushParagraph();
    flushList();
    flushQuote();
    return `<div dir="${dir}" class="insource-prose">${blocks.join('\n')}</div>`;
}
function normalizeSlug(raw) {
    return raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/-{2,}/g, '-')
        .replace(/^-+|-+$/g, '');
}
function isValidSlug(slug) {
    return SLUG_REGEX.test(slug) && slug.length >= 2 && slug.length <= 160;
}
function calculateReadingTime(bodyEn, bodyAr) {
    const enWords = bodyEn.trim().split(/\s+/).filter(Boolean).length;
    const arWords = bodyAr.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(Math.max(enWords, arWords) / 200));
}
function mapBlogRow(row) {
    return {
        id: (0, database_1.readString)(row, 'id'),
        slug: (0, database_1.readString)(row, 'slug'),
        status: (0, database_1.readEnum)(row, 'status', cms_1.BLOG_POST_STATUSES, 'draft'),
        categoryEn: (0, database_1.readString)(row, 'category_en'),
        categoryAr: (0, database_1.readString)(row, 'category_ar'),
        titleEn: (0, database_1.readString)(row, 'title_en'),
        titleAr: (0, database_1.readString)(row, 'title_ar'),
        excerptEn: (0, database_1.readString)(row, 'excerpt_en'),
        excerptAr: (0, database_1.readString)(row, 'excerpt_ar'),
        bodyEn: (0, database_1.readString)(row, 'body_en'),
        bodyAr: (0, database_1.readString)(row, 'body_ar'),
        featuredImage: (0, database_1.readString)(row, 'featured_image'),
        featuredImageAltEn: (0, database_1.readString)(row, 'featured_image_alt_en'),
        featuredImageAltAr: (0, database_1.readString)(row, 'featured_image_alt_ar'),
        authorName: (0, database_1.readString)(row, 'author_name', 'Insource Editorial'),
        readingTimeMin: (0, database_1.readNumber)(row, 'reading_time_min', 4),
        seoTitleEn: (0, database_1.readString)(row, 'seo_title_en'),
        seoTitleAr: (0, database_1.readString)(row, 'seo_title_ar'),
        seoDescEn: (0, database_1.readString)(row, 'seo_desc_en'),
        seoDescAr: (0, database_1.readString)(row, 'seo_desc_ar'),
        publishedAt: (0, database_1.readNullableString)(row, 'published_at'),
        createdAt: (0, database_1.readString)(row, 'created_at'),
        updatedAt: (0, database_1.readString)(row, 'updated_at'),
    };
}
function localizeBlogPost(post, locale) {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    const bodyMarkdown = locale === 'ar' ? post.bodyAr || post.bodyEn : post.bodyEn;
    const title = locale === 'ar' ? post.titleAr || post.titleEn : post.titleEn;
    const excerpt = locale === 'ar' ? post.excerptAr || post.excerptEn : post.excerptEn;
    const category = locale === 'ar' ? post.categoryAr || post.categoryEn : post.categoryEn;
    const featuredImage = post.featuredImage || '/images/editorial/blog-pod-launch.webp';
    const featuredImageAlt = locale === 'ar'
        ? post.featuredImageAltAr || post.featuredImageAltEn || title
        : post.featuredImageAltEn || title;
    const seoTitle = locale === 'ar'
        ? post.seoTitleAr || `${title} | إنسورس`
        : post.seoTitleEn || `${title} | Insource`;
    const seoDescription = locale === 'ar' ? post.seoDescAr || excerpt : post.seoDescEn || excerpt;
    const href = locale === 'ar' ? `/ar/blog/${post.slug}` : `/blog/${post.slug}`;
    return {
        id: post.id,
        slug: post.slug,
        status: post.status,
        category,
        categoryEn: post.categoryEn,
        categoryAr: post.categoryAr,
        title,
        excerpt,
        bodyMarkdown,
        bodyHtml: renderSafeMarkdown(bodyMarkdown, dir),
        featuredImage,
        featuredImageAlt,
        authorName: post.authorName,
        readingTimeMin: post.readingTimeMin,
        seoTitle,
        seoDescription,
        publishedAt: post.publishedAt,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        href,
    };
}
function listPublishedPosts(options) {
    const db = (0, database_1.getDb)();
    const conditions = ["status = 'published'"];
    const params = [];
    if (options?.category && options.category.trim().length > 0) {
        const cat = options.category.trim();
        conditions.push('(category_en = ? OR category_ar = ?)');
        params.push(cat, cat);
    }
    if (options?.q && options.q.trim().length > 0) {
        const escaped = options.q.trim().replace(/[\\%_]/g, (ch) => `\\${ch}`);
        const pattern = `%${escaped}%`;
        conditions.push(`(title_en LIKE ? ESCAPE '\\' OR title_ar LIKE ? ESCAPE '\\' OR excerpt_en LIKE ? ESCAPE '\\' OR excerpt_ar LIKE ? ESCAPE '\\' OR category_en LIKE ? ESCAPE '\\' OR category_ar LIKE ? ESCAPE '\\')`);
        params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    }
    let limitClause = '';
    if (options?.limit !== undefined && options.limit > 0) {
        limitClause = ' LIMIT ?';
        params.push(Math.floor(options.limit));
    }
    const rows = db
        .prepare(`SELECT * FROM blog_posts
       WHERE ${conditions.join(' AND ')}
       ORDER BY COALESCE(published_at, created_at) DESC${limitClause}`)
        .all(...params);
    return rows.map(mapBlogRow);
}
function listCategories(locale) {
    const db = (0, database_1.getDb)();
    const col = locale === 'ar' ? 'category_ar' : 'category_en';
    const rows = db
        .prepare(`SELECT DISTINCT ${col} AS cat
       FROM blog_posts
       WHERE status = 'published' AND ${col} != ''
       ORDER BY cat ASC`)
        .all();
    return rows.map((r) => (0, database_1.readString)(r, 'cat')).filter(Boolean);
}
function getPublishedPostBySlug(slug) {
    const db = (0, database_1.getDb)();
    const row = db
        .prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'")
        .get(slug.trim());
    return row ? mapBlogRow(row) : null;
}
function listRelatedPosts(slug, categoryEn, limit = 3) {
    const db = (0, database_1.getDb)();
    const rows = db
        .prepare(`SELECT * FROM blog_posts
       WHERE status = 'published' AND slug != ?
       ORDER BY CASE WHEN category_en = ? THEN 0 ELSE 1 END, COALESCE(published_at, created_at) DESC
       LIMIT ?`)
        .all(slug, categoryEn, Math.max(1, Math.floor(limit)));
    return rows.map(mapBlogRow);
}
function listAllPosts() {
    const db = (0, database_1.getDb)();
    const rows = db
        .prepare('SELECT * FROM blog_posts ORDER BY COALESCE(published_at, created_at) DESC, updated_at DESC')
        .all();
    return rows.map(mapBlogRow);
}
function getPostById(id) {
    const db = (0, database_1.getDb)();
    const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id);
    return row ? mapBlogRow(row) : null;
}
function validateImagePath(raw) {
    const trimmed = (raw ?? '').trim();
    if (!trimmed) {
        return '/images/editorial/blog-pod-launch.webp';
    }
    if (trimmed.startsWith('/images/') || trimmed.startsWith('/uploads/')) {
        if (trimmed.includes('..') ||
            trimmed.includes('//') ||
            trimmed.includes('\\') ||
            /[\r\n\0]/.test(trimmed)) {
            throw new cms_1.AppError(400, 'Featured image path contains forbidden traversal or control characters.', 'INVALID_IMAGE_PATH');
        }
        return trimmed;
    }
    throw new cms_1.AppError(400, 'Featured image must be a local /images/ or /uploads/ path.', 'INVALID_IMAGE_PATH');
}
function validateBlogInput(input) {
    const slug = normalizeSlug(input.slug || input.titleEn || '');
    if (!isValidSlug(slug)) {
        throw new cms_1.AppError(400, 'Slug must contain lowercase letters, numbers, and hyphens (2-160 chars).', 'INVALID_SLUG');
    }
    const status = input.status === 'published' ? 'published' : 'draft';
    const categoryEn = input.categoryEn.trim();
    const categoryAr = input.categoryAr.trim();
    const titleEn = input.titleEn.trim();
    const titleAr = input.titleAr.trim();
    const excerptEn = input.excerptEn.trim();
    const excerptAr = input.excerptAr.trim();
    const bodyEn = input.bodyEn.trim();
    const bodyAr = input.bodyAr.trim();
    if (!categoryEn || !categoryAr) {
        throw new cms_1.AppError(400, 'Both English and Arabic categories are required.', 'VALIDATION_ERROR');
    }
    if (!titleEn || !titleAr) {
        throw new cms_1.AppError(400, 'Both English and Arabic titles are required.', 'VALIDATION_ERROR');
    }
    if (!excerptEn || !excerptAr) {
        throw new cms_1.AppError(400, 'Both English and Arabic excerpts are required.', 'VALIDATION_ERROR');
    }
    if (!bodyEn || !bodyAr) {
        throw new cms_1.AppError(400, 'Both English and Arabic article bodies are required.', 'VALIDATION_ERROR');
    }
    const readingTimeMin = input.readingTimeMin !== undefined && Number.isFinite(input.readingTimeMin) && input.readingTimeMin > 0
        ? Math.floor(input.readingTimeMin)
        : calculateReadingTime(bodyEn, bodyAr);
    return {
        slug,
        status,
        categoryEn,
        categoryAr,
        titleEn,
        titleAr,
        excerptEn,
        excerptAr,
        bodyEn,
        bodyAr,
        featuredImage: validateImagePath(input.featuredImage),
        featuredImageAltEn: (input.featuredImageAltEn ?? '').trim() || titleEn,
        featuredImageAltAr: (input.featuredImageAltAr ?? '').trim() || titleAr,
        authorName: (input.authorName ?? '').trim() || 'Insource Editorial',
        readingTimeMin,
        seoTitleEn: (input.seoTitleEn ?? '').trim() || `${titleEn} | Insource`,
        seoTitleAr: (input.seoTitleAr ?? '').trim() || `${titleAr} | إنسورس`,
        seoDescEn: (input.seoDescEn ?? '').trim() || excerptEn,
        seoDescAr: (input.seoDescAr ?? '').trim() || excerptAr,
    };
}
function createPost(input) {
    const clean = validateBlogInput(input);
    const db = (0, database_1.getDb)();
    const existing = db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(clean.slug);
    if (existing) {
        throw new cms_1.AppError(409, `A blog post with slug "${clean.slug}" already exists.`, 'DUPLICATE_SLUG');
    }
    const id = node_crypto_1.default.randomUUID();
    const nowIso = new Date().toISOString();
    const publishedAt = clean.status === 'published' ? nowIso : null;
    db.prepare(`INSERT INTO blog_posts (
       id, slug, status, category_en, category_ar, title_en, title_ar,
       excerpt_en, excerpt_ar, body_en, body_ar,
       featured_image, featured_image_alt_en, featured_image_alt_ar,
       author_name, reading_time_min,
       seo_title_en, seo_title_ar, seo_desc_en, seo_desc_ar,
       published_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, clean.slug, clean.status, clean.categoryEn, clean.categoryAr, clean.titleEn, clean.titleAr, clean.excerptEn, clean.excerptAr, clean.bodyEn, clean.bodyAr, clean.featuredImage, clean.featuredImageAltEn, clean.featuredImageAltAr, clean.authorName, clean.readingTimeMin, clean.seoTitleEn, clean.seoTitleAr, clean.seoDescEn, clean.seoDescAr, publishedAt, nowIso, nowIso);
    const created = getPostById(id);
    if (!created) {
        throw new cms_1.AppError(500, 'Failed to create blog post.', 'DB_ERROR');
    }
    return created;
}
function updatePost(id, input) {
    const existing = getPostById(id);
    if (!existing) {
        return null;
    }
    const clean = validateBlogInput(input);
    const db = (0, database_1.getDb)();
    const conflict = db
        .prepare('SELECT id FROM blog_posts WHERE slug = ? AND id != ?')
        .get(clean.slug, id);
    if (conflict) {
        throw new cms_1.AppError(409, `Another blog post already uses slug "${clean.slug}".`, 'DUPLICATE_SLUG');
    }
    const nowIso = new Date().toISOString();
    const publishedAt = clean.status === 'published' ? existing.publishedAt ?? nowIso : existing.publishedAt;
    db.prepare(`UPDATE blog_posts
     SET slug = ?, status = ?, category_en = ?, category_ar = ?,
         title_en = ?, title_ar = ?, excerpt_en = ?, excerpt_ar = ?,
         body_en = ?, body_ar = ?, featured_image = ?,
         featured_image_alt_en = ?, featured_image_alt_ar = ?,
         author_name = ?, reading_time_min = ?,
         seo_title_en = ?, seo_title_ar = ?, seo_desc_en = ?, seo_desc_ar = ?,
         published_at = ?, updated_at = ?
     WHERE id = ?`).run(clean.slug, clean.status, clean.categoryEn, clean.categoryAr, clean.titleEn, clean.titleAr, clean.excerptEn, clean.excerptAr, clean.bodyEn, clean.bodyAr, clean.featuredImage, clean.featuredImageAltEn, clean.featuredImageAltAr, clean.authorName, clean.readingTimeMin, clean.seoTitleEn, clean.seoTitleAr, clean.seoDescEn, clean.seoDescAr, publishedAt, nowIso, id);
    return getPostById(id);
}
function deletePost(id) {
    const db = (0, database_1.getDb)();
    const result = db.prepare('DELETE FROM blog_posts WHERE id = ?').run(id);
    return Number(result.changes) > 0;
}
function buildBlogPostingJsonLd(post, locale, canonicalUrl) {
    const localized = localizeBlogPost(post, locale);
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: localized.title,
        description: localized.excerpt,
        image: `https://insource-eg.com${localized.featuredImage}`,
        inLanguage: locale,
        datePublished: post.publishedAt ?? post.createdAt,
        dateModified: post.updatedAt,
        author: {
            '@type': 'Organization',
            name: post.authorName,
        },
        publisher: {
            '@id': 'https://insource-eg.com/#organization',
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
        },
    };
}
//# sourceMappingURL=blogService.js.map