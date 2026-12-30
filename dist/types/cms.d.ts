export type Locale = 'en' | 'ar';
export type TextDir = 'ltr' | 'rtl';
export type ThemeName = 'insource-dark' | 'winter';
export declare const LOCALES: readonly Locale[];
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
export declare const SITE_SETTING_KEYS: readonly ['webhook_url', 'webhook_secret', 'webhook_provider', 'webhook_events', 'webhook_chat_id', 'google_sheet_url', 'google_sheet_id', 'google_sheet_tab', 'google_sheet_title', 'google_sa_email', 'google_sa_private_key_enc', 'umami_website_id', 'umami_script_url', 'ga4_measurement_id', 'spam_sensitivity', 'spam_blocked_keywords', 'spam_blocked_domains', 'spam_allowed_domains', 'login_max_attempts', 'login_window_minutes', 'login_block_minutes'];
export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];
export type GoogleServiceAccountSource = 'env' | 'db' | 'none';
export declare const SPAM_SENSITIVITIES: readonly ['relaxed', 'balanced', 'strict'];
export type SpamSensitivity = (typeof SPAM_SENSITIVITIES)[number];
export declare const WEBHOOK_PROVIDERS: readonly ['custom', 'discord', 'slack', 'teams', 'telegram'];
export type WebhookProvider = (typeof WEBHOOK_PROVIDERS)[number];
export declare const WEBHOOK_EVENT_TYPES: readonly ['lead.created', 'form.blocked', 'auth.login_failed', 'auth.ip_blocked', 'auth.login_success'];
export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];
export interface WebhookChannel {
    id: string;
    name: string;
    provider: WebhookProvider;
    url: string;
    secret: string;
    chatId: string;
    enabled: boolean;
    events: WebhookEventType[];
    lastStatus: 'never' | 'ok' | 'failed';
    lastStatusCode: number | null;
    lastError: string | null;
    lastTriggeredAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface WebhookChannelPublicDto {
    id: string;
    name: string;
    provider: WebhookProvider;
    url: string;
    secretSet: boolean;
    chatId: string;
    enabled: boolean;
    events: WebhookEventType[];
    lastStatus: 'never' | 'ok' | 'failed';
    lastStatusCode: number | null;
    lastError: string | null;
    lastTriggeredAt: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface CreateWebhookChannelInput {
    name: string;
    provider?: WebhookProvider | 'auto' | undefined;
    url: string;
    secret?: string | undefined;
    chatId?: string | undefined;
    enabled?: boolean | undefined;
    events?: WebhookEventType[] | undefined;
}
export interface UpdateWebhookChannelInput {
    name?: string | undefined;
    provider?: WebhookProvider | 'auto' | undefined;
    url?: string | undefined;
    secret?: string | undefined;
    clearSecret?: boolean | undefined;
    chatId?: string | undefined;
    enabled?: boolean | undefined;
    events?: WebhookEventType[] | undefined;
}
export interface SiteSettings {
    webhookUrl: string;
    webhookSecret: string;
    webhookProvider: WebhookProvider;
    webhookEvents: WebhookEventType[];
    webhookChatId: string;
    googleSheetUrl: string;
    googleSheetId: string;
    googleSheetTab: string;
    googleSheetTitle: string;
    googleSaEmail: string;
    googleSaPrivateKeyEnc: string;
    umamiWebsiteId: string;
    umamiScriptUrl: string;
    ga4MeasurementId: string;
    spamSensitivity: SpamSensitivity;
    spamBlockedKeywords: string;
    spamBlockedDomains: string;
    spamAllowedDomains: string;
    loginMaxAttempts: number;
    loginWindowMinutes: number;
    loginBlockMinutes: number;
}
export interface SiteSettingsPublicDto {
    webhookUrl: string;
    webhookSecretSet: boolean;
    webhookProvider: WebhookProvider;
    webhookEvents: WebhookEventType[];
    webhookChatId: string;
    googleSheetUrl: string;
    googleSheetId: string;
    googleSheetTab: string;
    googleSheetTitle: string;
    googleServiceAccountEmail: string;
    googleServiceAccountConfigured: boolean;
    googleServiceAccountSource: GoogleServiceAccountSource;
    umamiWebsiteId: string;
    umamiScriptUrl: string;
    ga4MeasurementId: string;
    spamSensitivity: SpamSensitivity;
    spamBlockedKeywords: string;
    spamBlockedDomains: string;
    spamAllowedDomains: string;
    loginMaxAttempts: number;
    loginWindowMinutes: number;
    loginBlockMinutes: number;
}
export interface UpdateSiteSettingsInput {
    webhookUrl?: string | undefined;
    webhookSecret?: string | undefined;
    webhookProvider?: WebhookProvider | 'auto' | undefined;
    webhookEvents?: WebhookEventType[] | undefined;
    webhookChatId?: string | undefined;
    googleSheetUrl?: string | undefined;
    googleSheetTab?: string | undefined;
    googleServiceAccountJson?: string | undefined;
    clearGoogleServiceAccount?: boolean | undefined;
    umamiWebsiteId?: string | undefined;
    umamiScriptUrl?: string | undefined;
    ga4MeasurementId?: string | undefined;
    spamSensitivity?: SpamSensitivity | undefined;
    spamBlockedKeywords?: string | undefined;
    spamBlockedDomains?: string | undefined;
    spamAllowedDomains?: string | undefined;
    loginMaxAttempts?: number | undefined;
    loginWindowMinutes?: number | undefined;
    loginBlockMinutes?: number | undefined;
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
export interface BuiltinImageItem {
    filename: string;
    url: string;
    sizeBytes: number;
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
export declare const LEAD_STATUSES: readonly ['New', 'Replied', 'Archived', 'Spam'];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export declare const WEBHOOK_SYNC_STATUSES: readonly ['not_configured', 'pending', 'synced', 'failed', 'skipped_spam'];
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
    isSpam: boolean;
    spamScore: number;
    spamReasons: string[];
    spamReviewedByAdmin: boolean;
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
export interface LeadSpamSignals {
    honeypotValue?: string | undefined;
    formToken?: string | undefined;
    clientIp?: string | undefined;
    userAgent?: string | undefined;
}
export interface SpamEvaluationResult {
    isSpam: boolean;
    score: number;
    threshold: number;
    sensitivity: SpamSensitivity;
    reasons: string[];
}
export interface SpamBulkScanResult {
    scanned: number;
    flagged: number;
    alreadySpam: number;
    skippedReviewed: number;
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
    markNotSpam?: boolean | undefined;
    markAsSpam?: boolean | undefined;
    blockSenderDomain?: boolean | undefined;
}
export interface WebhookTestResult {
    ok: boolean;
    statusCode: number | null;
    latencyMs: number;
    error: string | null;
    provider?: WebhookProvider | undefined;
    message?: string | undefined;
}
export interface GoogleSheetTestResult {
    ok: boolean;
    statusCode: number | null;
    latencyMs: number;
    spreadsheetTitle: string | null;
    tabName: string | null;
    headersInitialized: boolean;
    error: string | null;
}
export interface BulkLeadSyncResult {
    total: number;
    synced: number;
    failed: number;
}
export type AnalyticsEventType = 'pageview' | 'conversion';
export type DeviceClass = 'mobile' | 'tablet' | 'desktop' | 'bot';
export type BotCategory = 'human' | 'verified_crawler' | 'ai_crawler' | 'suspected_bot';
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
    botViews: number;
    humanViews: number;
    avgScrollPct: number;
}
export interface AnalyticsPeriodComparison {
    days: number;
    prevPageviews: number;
    pageviewsDelta: number;
    pageviewsDeltaPct: number | null;
    prevHumanViews: number;
    humanViewsDelta: number;
    humanViewsDeltaPct: number | null;
    prevUniqueSessions: number;
    uniqueSessionsDelta: number;
    uniqueSessionsDeltaPct: number | null;
    prevConversions: number;
    conversionsDelta: number;
    conversionsDeltaPct: number | null;
    prevAvgScrollPct: number;
    avgScrollDelta: number;
}
export interface AnalyticsFunnelStage {
    key: string;
    label: string;
    count: number;
    conversionFromPrevPct: number;
    dropOffPct: number;
    shareOfTotalPct: number;
}
export interface AnalyticsWeekdayPoint {
    day: string;
    views: number;
    sessions: number;
    conversions: number;
}
export interface AnalyticsInsightItem {
    badge: string;
    headline: string;
    metric: string;
    body: string;
    tone: 'positive' | 'neutral' | 'attention';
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
export interface AnalyticsPlatformMetric {
    platform: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsBrowserMetric {
    browser: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsOsMetric {
    os: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsBotBreakdownMetric {
    category: BotCategory;
    label: string;
    visits: number;
    sharePct: number;
}
export interface AnalyticsBotAgentMetric {
    agent: string;
    category: BotCategory;
    visits: number;
    avgScore: number;
}
export interface AnalyticsFingerprintRecord {
    visitId: string;
    fingerprintHash: string;
    path: string;
    locale: Locale;
    platform: string;
    countryCode: string;
    countryName: string;
    deviceClass: DeviceClass;
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    screenRes: string;
    viewportRes: string;
    pixelRatio: number;
    cpuCores: number | null;
    deviceMemoryGb: number | null;
    touchPoints: number | null;
    colorScheme: string;
    timezone: string;
    language: string;
    connectionType: string;
    webglRenderer: string;
    isBot: boolean;
    botScore: number;
    botCategory: BotCategory;
    botSignals: string[];
    durationSec: number;
    maxScrollPct: number;
    userAgent: string;
    createdAt: string;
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
export interface AnalyticsClientFingerprintInput {
    fingerprintHash?: string | undefined;
    screenRes?: string | undefined;
    viewportRes?: string | undefined;
    colorDepth?: number | undefined;
    pixelRatio?: number | undefined;
    cpuCores?: number | undefined;
    deviceMemoryGb?: number | undefined;
    touchPoints?: number | undefined;
    language?: string | undefined;
    languages?: string | undefined;
    platformHint?: string | undefined;
    colorScheme?: string | undefined;
    reducedMotion?: boolean | undefined;
    cookiesEnabled?: boolean | undefined;
    doNotTrack?: string | undefined;
    connectionType?: string | undefined;
    webglRenderer?: string | undefined;
    canvasHash?: string | undefined;
    webdriver?: boolean | undefined;
    outerWidthZero?: boolean | undefined;
    interactionCount?: number | undefined;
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
    fingerprint?: AnalyticsClientFingerprintInput | undefined;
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
        uniqueFingerprints: number;
        avgVisitSec: number;
        avgScrollPct: number;
        pagesPerSession: number;
        bounceRatePct: number;
        humanViews: number;
        suspectedBots: number;
        verifiedCrawlers: number;
        aiCrawlers: number;
        botRatePct: number;
    };
    localeSplit: {
        enPct: number;
        arPct: number;
    };
    comparison: AnalyticsPeriodComparison;
    funnel: AnalyticsFunnelStage[];
    weekdayDistribution: AnalyticsWeekdayPoint[];
    peakViewsDay: string;
    peakConversionsDay: string;
    insights: AnalyticsInsightItem[];
    topPages: AnalyticsTopPage[];
    dailySeries: AnalyticsDailyPoint[];
    topSections: AnalyticsSectionMetric[];
    topCountries: AnalyticsCountryMetric[];
    deviceBreakdown: AnalyticsDeviceMetric[];
    topPlatforms: AnalyticsPlatformMetric[];
    topBrowsers: AnalyticsBrowserMetric[];
    topOperatingSystems: AnalyticsOsMetric[];
    botBreakdown: AnalyticsBotBreakdownMetric[];
    topBotAgents: AnalyticsBotAgentMetric[];
    recentFingerprints: AnalyticsFingerprintRecord[];
    topReferrers: AnalyticsReferrerMetric[];
    topClicks: AnalyticsClickMetric[];
}
export declare const SECURITY_ALERT_TYPES: readonly ['form_blocked', 'login_failed', 'login_success', 'ip_blocked', 'ip_unblocked'];
export type SecurityAlertType = (typeof SECURITY_ALERT_TYPES)[number];
export declare const SECURITY_ALERT_SEVERITIES: readonly ['info', 'warning', 'critical'];
export type SecurityAlertSeverity = (typeof SECURITY_ALERT_SEVERITIES)[number];
export interface ClientFingerprintPayload {
    tz?: string | undefined;
    lang?: string | undefined;
    screen?: string | undefined;
    viewport?: string | undefined;
    cores?: number | undefined;
    mem?: number | undefined;
    platform?: string | undefined;
    webgl?: string | undefined;
    canvasHash?: string | undefined;
    webdriver?: boolean | undefined;
}
export interface SecurityAlertRecord {
    id: string;
    eventType: SecurityAlertType;
    severity: SecurityAlertSeverity;
    title: string;
    summary: string;
    actor: string;
    targetPath: string;
    ip: string;
    ipHash: string;
    fingerprintHash: string;
    countryCode: string;
    countryName: string;
    timezone: string;
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    deviceClass: DeviceClass;
    screenRes: string;
    webglRenderer: string;
    userAgent: string;
    riskScore: number;
    reasons: string[];
    metadata: Record<string, string | number | boolean | null>;
    webhookNotified: boolean;
    createdAt: string;
}
export interface BlockedIpRecord {
    ip: string;
    reason: string;
    source: 'auto_login_bruteforce' | 'manual';
    failedAttempts: number;
    fingerprintHash: string;
    countryCode: string;
    countryName: string;
    browser: string;
    os: string;
    blockedAt: string;
    blockedUntil: string | null;
    blockedBy: string;
    active: boolean;
    remainingSec: number | null;
}
export interface SecurityAlertsFilterQuery {
    eventType?: SecurityAlertType | '' | undefined;
    country?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
    range?: string | undefined;
    q?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
}
export interface SecurityAlertsPageResult {
    alerts: SecurityAlertRecord[];
    blockedIps: BlockedIpRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    counts: {
        total: number;
        formBlocked: number;
        loginFailed: number;
        loginSuccess: number;
        ipBlocked: number;
        activeIpBlocks: number;
    };
    facets: {
        countries: Array<{
            code: string;
            name: string;
            count: number;
        }>;
    };
}
export interface TrafficVisitRecord {
    visitId: string;
    sessionId: string;
    fingerprintHash: string;
    ipHash: string;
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
    countryName: string;
    timezone: string;
    screenRes: string;
    viewportRes: string;
    pixelRatio: number;
    cpuCores: number | null;
    deviceMemoryGb: number | null;
    touchPoints: number | null;
    languages: string;
    webglRenderer: string;
    canvasHash: string;
    webdriver: boolean;
    interactionCount: number;
    jsVerified: boolean;
    isBot: boolean;
    botScore: number;
    botCategory: BotCategory;
    botSignals: string[];
    userAgent: string;
    durationSec: number;
    maxScrollPct: number;
    createdAt: string;
    lastSeenAt: string;
}
export interface TrafficFilterQuery {
    range?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
    country?: string | undefined;
    botCategory?: BotCategory | '' | undefined;
    device?: DeviceClass | '' | undefined;
    platform?: string | undefined;
    locale?: Locale | '' | undefined;
    browser?: string | undefined;
    os?: string | undefined;
    js?: 'verified' | 'no_js' | 'engaged' | '' | undefined;
    q?: string | undefined;
    sort?: 'newest' | 'risk_desc' | 'duration_desc' | 'scroll_desc' | undefined;
    page?: number | undefined;
    limit?: number | undefined;
}
export interface TrafficInspectorResult {
    visits: TrafficVisitRecord[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    stats: {
        totalVisits: number;
        uniqueFingerprints: number;
        humanVisits: number;
        humanPct: number;
        botVisits: number;
        jsVerifiedPct: number;
        avgDurationSec: number;
        avgScrollPct: number;
    };
    facets: {
        countries: Array<{
            code: string;
            name: string;
            count: number;
        }>;
        platforms: string[];
        browsers: string[];
        operatingSystems: string[];
    };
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