import type { BlogPost, BlogPostInput, Locale, LocalizedBlogPostView, TextDir } from '../types/cms';
export declare function escapeHtml(raw: string): string;
export declare function safeJsonForHtmlScript(value: unknown): string;
export declare function renderSafeMarkdown(md: string, dir?: TextDir): string;
export declare function normalizeSlug(raw: string): string;
export declare function isValidSlug(slug: string): boolean;
export declare function calculateReadingTime(bodyEn: string, bodyAr: string): number;
export declare function localizeBlogPost(post: BlogPost, locale: Locale): LocalizedBlogPostView;
export declare function listPublishedPosts(options?: {
    locale?: Locale | undefined;
    category?: string | undefined;
    q?: string | undefined;
    limit?: number | undefined;
}): BlogPost[];
export declare function listCategories(locale: Locale): string[];
export declare function getPublishedPostBySlug(slug: string): BlogPost | null;
export declare function listRelatedPosts(slug: string, categoryEn: string, limit?: number): BlogPost[];
export declare function listAllPosts(): BlogPost[];
export declare function getPostById(id: string): BlogPost | null;
export declare function createPost(input: BlogPostInput): BlogPost;
export declare function updatePost(id: string, input: BlogPostInput): BlogPost | null;
export declare function deletePost(id: string): boolean;
export declare function buildBlogPostingJsonLd(post: BlogPost, locale: Locale, canonicalUrl: string): Record<string, unknown>;
//# sourceMappingURL=blogService.d.ts.map