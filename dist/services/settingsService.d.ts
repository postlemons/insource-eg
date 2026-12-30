import type { AnalyticsConfig, SiteSettings, SiteSettingsPublicDto, UpdateSiteSettingsInput } from '../types/cms';
export declare const DEFAULT_LOGIN_MAX_ATTEMPTS = 5;
export declare const DEFAULT_LOGIN_WINDOW_MINUTES = 15;
export declare const DEFAULT_LOGIN_BLOCK_MINUTES = 30;
export declare function validateWebhookUrl(raw: string): string;
export declare function isValidWebhookUrl(raw: string): boolean;
export declare function validateUmamiScriptUrl(raw: string): string;
export declare function getSiteSettings(): Promise<SiteSettings>;
export declare function getSiteSettingsPublic(): Promise<SiteSettingsPublicDto>;
export declare function cacheGoogleSheetMetadata(title: string): Promise<void>;
export declare function appendSpamBlockedDomain(domain: string): Promise<boolean>;
export declare function updateSiteSettings(input: UpdateSiteSettingsInput): Promise<SiteSettingsPublicDto>;
export declare function getAnalyticsConfig(): Promise<AnalyticsConfig>;
//# sourceMappingURL=settingsService.d.ts.map