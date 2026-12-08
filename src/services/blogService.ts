import crypto from 'node:crypto';
import type { Filter } from 'mongodb';
import { getCollections } from '../db/database';
import type { BlogPostDoc } from '../db/database';
import { AppError, BLOG_POST_STATUSES } from '../types/cms';
import type {
  BlogPost,
  BlogPostInput,
  Locale,
  LocalizedBlogPostView,
  TextDir,
} from '../types/cms';
import { validateStaticOrExternalImageUrl } from '../utils/builtinImages';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeJsonForHtmlScript(value: unknown): string {
  return (JSON.stringify(value) ?? 'null')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeLinkHref(rawHref: string): string | null {
  const decoded = rawHref.replace(/&amp;/g, '&').trim();
  if (!decoded) {
    return null;
  }
  if (decoded.startsWith('/') && !decoded.startsWith('//')) {
    return decoded;
  }
  try {
    const parsed = new URL(decoded);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatInlineMarkdown(escapedLine: string): string {
  const codeTokens: string[] = [];
  let text = escapedLine.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(
      `<code class="px-1.5 py-0.5 rounded bg-base-300/70 font-mono text-[0.9em]">${code}</code>`
    );
    return `\u0000CODE${idx}\u0000`;
  });

  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, rawHref: string) => {
    const safeHref = sanitizeLinkHref(rawHref);
    if (!safeHref) {
      return label;
    }
    const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
    const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safeHref)}" class="text-[#233927] dark:text-[#95eb4b] underline underline-offset-4 hover:opacity-80"${relAttr}>${label}</a>`;
  });

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-base-content">$1</strong>');
  text = text.replace(/(^|[\s(>])\*([^*\s][^*]*?)\*(?=[\s).,!?:;<]|$)/g, '$1<em>$2</em>');

  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idxStr: string) => {
    const idx = Number(idxStr);
    return codeTokens[idx] ?? '';
  });

  return text;
}

export function renderSafeMarkdown(markdown: string, dir: TextDir = 'ltr'): string {
  const normalized = markdown.replace(/\r\n?/g, '\n');
  const escaped = escapeHtml(normalized);
  const lines = escaped.split('\n');

  const blocks: string[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];
  let quoteLines: string[] = [];
  let headingSeq = 0;

  const flushParagraph = (): void => {
    if (paragraphLines.length > 0) {
      const joined = formatInlineMarkdown(paragraphLines.join(' ').trim());
      if (joined) {
        blocks.push(`<p class="text-[16px] sm:text-[17.5px] leading-[1.82] text-base-content/85 my-5">${joined}</p>`);
      }
      paragraphLines = [];
    }
  };

  const flushList = (): void => {
    if (listItems.length > 0) {
      const itemsHtml = listItems
        .map((item) => `<li class="leading-[1.78] text-[16px] sm:text-[17px] text-base-content/85">${formatInlineMarkdown(item)}</li>`)
        .join('');
      blocks.push(`<ul class="list-disc ps-6 my-6 space-y-2.5 marker:text-[#95eb4b]">${itemsHtml}</ul>`);
      listItems = [];
    }
  };

  const flushQuote = (): void => {
    if (quoteLines.length > 0) {
      const joined = formatInlineMarkdown(quoteLines.join(' ').trim());
      blocks.push(
        `<blockquote class="border-s-2 border-[#233927] dark:border-[#95eb4b] ps-6 py-2 my-8 font-serif italic text-xl sm:text-[1.4rem] leading-[1.55] text-base-content/90">${joined}</blockquote>`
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
        `<h3 class="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] mt-9 mb-3 text-base-content">${content}</h3>`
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
        `<h2 id="section-${headingSeq}" class="font-display text-2xl sm:text-[1.85rem] font-medium tracking-[-0.025em] mt-12 mb-4 text-base-content">${content}</h2>`
      );
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      flushQuote();
      const content = formatInlineMarkdown(trimmed.slice(2).trim());
      blocks.push(
        `<h2 class="font-display text-2xl sm:text-[1.85rem] font-medium tracking-[-0.025em] mt-12 mb-4 text-base-content">${content}</h2>`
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

function mapBlogDoc(doc: BlogPostDoc): BlogPost {
  const status = (BLOG_POST_STATUSES as readonly string[]).includes(doc.status)
    ? doc.status
    : 'draft';
  return {
    id: doc.id,
    slug: doc.slug,
    status,
    categoryEn: doc.categoryEn ?? '',
    categoryAr: doc.categoryAr ?? '',
    titleEn: doc.titleEn ?? '',
    titleAr: doc.titleAr ?? '',
    excerptEn: doc.excerptEn ?? '',
    excerptAr: doc.excerptAr ?? '',
    bodyEn: doc.bodyEn ?? '',
    bodyAr: doc.bodyAr ?? '',
    featuredImage: doc.featuredImage ?? '',
    featuredImageAltEn: doc.featuredImageAltEn ?? '',
    featuredImageAltAr: doc.featuredImageAltAr ?? '',
    authorName: doc.authorName || 'Insource Editorial',
    readingTimeMin: Number.isFinite(doc.readingTimeMin) ? doc.readingTimeMin : 4,
    seoTitleEn: doc.seoTitleEn ?? '',
    seoTitleAr: doc.seoTitleAr ?? '',
    seoDescEn: doc.seoDescEn ?? '',
    seoDescAr: doc.seoDescAr ?? '',
    publishedAt: doc.publishedAt ?? null,
    createdAt: doc.createdAt ?? '',
    updatedAt: doc.updatedAt ?? '',
  };
}

export function localizeBlogPost(post: BlogPost, locale: Locale): LocalizedBlogPostView {
  const dir: TextDir = locale === 'ar' ? 'rtl' : 'ltr';
  const bodyMarkdown = locale === 'ar' ? post.bodyAr || post.bodyEn : post.bodyEn;
  const title = locale === 'ar' ? post.titleAr || post.titleEn : post.titleEn;
  const excerpt = locale === 'ar' ? post.excerptAr || post.excerptEn : post.excerptEn;
  const category = locale === 'ar' ? post.categoryAr || post.categoryEn : post.categoryEn;
  const featuredImage = post.featuredImage || '/images/editorial/blog-pod-launch.webp';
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

export async function listPublishedPosts(options?: {
  locale?: Locale | undefined;
  category?: string | undefined;
  q?: string | undefined;
  limit?: number | undefined;
}): Promise<BlogPost[]> {
  const { blogPosts } = getCollections();
  const andFilters: Filter<BlogPostDoc>[] = [{ status: 'published' }];

  if (options?.category && options.category.trim().length > 0) {
    const cat = options.category.trim();
    andFilters.push({ $or: [{ categoryEn: cat }, { categoryAr: cat }] });
  }

  if (options?.q && options.q.trim().length > 0) {
    const regex = new RegExp(escapeRegex(options.q.trim()), 'i');
    andFilters.push({
      $or: [
        { titleEn: regex },
        { titleAr: regex },
        { excerptEn: regex },
        { excerptAr: regex },
        { categoryEn: regex },
        { categoryAr: regex },
      ],
    });
  }

  const filter: Filter<BlogPostDoc> = andFilters.length === 1 ? andFilters[0]! : { $and: andFilters };
  let cursor = blogPosts
    .find(filter, { projection: { _id: 0 } })
    .sort({ publishedAt: -1, createdAt: -1 });

  if (options?.limit !== undefined && options.limit > 0) {
    cursor = cursor.limit(Math.floor(options.limit));
  }

  const docs = await cursor.toArray();
  return docs.map(mapBlogDoc);
}

export async function listCategories(locale: Locale): Promise<string[]> {
  const { blogPosts } = getCollections();
  const field = locale === 'ar' ? 'categoryAr' : 'categoryEn';
  const raw = await blogPosts.distinct(field, { status: 'published', [field]: { $ne: '' } });
  return raw
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .sort((a, b) => a.localeCompare(b));
}

export async function getPublishedPostBySlug(slug: string): Promise<BlogPost | null> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) return null;
  const { blogPosts } = getCollections();
  const doc = await blogPosts.findOne(
    { slug: cleanSlug, status: 'published' },
    { projection: { _id: 0 } }
  );
  return doc ? mapBlogDoc(doc) : null;
}

export async function listRelatedPosts(
  slug: string,
  categoryEn: string,
  limit = 3
): Promise<BlogPost[]> {
  const { blogPosts } = getCollections();
  const safeLimit = Math.max(1, Math.floor(limit));
  const docs = await blogPosts
    .find({ status: 'published', slug: { $ne: slug } }, { projection: { _id: 0 } })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(safeLimit + 8)
    .toArray();

  const sorted = docs.sort((a, b) => {
    const aMatch = a.categoryEn === categoryEn ? 0 : 1;
    const bMatch = b.categoryEn === categoryEn ? 0 : 1;
    if (aMatch !== bMatch) return aMatch - bMatch;
    const aDate = a.publishedAt ?? a.createdAt;
    const bDate = b.publishedAt ?? b.createdAt;
    return bDate.localeCompare(aDate);
  });

  return sorted.slice(0, safeLimit).map(mapBlogDoc);
}

export async function listAllPosts(): Promise<BlogPost[]> {
  const { blogPosts } = getCollections();
  const docs = await blogPosts
    .find({}, { projection: { _id: 0 } })
    .sort({ publishedAt: -1, createdAt: -1, updatedAt: -1 })
    .toArray();
  return docs.map(mapBlogDoc);
}

export async function getPostById(id: string): Promise<BlogPost | null> {
  if (typeof id !== 'string' || !id.trim()) return null;
  const { blogPosts } = getCollections();
  const doc = await blogPosts.findOne({ id: id.trim() }, { projection: { _id: 0 } });
  return doc ? mapBlogDoc(doc) : null;
}

function validateImagePath(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return '/images/editorial/blog-pod-launch.webp';
  }
  try {
    return validateStaticOrExternalImageUrl(trimmed, 'featuredImage');
  } catch (err) {
    throw new AppError(
      400,
      err instanceof Error
        ? err.message
        : 'Featured image must be a static /images/... path or a valid https:// URL.',
      'INVALID_IMAGE_PATH'
    );
  }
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

export async function createPost(input: BlogPostInput): Promise<BlogPost> {
  const clean = validateBlogInput(input);
  const { blogPosts } = getCollections();

  const existing = await blogPosts.findOne({ slug: clean.slug }, { projection: { _id: 0, id: 1 } });
  if (existing) {
    throw new AppError(409, `A blog post with slug "${clean.slug}" already exists.`, 'DUPLICATE_SLUG');
  }

  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const publishedAt = clean.status === 'published' ? nowIso : null;

  const doc: BlogPostDoc = {
    id,
    slug: clean.slug,
    status: clean.status,
    categoryEn: clean.categoryEn,
    categoryAr: clean.categoryAr,
    titleEn: clean.titleEn,
    titleAr: clean.titleAr,
    excerptEn: clean.excerptEn,
    excerptAr: clean.excerptAr,
    bodyEn: clean.bodyEn,
    bodyAr: clean.bodyAr,
    featuredImage: clean.featuredImage,
    featuredImageAltEn: clean.featuredImageAltEn,
    featuredImageAltAr: clean.featuredImageAltAr,
    authorName: clean.authorName,
    readingTimeMin: clean.readingTimeMin,
    seoTitleEn: clean.seoTitleEn,
    seoTitleAr: clean.seoTitleAr,
    seoDescEn: clean.seoDescEn,
    seoDescAr: clean.seoDescAr,
    publishedAt,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await blogPosts.insertOne(doc);
  return mapBlogDoc(doc);
}

export async function updatePost(id: string, input: BlogPostInput): Promise<BlogPost | null> {
  const existing = await getPostById(id);
  if (!existing) {
    return null;
  }

  const clean = validateBlogInput(input);
  const { blogPosts } = getCollections();

  const conflict = await blogPosts.findOne(
    { slug: clean.slug, id: { $ne: existing.id } },
    { projection: { _id: 0, id: 1 } }
  );
  if (conflict) {
    throw new AppError(409, `Another blog post already uses slug "${clean.slug}".`, 'DUPLICATE_SLUG');
  }

  const nowIso = new Date().toISOString();
  const publishedAt =
    clean.status === 'published' ? existing.publishedAt ?? nowIso : existing.publishedAt;

  await blogPosts.updateOne(
    { id: existing.id },
    {
      $set: {
        slug: clean.slug,
        status: clean.status,
        categoryEn: clean.categoryEn,
        categoryAr: clean.categoryAr,
        titleEn: clean.titleEn,
        titleAr: clean.titleAr,
        excerptEn: clean.excerptEn,
        excerptAr: clean.excerptAr,
        bodyEn: clean.bodyEn,
        bodyAr: clean.bodyAr,
        featuredImage: clean.featuredImage,
        featuredImageAltEn: clean.featuredImageAltEn,
        featuredImageAltAr: clean.featuredImageAltAr,
        authorName: clean.authorName,
        readingTimeMin: clean.readingTimeMin,
        seoTitleEn: clean.seoTitleEn,
        seoTitleAr: clean.seoTitleAr,
        seoDescEn: clean.seoDescEn,
        seoDescAr: clean.seoDescAr,
        publishedAt,
        updatedAt: nowIso,
      },
    }
  );

  return getPostById(existing.id);
}

export async function deletePost(id: string): Promise<boolean> {
  if (typeof id !== 'string' || !id.trim()) return false;
  const { blogPosts } = getCollections();
  const result = await blogPosts.deleteOne({ id: id.trim() });
  return result.deletedCount > 0;
}

export function buildBlogPostingJsonLd(
  post: BlogPost,
  locale: Locale,
  canonicalUrl: string
): Record<string, unknown> {
  const localized = localizeBlogPost(post, locale);
  const imageUrl =
    localized.featuredImage.startsWith('http://') || localized.featuredImage.startsWith('https://')
      ? localized.featuredImage
      : `https://insource-eg.com${localized.featuredImage}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: localized.title,
    description: localized.excerpt,
    image: imageUrl,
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
