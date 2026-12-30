import type { NextFunction, Request, Response } from 'express';
import type { AdminSession } from '../types/cms';
export declare const ADMIN_BASE_PATH = "/analytics/manage";
export declare const ADMIN_LOGIN_PATH = "/analytics/manage/login";
export declare const ADMIN_COOKIE_NAME = "insource_admin_session";
export declare const SESSION_TTL_MS: number;
export declare function getExpectedAdminUsername(): string;
export declare function verifyAdminCredentials(username: string, password: string): boolean;
export declare function getSessionSecret(): string;
export declare function createAdminSession(username: string): Promise<AdminSession & {
    cookieValue: string;
}>;
export declare function setSessionCookie(req: Request, res: Response, cookieValue: string): void;
export declare function clearSessionCookie(req: Request, res: Response): void;
export declare function resolveSessionFromRequest(req: Request): Promise<AdminSession | null>;
export declare function deleteSessionByTokenHash(tokenHash: string): Promise<void>;
export declare function extractCsrfCandidate(req: Request): string | undefined;
export declare function verifyCsrfToken(session: AdminSession, candidate: string | undefined): boolean;
export declare function requireAdminCsrf(req: Request, res: Response, next: NextFunction): void;
export declare function checkLoginRateLimit(ip: string): {
    allowed: boolean;
    retryAfterSec: number;
};
export declare function recordFailedLogin(ip: string): void;
export declare function clearFailedLogins(ip: string): void;
export declare function loginRateLimitMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function adminSecurityHeaders(_req: Request, res: Response, next: NextFunction): void;
export declare function requireAdminHtml(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function requireAdminApi(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=auth.d.ts.map