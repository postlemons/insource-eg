"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAssetUrlHelper = createAssetUrlHelper;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
/**
 * Resolves a numeric file-mtime cache-busting query string (`?v=<mtimeMs>`) for
 * static assets under `public/`.
 * - In production, mtime lookups are memoized in memory (zero per-request I/O).
 * - In development, stats are read fresh so rebuilt CSS and edited JS bust
 *   browser caches immediately on every request.
 */
function createAssetUrlHelper(publicDir, isProduction) {
    const resolvedPublicDir = node_path_1.default.resolve(publicDir);
    const versionCache = new Map();
    const readVersion = (normalizedPath) => {
        if (isProduction) {
            const cached = versionCache.get(normalizedPath);
            if (cached !== undefined) {
                return cached;
            }
        }
        const relativePath = normalizedPath.replace(/^\/+/, '');
        const fullPath = node_path_1.default.resolve(resolvedPublicDir, relativePath);
        if (!fullPath.startsWith(`${resolvedPublicDir}${node_path_1.default.sep}`)) {
            return '1';
        }
        let version = '1';
        try {
            const stat = node_fs_1.default.statSync(fullPath);
            if (stat.isFile() && Number.isFinite(stat.mtimeMs) && stat.mtimeMs > 0) {
                version = String(Math.floor(stat.mtimeMs));
            }
        }
        catch {
            version = '1';
        }
        if (isProduction) {
            versionCache.set(normalizedPath, version);
        }
        return version;
    };
    return (publicPath) => {
        const cleanPath = publicPath.split('?')[0] || '';
        const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        const version = readVersion(normalizedPath);
        return `${normalizedPath}?v=${version}`;
    };
}
//# sourceMappingURL=assetVersion.js.map