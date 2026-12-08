import type { AnalyticsConfig, SiteSettings, SiteSettingsPublicDto, UpdateSiteSettingsInput } from '../types/cms';
export declare function validateWebhookUrl(raw: string): string;
export declare function isValidWebhookUrl(raw: string): boolean;
export declare function validateUmamiScriptUrl(raw: string): string;
export declare function getSiteSettings(): SiteSettings;
export declare function getSiteSettingsPublic(): SiteSettingsPublicDto;
export declare function updateSiteSettings(input: UpdateSiteSettingsInput): SiteSettingsPublicDto;
export declare function getAnalyticsConfig(): AnalyticsConfig;
//# sourceMappingURL=settingsService.d.ts.map