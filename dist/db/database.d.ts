import type { Collection, Db } from 'mongodb';
import type { AnalyticsEventType, BlogPostStatus, BotCategory, DeviceClass, LeadStatus, Locale, WebhookSyncStatus } from '../types/cms';
export interface AdminSessionDoc {
    tokenHash: string;
    username: string;
    csrfToken: string;
    createdAt: string;
    expiresAt: string;
    expiresAtDate: Date;
}
export interface SiteSettingDoc {
    key: string;
    value: string;
    updatedAt: string;
}
export interface CmsOverrideDoc {
    locale: Locale;
    sectionKey: string;
    content: Record<string, unknown>;
    updatedAt: string;
}
export interface BlogPostDoc {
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
export interface ContactLeadDoc {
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
    isSpam?: boolean | undefined;
    spamScore?: number | undefined;
    spamReasons?: string[] | undefined;
    spamReviewedByAdmin?: boolean | undefined;
    webhookStatus: WebhookSyncStatus;
    webhookAttempts: number;
    webhookLastAttemptAt: string | null;
    webhookLastStatusCode: number | null;
    webhookLastError: string | null;
    webhookSyncedAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface AnalyticsEventDoc {
    eventType: AnalyticsEventType;
    path: string;
    locale: Locale;
    platform: string;
    referrerHost: string;
    utmSource: string;
    deviceClass: DeviceClass;
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    countryCode: string;
    isBot: boolean;
    botScore: number;
    botCategory: BotCategory;
    botSignals: string[];
    ipHash: string;
    fingerprintHash: string;
    userAgent: string;
    acceptLanguage: string;
    secChUa: string;
    createdAt: string;
}
export interface AnalyticsVisitDoc {
    visitId: string;
    sessionId: string;
    fingerprintHash: string;
    ipHash: string;
    path: string;
    locale: Locale;
    platform: string;
    deviceClass: DeviceClass;
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    countryCode: string;
    referrerHost: string;
    utmSource: string;
    screenRes: string;
    viewportRes: string;
    colorDepth: number | null;
    pixelRatio: number;
    cpuCores: number | null;
    deviceMemoryGb: number | null;
    touchPoints: number | null;
    language: string;
    languages: string;
    platformHint: string;
    colorScheme: string;
    reducedMotion: boolean;
    cookiesEnabled: boolean;
    doNotTrack: string;
    connectionType: string;
    timezone: string;
    webglRenderer: string;
    canvasHash: string;
    webdriver: boolean;
    outerWidthZero: boolean;
    interactionCount: number;
    isBot: boolean;
    botScore: number;
    botCategory: BotCategory;
    botSignals: string[];
    userAgent: string;
    durationMs: number;
    maxScrollPct: number;
    createdAt: string;
    updatedAt: string;
}
export interface AnalyticsSectionReadDoc {
    visitId: string;
    path: string;
    sectionKey: string;
    sectionLabel: string;
    locale: Locale;
    dwellMs: number;
    createdAt: string;
    updatedAt: string;
}
export interface AnalyticsClickDoc {
    visitId: string;
    path: string;
    locale: Locale;
    targetHref: string;
    label: string;
    createdAt: string;
}
export interface MongoCollections {
    adminSessions: Collection<AdminSessionDoc>;
    siteSettings: Collection<SiteSettingDoc>;
    cmsOverrides: Collection<CmsOverrideDoc>;
    blogPosts: Collection<BlogPostDoc>;
    contactLeads: Collection<ContactLeadDoc>;
    analyticsEvents: Collection<AnalyticsEventDoc>;
    analyticsVisits: Collection<AnalyticsVisitDoc>;
    analyticsSectionReads: Collection<AnalyticsSectionReadDoc>;
    analyticsClicks: Collection<AnalyticsClickDoc>;
}
export declare function getMongoUri(): string;
export declare function getMongoDbName(): string;
export declare function initDatabase(): Promise<Db>;
export declare function getDb(): Db;
export declare function getCollections(): MongoCollections;
export declare function getPersistedSessionSecret(): string;
export declare function verifyDbHealthy(timeoutMs?: number): Promise<boolean>;
export declare function closeDb(): Promise<void>;
//# sourceMappingURL=database.d.ts.map