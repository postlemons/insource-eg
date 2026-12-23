import type { Express } from 'express';
export interface DevLiveReloadOptions {
    readonly viewsDir: string;
    readonly publicDir: string;
}
export interface DevLiveReloadHandle {
    readonly close: () => void;
}
/**
 * Zero-dependency Server-Sent Events (SSE) live-reload endpoint (`/__dev/reload`)
 * used exclusively during local development (`NODE_ENV !== 'production'` and
 * `ENABLE_LIVE_RELOAD=1`). Watches EJS templates, compiled CSS, and client JS,
 * and cleans up all open sockets immediately on shutdown so `tsx watch` restarts
 * without delay.
 */
export declare function attachDevLiveReload(app: Express, options: DevLiveReloadOptions): DevLiveReloadHandle;
//# sourceMappingURL=devLiveReload.d.ts.map