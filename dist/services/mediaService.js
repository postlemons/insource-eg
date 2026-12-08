"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_MEDIA_BYTES = void 0;
exports.detectImageFormat = detectImageFormat;
exports.parseMultipartFormData = parseMultipartFormData;
exports.saveUploadedMedia = saveUploadedMedia;
exports.saveJsonBase64Media = saveJsonBase64Media;
exports.listMediaAssets = listMediaAssets;
exports.listBuiltinImages = listBuiltinImages;
exports.deleteMediaAsset = deleteMediaAsset;
const node_crypto_1 = __importDefault(require("node:crypto"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const database_1 = require("../db/database");
const cms_1 = require("../types/cms");
exports.MAX_MEDIA_BYTES = 5 * 1024 * 1024;
const BLOCKED_EXTENSIONS = new Set(['.svg', '.html', '.htm', '.xhtml', '.xml', '.js', '.mjs']);
function detectImageFormat(buf) {
    if (buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a) {
        return { mimeType: 'image/png', ext: 'png' };
    }
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
        return { mimeType: 'image/jpeg', ext: 'jpg' };
    }
    if (buf.length >= 6) {
        const header6 = buf.subarray(0, 6).toString('ascii');
        if (header6 === 'GIF87a' || header6 === 'GIF89a') {
            return { mimeType: 'image/gif', ext: 'gif' };
        }
    }
    if (buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP') {
        return { mimeType: 'image/webp', ext: 'webp' };
    }
    return null;
}
function parseMultipartFormData(body, contentTypeHeader) {
    if (!contentTypeHeader) {
        throw new cms_1.AppError(400, 'Missing Content-Type header.', 'INVALID_MULTIPART');
    }
    const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    const boundary = boundaryMatch?.[1] ?? boundaryMatch?.[2] ?? '';
    if (!boundary) {
        throw new cms_1.AppError(400, 'Missing multipart boundary.', 'INVALID_MULTIPART');
    }
    const boundaryBuf = Buffer.from(`--${boundary}`, 'latin1');
    const headerSep = Buffer.from('\r\n\r\n', 'latin1');
    const fields = {};
    const files = [];
    let cursor = body.indexOf(boundaryBuf, 0);
    if (cursor < 0) {
        throw new cms_1.AppError(400, 'Invalid multipart payload.', 'INVALID_MULTIPART');
    }
    while (cursor >= 0) {
        let partStart = cursor + boundaryBuf.length;
        if (partStart + 2 <= body.length && body[partStart] === 0x2d && body[partStart + 1] === 0x2d) {
            break;
        }
        if (partStart + 2 <= body.length && body[partStart] === 0x0d && body[partStart + 1] === 0x0a) {
            partStart += 2;
        }
        else if (partStart < body.length && body[partStart] === 0x0a) {
            partStart += 1;
        }
        const nextBoundary = body.indexOf(boundaryBuf, partStart);
        if (nextBoundary < 0) {
            break;
        }
        let partEnd = nextBoundary;
        if (partEnd >= 2 && body[partEnd - 2] === 0x0d && body[partEnd - 1] === 0x0a) {
            partEnd -= 2;
        }
        else if (partEnd >= 1 && body[partEnd - 1] === 0x0a) {
            partEnd -= 1;
        }
        const part = body.subarray(partStart, partEnd);
        const sepIdx = part.indexOf(headerSep);
        if (sepIdx >= 0) {
            const rawHeaders = part.subarray(0, sepIdx).toString('utf8');
            const payload = part.subarray(sepIdx + headerSep.length);
            const headerLines = rawHeaders.split(/\r?\n/);
            let disposition = '';
            let contentType = '';
            for (const line of headerLines) {
                const colonIdx = line.indexOf(':');
                if (colonIdx <= 0) {
                    continue;
                }
                const key = line.slice(0, colonIdx).trim().toLowerCase();
                const val = line.slice(colonIdx + 1).trim();
                if (key === 'content-disposition') {
                    disposition = val;
                }
                else if (key === 'content-type') {
                    contentType = val;
                }
            }
            const nameMatch = disposition.match(/name="([^"]+)"/i);
            const fieldName = nameMatch?.[1] ?? '';
            const filenameMatch = disposition.match(/filename="([^"]*)"/i);
            if (fieldName) {
                if (filenameMatch) {
                    const safeOriginal = node_path_1.default.basename(filenameMatch[1] || 'upload');
                    files.push({
                        fieldName,
                        originalName: safeOriginal,
                        declaredMimeType: contentType.split(';')[0]?.trim().toLowerCase() ?? '',
                        buffer: Buffer.from(payload),
                    });
                }
                else {
                    fields[fieldName] = payload.toString('utf8');
                }
            }
        }
        cursor = nextBoundary;
    }
    return { fields, files };
}
function mapMediaRow(row) {
    return {
        id: (0, database_1.readString)(row, 'id'),
        filename: (0, database_1.readString)(row, 'filename'),
        originalName: (0, database_1.readString)(row, 'original_name'),
        mimeType: (0, database_1.readEnum)(row, 'mime_type', cms_1.ALLOWED_MEDIA_MIMES, 'image/png'),
        sizeBytes: (0, database_1.readNumber)(row, 'size_bytes', 0),
        url: (0, database_1.readString)(row, 'url'),
        altEn: (0, database_1.readString)(row, 'alt_en'),
        altAr: (0, database_1.readString)(row, 'alt_ar'),
        createdAt: (0, database_1.readString)(row, 'created_at'),
    };
}
function normalizeDeclaredMime(raw) {
    if (!raw) {
        return '';
    }
    const clean = raw.split(';')[0]?.trim().toLowerCase() ?? '';
    if (clean === 'image/jpg') {
        return 'image/jpeg';
    }
    return clean;
}
async function saveUploadedMedia(params) {
    const safeOriginal = node_path_1.default.basename(params.originalName || 'upload').slice(0, 200);
    const ext = node_path_1.default.extname(safeOriginal).toLowerCase();
    const normalizedDeclared = normalizeDeclaredMime(params.declaredMimeType);
    if (BLOCKED_EXTENSIONS.has(ext)) {
        throw new cms_1.AppError(400, 'SVG, HTML, XML, and script uploads are not allowed.', 'UNSUPPORTED_MEDIA_TYPE');
    }
    if (normalizedDeclared.includes('svg') ||
        normalizedDeclared.includes('html') ||
        normalizedDeclared.includes('xml') ||
        normalizedDeclared.includes('javascript')) {
        throw new cms_1.AppError(400, 'SVG, HTML, XML, and script uploads are not allowed.', 'UNSUPPORTED_MEDIA_TYPE');
    }
    if (params.buffer.length === 0) {
        throw new cms_1.AppError(400, 'Uploaded file is empty.', 'EMPTY_FILE');
    }
    if (params.buffer.length > exports.MAX_MEDIA_BYTES) {
        throw new cms_1.AppError(400, 'Uploaded file exceeds the 5 MB limit.', 'FILE_TOO_LARGE');
    }
    const detected = detectImageFormat(params.buffer);
    if (!detected) {
        throw new cms_1.AppError(400, 'Invalid or unsupported image file. Only PNG, JPEG, WebP, and GIF images are allowed.', 'INVALID_IMAGE_BYTES');
    }
    if (normalizedDeclared &&
        normalizedDeclared !== 'application/octet-stream' &&
        normalizedDeclared !== detected.mimeType) {
        throw new cms_1.AppError(400, `Declared MIME type (${normalizedDeclared}) does not match detected image format (${detected.mimeType}).`, 'MIME_MISMATCH');
    }
    const id = node_crypto_1.default.randomUUID();
    const filename = `${id}.${detected.ext}`;
    const url = `/uploads/${filename}`;
    const uploadsDir = (0, database_1.getUploadsDir)();
    const targetPath = node_path_1.default.join(uploadsDir, filename);
    await node_fs_1.default.promises.mkdir(uploadsDir, { recursive: true });
    await node_fs_1.default.promises.writeFile(targetPath, params.buffer);
    const createdAt = new Date().toISOString();
    const altEn = (params.altEn ?? '').trim().slice(0, 240);
    const altAr = (params.altAr ?? '').trim().slice(0, 240);
    const db = (0, database_1.getDb)();
    db.prepare(`INSERT INTO media_assets (id, filename, original_name, mime_type, size_bytes, url, alt_en, alt_ar, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, filename, safeOriginal, detected.mimeType, params.buffer.length, url, altEn, altAr, createdAt);
    return {
        id,
        filename,
        originalName: safeOriginal,
        mimeType: detected.mimeType,
        sizeBytes: params.buffer.length,
        url,
        altEn,
        altAr,
        createdAt,
    };
}
async function saveJsonBase64Media(input) {
    if (!input.filename || typeof input.filename !== 'string') {
        throw new cms_1.AppError(400, 'Missing filename.', 'MISSING_FILENAME');
    }
    if (!input.dataBase64 || typeof input.dataBase64 !== 'string') {
        throw new cms_1.AppError(400, 'Missing dataBase64.', 'MISSING_DATA');
    }
    let declaredMime = input.mimeType ?? '';
    let base64Payload = input.dataBase64.trim();
    const dataUrlMatch = base64Payload.match(/^data:([^;]+);base64,(.+)$/is);
    if (dataUrlMatch) {
        if (!declaredMime && dataUrlMatch[1]) {
            declaredMime = dataUrlMatch[1];
        }
        base64Payload = dataUrlMatch[2] ?? '';
    }
    const cleaned = base64Payload.replace(/\s+/g, '');
    if (!cleaned || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
        throw new cms_1.AppError(400, 'Invalid base64 image payload.', 'INVALID_BASE64');
    }
    const buffer = Buffer.from(cleaned, 'base64');
    return saveUploadedMedia({
        originalName: input.filename,
        declaredMimeType: declaredMime,
        buffer,
        altEn: input.altEn,
        altAr: input.altAr,
    });
}
function listMediaAssets() {
    const db = (0, database_1.getDb)();
    const rows = db
        .prepare(`SELECT id, filename, original_name, mime_type, size_bytes, url, alt_en, alt_ar, created_at
       FROM media_assets
       ORDER BY created_at DESC`)
        .all();
    return rows.map(mapMediaRow);
}
function listBuiltinImages() {
    const imagesDir = node_path_1.default.resolve(process.cwd(), 'public/images');
    if (!node_fs_1.default.existsSync(imagesDir)) {
        return [];
    }
    const allowedExt = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif']);
    const entries = node_fs_1.default.readdirSync(imagesDir, { withFileTypes: true });
    const results = [];
    for (const entry of entries) {
        if (!entry.isFile()) {
            continue;
        }
        const ext = node_path_1.default.extname(entry.name).toLowerCase();
        if (!allowedExt.has(ext)) {
            continue;
        }
        const stat = node_fs_1.default.statSync(node_path_1.default.join(imagesDir, entry.name));
        results.push({
            filename: entry.name,
            url: `/images/${entry.name}`,
            sizeBytes: stat.size,
        });
    }
    results.sort((a, b) => a.filename.localeCompare(b.filename));
    return results;
}
async function deleteMediaAsset(id) {
    const db = (0, database_1.getDb)();
    const row = db
        .prepare('SELECT id, filename FROM media_assets WHERE id = ?')
        .get(id);
    if (!row) {
        return false;
    }
    const filename = (0, database_1.readString)(row, 'filename');
    db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
    if (filename) {
        const filePath = node_path_1.default.join((0, database_1.getUploadsDir)(), node_path_1.default.basename(filename));
        try {
            await node_fs_1.default.promises.unlink(filePath);
        }
        catch (err) {
            const code = err.code;
            if (code !== 'ENOENT') {
                throw err;
            }
        }
    }
    return true;
}
//# sourceMappingURL=mediaService.js.map