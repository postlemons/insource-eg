import type { Request } from 'express';
import type { AnalyticsBeaconInput, AnalyticsEventType, AnalyticsSummary, DeviceClass, Locale } from '../types/cms';
export declare function getCountryName(code: string): string;
export declare function shouldTrackPath(pathname: string): boolean;
export declare function classifyDevice(userAgent: string | undefined): DeviceClass;
export declare function extractReferrerHost(referer: string | undefined): string;
export declare function resolveCountryCode(req: Request, clientTimezone?: string): string;
export declare function recordEvent(eventType: AnalyticsEventType, pagePath: string, locale: Locale, referrerHost?: string, deviceClass?: DeviceClass, countryCode?: string, utmSource?: string): void;
export declare function trackPublicPageview(req: Request, locale: Locale, pagePath?: string): void;
export declare function parseBeaconPayload(raw: unknown): AnalyticsBeaconInput | null;
export declare function recordEngagementBeacon(req: Request, rawBody: unknown): boolean;
export declare function getAnalyticsSummary(daysInput?: number): AnalyticsSummary;
//# sourceMappingURL=analyticsService.d.ts.map