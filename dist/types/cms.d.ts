import type { SQLOutputValue } from 'node:sqlite';
export type Locale = 'en' | 'ar';
export type TextDir = 'ltr' | 'rtl';
export type ThemeName = 'insource-dark' | 'winter';
export declare const LOCALES: readonly Locale[];
export type DatabaseRow = Record<string, SQLOutputValue>;
export interface AdminSessionUser {
    readonly username: string;
}
export interface AdminSession {
    readonly tokenHash: string;
    readonly username: string;
    readonly csrfToken: string;
    readonly createdAt: string;
    readonly expiresAt: string;
}
declare global {
    namespace Express {
        interface Request {
            cookies?: Record<string, string> | undefined;
            adminUser?: AdminSessionUser | undefined;
            adminSession?: AdminSession | undefined;
        }
    }
}
export declare const SITE_SETTING_KEYS: readonly ['webhook_url', 'webhook_secret', 'umami_website_id', 'umami_script_url', 'ga4_measurement_id'];
export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];
export interface SiteSettings {
    webhookUrl: string;
    webhookSecret: string;
    umamiWebsiteId: string;
    umamiScriptUrl: string;
    ga4MeasurementId: string;
}
export interface SiteSettingsPublicDto {
    webhookUrl: string;
    webhookSecretSet: boolean;
    umamiWebsiteId: string;
    umamiScriptUrl: string;
    ga4MeasurementId: string;
}
export interface UpdateSiteSettingsInput {
    webhookUrl?: string | undefined;
    webhookSecret?: string | undefined;
    umamiWebsiteId?: string | undefined;
    umamiScriptUrl?: string | undefined;
    ga4MeasurementId?: string | undefined;
}
export interface AnalyticsConfig {
    umamiWebsiteId: string;
    umamiScriptUrl: string;
    ga4MeasurementId: string;
}
export declare const CMS_SECTION_KEYS: readonly ['home.hero', 'home.metrics', 'home.pillars', 'home.industries', 'home.sla', 'home.leadgen', 'home.pricing', 'home.roadmap', 'home.company', 'contact.info', 'footer.global', 'media.slots'];
export type CmsSectionKey = (typeof CMS_SECTION_KEYS)[number];
export interface CmsOverrideRecord {
    locale: Locale;
    sectionKey: string;
    content: Record<string, unknown>;
    updatedAt: string;
}
export interface CmsEditableFieldSchema {
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'image';
}
export interface CmsSectionDto {
    sectionKey: CmsSectionKey;
    label: string;
    description: string;
    fields: CmsEditableFieldSchema[];
    en: Record<string, unknown>;
    ar: Record<string, unknown>;
    baseEn: Record<string, unknown>;
    baseAr: Record<string, unknown>;
    hasOverrideEn: boolean;
    hasOverrideAr: boolean;
    updatedAt: string | null;
}
export declare const ALLOWED_MEDIA_MIMES: readonly ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export type MediaMimeType = (typeof ALLOWED_MEDIA_MIMES)[number];
export interface MediaAsset {
    id: string;
    filename: string;
    originalName: string;
    mimeType: MediaMimeType;
    sizeBytes: number;
    url: string;
    altEn: string;
    altAr: string;
    createdAt: string;
}
export interface BuiltinImageItem {
    filename: string;
    url: string;
    sizeBytes: number;
}
export interface JsonMediaUploadInput {
    filename: string;
    mimeType?: string | undefined;
    dataBase64: string;
    altEn?: string | undefined;
    altAr?: string | undefined;
}
export declare const BLOG_POST_STATUSES: readonly ['draft', 'published'];
export type BlogPostStatus = (typeof BLOG_POST_STATUSES)[number];
export interface BlogPost {
    id: string;
    slug: string;
    status: BlogPostStatus;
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
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface BlogPostInput {
    slug: string;
    status: BlogPostStatus;
    categoryEn: string;
    categoryAr: string;
    titleEn: string;
    titleAr: string;
    excerptEn: string;
    excerptAr: string;
    bodyEn: string;
    bodyAr: string;
    featuredImage?: string | undefined;
    featuredImageAltEn?: string | undefined;
    featuredImageAltAr?: string | undefined;
    authorName?: string | undefined;
    readingTimeMin?: number | undefined;
    seoTitleEn?: string | undefined;
    seoTitleAr?: string | undefined;
    seoDescEn?: string | undefined;
    seoDescAr?: string | undefined;
}
export type BlogPostSeed = Omit<BlogPostInput, 'status'> & {
    status: 'published';
    publishedAt: string;
};
export interface LocalizedBlogPostView {
    id: string;
    slug: string;
    status: BlogPostStatus;
    category: string;
    categoryEn: string;
    categoryAr: string;
    title: string;
    excerpt: string;
    bodyMarkdown: string;
    bodyHtml: string;
    featuredImage: string;
    featuredImageAlt: string;
    authorName: string;
    readingTimeMin: number;
    seoTitle: string;
    seoDescription: string;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    href: string;
}
export declare const LEAD_STATUSES: readonly ['New', 'Replied', 'Archived'];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export declare const WEBHOOK_SYNC_STATUSES: readonly ['not_configured', 'pending', 'synced', 'failed'];
export type WebhookSyncStatus = (typeof WEBHOOK_SYNC_STATUSES)[number];
export interface ContactLead {
    id: string;
    referenceId: string;
    locale: Locale;
    fullName: string;
    email: string;
    company: string;
    phone: string;
    focusArea: string;
    monthlyVolume: string;
    message: string;
    sourcePage: string;
    status: LeadStatus;
    adminNotes: string;
    webhookStatus: WebhookSyncStatus;
    webhookAttempts: number;
    webhookLastAttemptAt: string | null;
    webhookLastStatusCode: number | null;
    webhookLastError: string | null;
    webhookSyncedAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface CreateLeadInput {
    fullName: string;
    email: string;
    company: string;
    phone: string;
    focusArea: string;
    monthlyVolume?: string | undefined;
    message?: string | undefined;
    locale?: Locale | undefined;
    sourcePage?: string | undefined;
}
export interface LeadFilterQuery {
    status?: LeadStatus | undefined;
    locale?: Locale | undefined;
    webhookStatus?: WebhookSyncStatus | undefined;
    q?: string | undefined;
}
export interface UpdateLeadInput {
    status?: LeadStatus | undefined;
    adminNotes?: string | undefined;
}
export interface WebhookTestResult {
    ok: boolean;
    statusCode: number | null;
    latencyMs: number;
    error: string | null;
}
export type AnalyticsEventType = 'pageview' | 'conversion';
export type DeviceClass = 'mobile' | 'tablet' | 'desktop';
export interface AnalyticsTopPage {
    path: string;
    views: number;
    enViews: number;
    arViews: number;
    avgDurationSec: number;
    avgScrollPct: number;
}
export interface AnalyticsDailyPoint {
    date: string;
    pageviews: number;
    conversions: number;
    enViews: number;
    arViews: number;
}
export interface AnalyticsSectionMetric {
    sectionKey: string;
    sectionLabel: string;
    path: string;
    reads: number;
    avgDwellSec: number;
}
export interface AnalyticsCountryMetric {
    countryCode: string;
    countryName: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsDeviceMetric {
    device: DeviceClass;
    visits: number;
    sharePct: number;
}
export interface AnalyticsReferrerMetric {
    source: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsClickMetric {
    label: string;
    targetHref: string;
    path: string;
    clicks: number;
}
export interface AnalyticsBeaconSectionInput {
    key: string;
    label: string;
    dwellMs: number;
}
export interface AnalyticsBeaconClickInput {
    label: string;
    href: string;
}
export interface AnalyticsBeaconInput {
    visitId: string;
    sessionId: string;
    path: string;
    locale: Locale;
    durationMs: number;
    maxScrollPct: number;
    timezone?: string | undefined;
    utmSource?: string | undefined;
    referrerHost?: string | undefined;
    sections?: AnalyticsBeaconSectionInput[] | undefined;
    clicks?: AnalyticsBeaconClickInput[] | undefined;
}
export interface AnalyticsSummary {
    totals: {
        pageviews: number;
        conversions: number;
        conversionRate: number;
        enViews: number;
        arViews: number;
        uniqueSessions: number;
        avgVisitSec: number;
        avgScrollPct: number;
        pagesPerSession: number;
        bounceRatePct: number;
    };
    localeSplit: {
        enPct: number;
        arPct: number;
    };
    topPages: AnalyticsTopPage[];
    dailySeries: AnalyticsDailyPoint[];
    topSections: AnalyticsSectionMetric[];
    topCountries: AnalyticsCountryMetric[];
    deviceBreakdown: AnalyticsDeviceMetric[];
    topReferrers: AnalyticsReferrerMetric[];
    topClicks: AnalyticsClickMetric[];
}
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    constructor(statusCode: number, message: string, code?: string);
}
export interface ApiErrorResponse {
    ok: false;
    error: string;
    code?: string | undefined;
}
//# sourceMappingURL=cms.d.ts.map