"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBuiltinImages = listBuiltinImages;
exports.validateStaticOrExternalImageUrl = validateStaticOrExternalImageUrl;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const IMAGE_EXT_REGEX = /\.(?:webp|png|jpe?g|gif)$/i;
/**
 * Read-only scan of static images already committed under `public/images/`
 * (including `public/images/editorial/`). Performs zero filesystem writes.
 */
function listBuiltinImages() {
    const publicImagesDir = node_path_1.default.resolve(process.cwd(), 'public/images');
    if (!node_fs_1.default.existsSync(publicImagesDir)) {
        return [];
    }
    const items = [];
    const scanDir = (dirPath, urlPrefix) => {
        let entries;
        try {
            entries = node_fs_1.default.readdirSync(dirPath, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const entry of entries) {
            if (!entry.isFile() || !IMAGE_EXT_REGEX.test(entry.name)) {
                continue;
            }
            const fullPath = node_path_1.default.join(dirPath, entry.name);
            try {
                const stat = node_fs_1.default.statSync(fullPath);
                items.push({
                    filename: urlPrefix ? `${urlPrefix}/${entry.name}` : entry.name,
                    url: urlPrefix ? `/images/${urlPrefix}/${entry.name}` : `/images/${entry.name}`,
                    sizeBytes: stat.size,
                });
            }
            catch {
                // Ignore unreadable static entry
            }
        }
    };
    scanDir(publicImagesDir, '');
    const editorialDir = node_path_1.default.join(publicImagesDir, 'editorial');
    if (node_fs_1.default.existsSync(editorialDir)) {
        scanDir(editorialDir, 'editorial');
    }
    return items.sort((a, b) => a.filename.localeCompare(b.filename));
}
/**
 * Validates that an image reference is either a safe local static path under `/images/`
 * or a valid external `http://` / `https://` URL. Custom `/uploads/` paths are disabled.
 */
function validateStaticOrExternalImageUrl(raw, fieldName) {
    const trimmed = raw.trim();
    if (!trimmed) {
        return '';
    }
    if (/[\r\n\0]/.test(trimmed)) {
        throw new Error(`Image path for ${fieldName} contains forbidden control characters.`);
    }
    if (trimmed.startsWith('/images/')) {
        if (trimmed.includes('..') || trimmed.includes('//') || trimmed.includes('\\')) {
            throw new Error(`Invalid local image path for ${fieldName}.`);
        }
        return trimmed;
    }
    if (/^https?:\/\//i.test(trimmed)) {
        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                return parsed.toString();
            }
        }
        catch {
            // Fall through to throw
        }
    }
    throw new Error(`Image for ${fieldName} must be a static /images/... path or a valid https:// URL.`);
}
//# sourceMappingURL=builtinImages.js.map