import type { Request } from 'express';
import type { BlockedIpRecord, ClientFingerprintPayload, ContactLead, DeviceClass, SecurityAlertRecord, SecurityAlertsFilterQuery, SecurityAlertsPageResult } from '../types/cms';
export declare function normalizeClientIp(rawIp: string | undefined): string;
export declare function getRequestClientIp(req: Request): string;
export declare function parseClientFingerprintPayload(raw: unknown): ClientFingerprintPayload | undefined;
export interface RequestSecurityContext {
    ip: string;
    ipHash: string;
    fingerprintHash: string;
    countryCode: string;
    timezone: string;
    browser: string;
    browserVersion: string;
    os: string;
    osVersion: string;
    deviceClass: DeviceClass;
    screenRes: string;
    webglRenderer: string;
    userAgent: string;
}
export declare function extractRequestSecurityContext(req: Request, rawClientFp?: unknown): RequestSecurityContext;
export declare function checkIpBlockStatus(rawIp: string): Promise<{
    blocked: boolean;
    retryAfterSec: number;
    blockedUntil: string | null;
    reason: string;
}>;
export declare function recordLoginFailureAndMaybeBlock(req: Request, attemptedUsername: string, rawClientFp?: unknown): Promise<{
    blocked: boolean;
    attemptCount: number;
    maxAttempts: number;
    retryAfterSec: number;
    blockedUntil: string | null;
}>;
export declare function recordLoginSuccess(req: Request, username: string, rawClientFp?: unknown): Promise<SecurityAlertRecord>;
export declare function recordBlockedFormAlert(params: {
    lead: ContactLead;
    req?: Request | undefined;
    rawClientFp?: unknown;
    clientIp?: string | undefined;
    userAgent?: string | undefined;
}): Promise<SecurityAlertRecord>;
export declare function blockIpManually(params: {
    ip: string;
    reason?: string | undefined;
    durationMinutes?: number | null | undefined;
    adminUsername: string;
    req?: Request | undefined;
}): Promise<BlockedIpRecord>;
export declare function unblockIp(rawIp: string, adminUsername: string): Promise<boolean>;
export declare function listActiveBlockedIps(): Promise<BlockedIpRecord[]>;
export declare function querySecurityAlerts(query?: SecurityAlertsFilterQuery): Promise<SecurityAlertsPageResult>;
//# sourceMappingURL=securityService.d.ts.map