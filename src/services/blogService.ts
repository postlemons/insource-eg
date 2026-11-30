import crypto from 'node:crypto';
import {
  getDb,
  readEnum,
  readNullableString,
  readNumber,
  readString,
} from '../db/database';
import { AppError, BLOG_POST_STATUSES } from '../types/cms';
import type {
  BlogPost,
  BlogPostInput,
  DatabaseRow,
  Locale,
  LocalizedBlogPostView,
  TextDir,
} from '../types/cms';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeJsonForHtmlScript(value: unknown): string {
  const serialized = JSON.stringify(value) ?? 'null';
  return serialized
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function isSafeMarkdownHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith('https://')) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return true;
  }
  return false;
}

function applyInlineEmphasis(escaped: string): string {
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function formatInlineMarkdown(escapedLine: string): string {
  // 1. Protect inline code spans first
  const codeTokens: string[] = [];
  let text = escapedLine.replace(/`([^`]+)`/g, (_match, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(
      `<code class="px-1.5 py-0.5 rounded bg-base-200 font-mono text-[0.9em]">${code}</code>`
    );
    return `\u0000CODE${idx}\u0000`;
  });

  // 2. Markdown links [label](url) — format label emphasis, then tokenize <a> so href is never touched by */**
  const linkTokens: string[] = [];
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, rawUrl: string) => {
    const unescapedUrl = rawUrl.replace(/&amp;/g, '&');
    if (!isSafeMarkdownHref(unescapedUrl)) {
      return label;
    }
    const safeHref = escapeHtml(unescapedUrl);
    const isExternal = unescapedUrl.startsWith('https://');
    const relAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    const formattedLabel = applyInlineEmphasis(label);
    const idx = linkTokens.length;
    linkTokens.push(
      `<a href="${safeHref}" class="text-secondary underline decoration-[#95eb4b]/70 underline-offset-4 hover:opacity-80 font-semibold"${relAttrs}>${formattedLabel}</a>`
    );
    return `\u0000LINK${idx}\u0000`;
  });

  // 3. Strong & emphasis on remaining text (safe from <a> attributes and <code>)
  text = applyInlineEmphasis(text);

  // 4. Restore link tokens BEFORE code tokens (link labels may contain CODE tokens)
  text = text.replace(/\u0000LINK(\d+)\u0000/g, (_m, idxStr: string) => {
    const idx = Number(idxStr);
    return linkTokens[idx] ?? '';
  });

  // 5. Restore code tokens
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idxStr: string) => {
    const idx = Number(idxStr);
    return codeTokens[idx] ?? '';
  });

  return text;
}

export function renderSafeMarkdown(md: string, dir: TextDir = 'ltr'): string {
  const normalized = (md || '').replace(/\0/g, '').replace(/\r\n?/g, '\n');
  const escaped = escapeHtml(normalized);
  const lines = escaped.split('\n');
  const blocks: string[] = [];

  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let quoteLines: string[] = [];
  let headingSeq = 0;

  const flushParagraph = (): void => {
    if (paragraphLines.length > 0) {
      const joined = paragraphLines.map((l) => formatInlineMarkdown(l)).join(' ');
      blocks.push(`<p class="leading-relaxed my-4 text-base-content/85">${joined}</p>`);
      paragraphLines = [];
    }
  };

  const flushList = (): void => {
    if (listItems.length > 0) {
      const itemsHtml = listItems
        .map((item) => `<li class="leading-relaxed">${formatInlineMarkdown(item)}</li>`)
        .join('');
      blocks.push(
        `<ul class="list-disc ps-6 space-y-2 my-5 text-base-content/85">${itemsHtml}</ul>`
      );
      listItems = [];
    }
  };

  const flushQuote = (): void => {
    if (quoteLines.length > 0) {
      const joined = quoteLines.map((l) => formatInlineMarkdown(l)).join('<br>');
      blocks.push(
        `<blockquote class="border-s-4 border-[#95eb4b] ps-4 italic my-6 text-base-content/80">${joined}</blockquote>`
      );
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
      blocks.push(
        `<h3 class="font-display text-xl sm:text-2xl font-extrabold tracking-tight mt-8 mb-3 text-base-content">${content}</h3>`
      );
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      flushQuote();
      headingSeq += 1;
      const content = formatInlineMarkdown(trimmed.slice(3).trim());
      blocks.push(
        `<h2 id="section-${headingSeq}" class="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-10 mb-4 text-base-content">${content}</h2>`
      );
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      flushQuote();
      const content = formatInlineMarkdown(trimmed.slice(2).trim());
      blocks.push(
        `<h2 class="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-10 mb-4 text-base-content">${content}</h2>`
      );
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

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug) && slug.length >= 2 && slug.length <= 160;
}

export function calculateReadingTime(bodyEn: string, bodyAr: string): number {
  const enWords = bodyEn.trim().split(/\s+/).filter(Boolean).length;
  const arWords = bodyAr.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(Math.max(enWords, arWords) / 200));
}

function mapBlogRow(row: DatabaseRow): BlogPost {
  return {
    id: readString(row, 'id'),
    slug: readString(row, 'slug'),
    status: readEnum(row, 'status', BLOG_POST_STATUSES, 'draft'),
    categoryEn: readString(row, 'category_en'),
    categoryAr: readString(row, 'category_ar'),
    titleEn: readString(row, 'title_en'),
    titleAr: readString(row, 'title_ar'),
    excerptEn: readString(row, 'excerpt_en'),
    excerptAr: readString(row, 'excerpt_ar'),
    bodyEn: readString(row, 'body_en'),
    bodyAr: readString(row, 'body_ar'),
    featuredImage: readString(row, 'featured_image'),
    featuredImageAltEn: readString(row, 'featured_image_alt_en'),
    featuredImageAltAr: readString(row, 'featured_image_alt_ar'),
    authorName: readString(row, 'author_name', 'Insource Editorial'),
    readingTimeMin: readNumber(row, 'reading_time_min', 4),
    seoTitleEn: readString(row, 'seo_title_en'),
    seoTitleAr: readString(row, 'seo_title_ar'),
    seoDescEn: readString(row, 'seo_desc_en'),
    seoDescAr: readString(row, 'seo_desc_ar'),
    publishedAt: readNullableString(row, 'published_at'),
    createdAt: readString(row, 'created_at'),
    updatedAt: readString(row, 'updated_at'),
  };
}

export function localizeBlogPost(post: BlogPost, locale: Locale): LocalizedBlogPostView {
  const dir: TextDir = locale === 'ar' ? 'rtl' : 'ltr';
  const bodyMarkdown = locale === 'ar' ? post.bodyAr || post.bodyEn : post.bodyEn;
  const title = locale === 'ar' ? post.titleAr || post.titleEn : post.titleEn;
  const excerpt = locale === 'ar' ? post.excerptAr || post.excerptEn : post.excerptEn;
  const category = locale === 'ar' ? post.categoryAr || post.categoryEn : post.categoryEn;
  const featuredImage = post.featuredImage || '/images/brand-hero.webp';
  const featuredImageAlt =
    locale === 'ar'
      ? post.featuredImageAltAr || post.featuredImageAltEn || title
      : post.featuredImageAltEn || title;
  const seoTitle =
    locale === 'ar'
      ? post.seoTitleAr || `${title} | إنسورس`
      : post.seoTitleEn || `${title} | Insource`;
  const seoDescription =
    locale === 'ar' ? post.seoDescAr || excerpt : post.seoDescEn || excerpt;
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

export function listPublishedPosts(options?: {
  locale?: Locale | undefined;
  category?: string | undefined;
  q?: string | undefined;
  limit?: number | undefined;
}): BlogPost[] {
  const db = getDb();
  const conditions: string[] = ["status = 'published'"];
  const params: Array<string | number> = [];

  if (options?.category && options.category.trim().length > 0) {
    const cat = options.category.trim();
    conditions.push('(category_en = ? OR category_ar = ?)');
    params.push(cat, cat);
  }

  if (options?.q && options.q.trim().length > 0) {
    const escaped = options.q.trim().replace(/[\\%_]/g, (ch) => `\\${ch}`);
    const pattern = `%${escaped}%`;
    conditions.push(
      `(title_en LIKE ? ESCAPE '\\' OR title_ar LIKE ? ESCAPE '\\' OR excerpt_en LIKE ? ESCAPE '\\' OR excerpt_ar LIKE ? ESCAPE '\\' OR category_en LIKE ? ESCAPE '\\' OR category_ar LIKE ? ESCAPE '\\')`
    );
    params.push(pattern, pattern, pattern, pattern, pattern, pattern);
  }

  let limitClause = '';
  if (options?.limit !== undefined && options.limit > 0) {
    limitClause = ' LIMIT ?';
    params.push(Math.floor(options.limit));
  }

  const rows = db
    .prepare(
      `SELECT * FROM blog_posts
       WHERE ${conditions.join(' AND ')}
       ORDER BY COALESCE(published_at, created_at) DESC${limitClause}`
    )
    .all(...params) as DatabaseRow[];

  return rows.map(mapBlogRow);
}

export function listCategories(locale: Locale): string[] {
  const db = getDb();
  const col = locale === 'ar' ? 'category_ar' : 'category_en';
  const rows = db
    .prepare(
      `SELECT DISTINCT ${col} AS cat
       FROM blog_posts
       WHERE status = 'published' AND ${col} != ''
       ORDER BY cat ASC`
    )
    .all() as DatabaseRow[];

  return rows.map((r) => readString(r, 'cat')).filter(Boolean);
}

export function getPublishedPostBySlug(slug: string): BlogPost | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'")
    .get(slug.trim()) as DatabaseRow | undefined;
  return row ? mapBlogRow(row) : null;
}

export function listRelatedPosts(slug: string, categoryEn: string, limit = 3): BlogPost[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM blog_posts
       WHERE status = 'published' AND slug != ?
       ORDER BY CASE WHEN category_en = ? THEN 0 ELSE 1 END, COALESCE(published_at, created_at) DESC
       LIMIT ?`
    )
    .all(slug, categoryEn, Math.max(1, Math.floor(limit))) as DatabaseRow[];

  return rows.map(mapBlogRow);
}

export function listAllPosts(): BlogPost[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM blog_posts ORDER BY COALESCE(published_at, created_at) DESC, updated_at DESC')
    .all() as DatabaseRow[];

  return rows.map(mapBlogRow);
}

export function getPostById(id: string): BlogPost | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id) as
    | DatabaseRow
    | undefined;
  return row ? mapBlogRow(row) : null;
}

function validateImagePath(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return '/images/brand-hero.webp';
  }
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/uploads/')) {
    if (
      trimmed.includes('..') ||
      trimmed.includes('//') ||
      trimmed.includes('\\') ||
      /[\r\n\0]/.test(trimmed)
    ) {
      throw new AppError(
        400,
        'Featured image path contains forbidden traversal or control characters.',
        'INVALID_IMAGE_PATH'
      );
    }
    return trimmed;
  }
  throw new AppError(
    400,
    'Featured image must be a local /images/ or /uploads/ path.',
    'INVALID_IMAGE_PATH'
  );
}

function validateBlogInput(input: BlogPostInput): {
  slug: string;
  status: 'draft' | 'published';
  categoryEn: string;
  categoryAr: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  bodyEn: string;
  bodyAr: string;
  featuredImage: string;
  featuredImageAltEn: string;
  featuredImageAltAr: string;
  authorName: string;
  readingTimeMin: number;
  seoTitleEn: string;
  seoTitleAr: string;
  seoDescEn: string;
  seoDescAr: string;
} {
  const slug = normalizeSlug(input.slug || input.titleEn || '');
  if (!isValidSlug(slug)) {
    throw new AppError(
      400,
      'Slug must contain lowercase letters, numbers, and hyphens (2-160 chars).',
      'INVALID_SLUG'
    );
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
    throw new AppError(400, 'Both English and Arabic categories are required.', 'VALIDATION_ERROR');
  }
  if (!titleEn || !titleAr) {
    throw new AppError(400, 'Both English and Arabic titles are required.', 'VALIDATION_ERROR');
  }
  if (!excerptEn || !excerptAr) {
    throw new AppError(400, 'Both English and Arabic excerpts are required.', 'VALIDATION_ERROR');
  }
  if (!bodyEn || !bodyAr) {
    throw new AppError(400, 'Both English and Arabic article bodies are required.', 'VALIDATION_ERROR');
  }

  const readingTimeMin =
    input.readingTimeMin !== undefined && Number.isFinite(input.readingTimeMin) && input.readingTimeMin > 0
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

export function createPost(input: BlogPostInput): BlogPost {
  const clean = validateBlogInput(input);
  const db = getDb();

  const existing = db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(clean.slug) as
    | DatabaseRow
    | undefined;
  if (existing) {
    throw new AppError(409, `A blog post with slug "${clean.slug}" already exists.`, 'DUPLICATE_SLUG');
  }

  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const publishedAt = clean.status === 'published' ? nowIso : null;

  db.prepare(
    `INSERT INTO blog_posts (
       id, slug, status, category_en, category_ar, title_en, title_ar,
       excerpt_en, excerpt_ar, body_en, body_ar,
       featured_image, featured_image_alt_en, featured_image_alt_ar,
       author_name, reading_time_min,
       seo_title_en, seo_title_ar, seo_desc_en, seo_desc_ar,
       published_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    clean.slug,
    clean.status,
    clean.categoryEn,
    clean.categoryAr,
    clean.titleEn,
    clean.titleAr,
    clean.excerptEn,
    clean.excerptAr,
    clean.bodyEn,
    clean.bodyAr,
    clean.featuredImage,
    clean.featuredImageAltEn,
    clean.featuredImageAltAr,
    clean.authorName,
    clean.readingTimeMin,
    clean.seoTitleEn,
    clean.seoTitleAr,
    clean.seoDescEn,
    clean.seoDescAr,
    publishedAt,
    nowIso,
    nowIso
  );

  const created = getPostById(id);
  if (!created) {
    throw new AppError(500, 'Failed to create blog post.', 'DB_ERROR');
  }
  return created;
}

export function updatePost(id: string, input: BlogPostInput): BlogPost | null {
  const existing = getPostById(id);
  if (!existing) {
    return null;
  }

  const clean = validateBlogInput(input);
  const db = getDb();

  const conflict = db
    .prepare('SELECT id FROM blog_posts WHERE slug = ? AND id != ?')
    .get(clean.slug, id) as DatabaseRow | undefined;
  if (conflict) {
    throw new AppError(409, `Another blog post already uses slug "${clean.slug}".`, 'DUPLICATE_SLUG');
  }

  const nowIso = new Date().toISOString();
  const publishedAt =
    clean.status === 'published' ? existing.publishedAt ?? nowIso : existing.publishedAt;

  db.prepare(
    `UPDATE blog_posts
     SET slug = ?, status = ?, category_en = ?, category_ar = ?,
         title_en = ?, title_ar = ?, excerpt_en = ?, excerpt_ar = ?,
         body_en = ?, body_ar = ?, featured_image = ?,
         featured_image_alt_en = ?, featured_image_alt_ar = ?,
         author_name = ?, reading_time_min = ?,
         seo_title_en = ?, seo_title_ar = ?, seo_desc_en = ?, seo_desc_ar = ?,
         published_at = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    clean.slug,
    clean.status,
    clean.categoryEn,
    clean.categoryAr,
    clean.titleEn,
    clean.titleAr,
    clean.excerptEn,
    clean.excerptAr,
    clean.bodyEn,
    clean.bodyAr,
    clean.featuredImage,
    clean.featuredImageAltEn,
    clean.featuredImageAltAr,
    clean.authorName,
    clean.readingTimeMin,
    clean.seoTitleEn,
    clean.seoTitleAr,
    clean.seoDescEn,
    clean.seoDescAr,
    publishedAt,
    nowIso,
    id
  );

  return getPostById(id);
}

export function deletePost(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM blog_posts WHERE id = ?').run(id);
  return Number(result.changes) > 0;
}

export function buildBlogPostingJsonLd(
  post: BlogPost,
  locale: Locale,
  canonicalUrl: string
): Record<string, unknown> {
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
