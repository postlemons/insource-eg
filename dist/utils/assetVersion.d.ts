export type AssetUrlResolver = (publicPath: string) => string;
/**
 * Resolves a numeric file-mtime cache-busting query string (`?v=<mtimeMs>`) for
 * static assets under `public/`.
 * - In production, mtime lookups are memoized in memory (zero per-request I/O).
 * - In development, stats are read fresh so rebuilt CSS and edited JS bust
 *   browser caches immediately on every request.
 */
export declare function createAssetUrlHelper(publicDir: string, isProduction: boolean): AssetUrlResolver;
//# sourceMappingURL=assetVersion.d.ts.map