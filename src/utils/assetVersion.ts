import fs from 'node:fs';
import path from 'node:path';

export type AssetUrlResolver = (publicPath: string) => string;

/**
 * Resolves a numeric file-mtime cache-busting query string (`?v=<mtimeMs>`) for
 * static assets under `public/`.
 * - In production, mtime lookups are memoized in memory (zero per-request I/O).
 * - In development, stats are read fresh so rebuilt CSS and edited JS bust
 *   browser caches immediately on every request.
 */
export function createAssetUrlHelper(publicDir: string, isProduction: boolean): AssetUrlResolver {
  const resolvedPublicDir = path.resolve(publicDir);
  const versionCache = new Map<string, string>();

  const readVersion = (normalizedPath: string): string => {
    if (isProduction) {
      const cached = versionCache.get(normalizedPath);
      if (cached !== undefined) {
        return cached;
      }
    }

    const relativePath = normalizedPath.replace(/^\/+/, '');
    const fullPath = path.resolve(resolvedPublicDir, relativePath);
    if (!fullPath.startsWith(`${resolvedPublicDir}${path.sep}`)) {
      return '1';
    }

    let version = '1';
    try {
      const stat = fs.statSync(fullPath);
      if (stat.isFile() && Number.isFinite(stat.mtimeMs) && stat.mtimeMs > 0) {
        version = String(Math.floor(stat.mtimeMs));
      }
    } catch {
      version = '1';
    }

    if (isProduction) {
      versionCache.set(normalizedPath, version);
    }
    return version;
  };

  return (publicPath: string): string => {
    const cleanPath = publicPath.split('?')[0] || '';
    const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    const version = readVersion(normalizedPath);
    return `${normalizedPath}?v=${version}`;
  };
}
