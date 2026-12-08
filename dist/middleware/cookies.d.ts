import type { NextFunction, Request, Response } from 'express';
export declare function parseCookies(cookieHeader: string | undefined): Record<string, string>;
export declare function cookieParserMiddleware(req: Request, _res: Response, next: NextFunction): void;
//# sourceMappingURL=cookies.d.ts.map