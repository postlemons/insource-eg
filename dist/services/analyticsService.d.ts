import type { Request } from 'express';
import type { AnalyticsBeaconInput, AnalyticsClientFingerprintInput, AnalyticsEventType, AnalyticsSummary, BotCategory, DeviceClass, Locale, TrafficFilterQuery, TrafficInspectorResult } from '../types/cms';
export interface ParsedUserAgent {
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    deviceClass: DeviceClass;
    crawlerKind: 'none' | 'verified' | 'ai' | 'scraper' | 'headless';
    crawlerName: string;
}
export interface BotEvaluation {
    isBot: boolean;
    botScore: number;
    botCategory: BotCategory;
    botSignals: string[];
}
export interface RecordEventInput {
    eventType: AnalyticsEventType;
    pagePath: string;
    locale: Locale;
    referrerHost?: string | undefined;
    utmSource?: string | undefined;
    platform?: string | undefined;
    deviceClass?: DeviceClass | undefined;
    browser?: string | undefined;
    browserVersion?: string | undefined;
    os?: string | undefined;
    osVersion?: string | undefined;
    countryCode?: string | undefined;
    isBot?: boolean | undefined;
    botScore?: number | undefined;
    botCategory?: BotCategory | undefined;
    botSignals?: string[] | undefined;
    ipHash?: string | undefined;
    fingerprintHash?: string | undefined;
    userAgent?: string | undefined;
    acceptLanguage?: string | undefined;
    secChUa?: string | undefined;
}
export declare function getCountryName(code: string): string;
export declare function shouldTrackPath(pathname: string): boolean;
export declare function hashVisitorIp(req: Request): string;
export declare function computeServerFingerprintHash(ipHash: string, userAgent: string, acceptLanguage: string, secChUa: string): string;
export declare function parseUserAgent(userAgentRaw: string | undefined): ParsedUserAgent;
export declare function classifyDevice(userAgent: string | undefined): DeviceClass;
export declare function extractReferrerHost(referer: string | undefined): string;
export declare function detectPlatform(referrerHost: string, utmSource: string, userAgent: string): string;
export declare function evaluateBotSignals(req: Request, parsedUa: ParsedUserAgent, ipHash: string, clientFp?: AnalyticsClientFingerprintInput, engagement?: {
    durationMs: number;
    maxScrollPct: number;
}): BotEvaluation;
export declare function resolveCountryCode(req: Request, clientTimezone?: string): string;
export declare function recordEvent(input: RecordEventInput): Promise<void>;
export declare function trackPublicPageview(req: Request, locale: Locale, pagePath?: string): void;
export declare function parseBeaconPayload(raw: unknown): AnalyticsBeaconInput | null;
export declare function recordEngagementBeacon(req: Request, rawBody: unknown): Promise<boolean>;
export declare function getAnalyticsSummary(daysInput?: number): Promise<AnalyticsSummary>;
export declare function queryTrafficInspector(query?: TrafficFilterQuery): Promise<TrafficInspectorResult>;
export declare function exportTrafficInspectorCsv(query?: TrafficFilterQuery): Promise<string>;
//# sourceMappingURL=analyticsService.d.ts.map