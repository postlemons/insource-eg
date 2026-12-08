import type { NextFunction, Request, Response } from 'express';
import type { Locale } from '../types/cms';
export declare function detectLocaleFromPath(pathname: string): Locale;
export declare function stripLocalePrefix(pathname: string): string;
export declare function buildLocalizedPath(unprefixedPath: string, locale: Locale): string;
export declare function sanitizeRelativeRedirect(raw: unknown): string;
export declare function detectPreferredLocaleFromHeader(acceptLanguage: string | string[] | undefined): Locale | null;
export declare function localeAndLocalsMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function analyticsPageviewMiddleware(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=locale.d.ts.map