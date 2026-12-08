import { Router } from 'express';
import type { Express, Request, Response } from 'express';
import type { Locale } from '../types/cms';
export declare function sitemapHandler(_req: Request, res: Response): Promise<void>;
export declare function robotsHandler(_req: Request, res: Response): void;
export declare function langSwitchHandler(req: Request, res: Response): void;
export declare function registerOgBannerRoutes(app: Express, ogDir: string): void;
export declare function createPublicRouter(locale: Locale): Router;
//# sourceMappingURL=public.d.ts.map