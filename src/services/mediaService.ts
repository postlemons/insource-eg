import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, getUploadsDir, readEnum, readNumber, readString } from '../db/database';
import { ALLOWED_MEDIA_MIMES, AppError } from '../types/cms';
import type {
  BuiltinImageItem,
  DatabaseRow,
  JsonMediaUploadInput,
  MediaAsset,
  MediaMimeType,
} from '../types/cms';

export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

const BLOCKED_EXTENSIONS = new Set(['.svg', '.html', '.htm', '.xhtml', '.xml', '.js', '.mjs']);

export interface DetectedImageFormat {
  mimeType: MediaMimeType;
  ext: string;
}

export interface ParsedMultipartFile {
  fieldName: string;
  originalName: string;
  declaredMimeType: string;
  buffer: Buffer;
}

export interface ParsedMultipartResult {
  fields: Record<string, string>;
  files: ParsedMultipartFile[];
}

export function detectImageFormat(buf: Buffer): DetectedImageFormat | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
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

  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }

  return null;
}

export function parseMultipartFormData(
  body: Buffer,
  contentTypeHeader: string | undefined
): ParsedMultipartResult {
  if (!contentTypeHeader) {
    throw new AppError(400, 'Missing Content-Type header.', 'INVALID_MULTIPART');
  }

  const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  const boundary = boundaryMatch?.[1] ?? boundaryMatch?.[2] ?? '';
  if (!boundary) {
    throw new AppError(400, 'Missing multipart boundary.', 'INVALID_MULTIPART');
  }

  const boundaryBuf = Buffer.from(`--${boundary}`, 'latin1');
  const headerSep = Buffer.from('\r\n\r\n', 'latin1');
  const fields: Record<string, string> = {};
  const files: ParsedMultipartFile[] = [];

  let cursor = body.indexOf(boundaryBuf, 0);
  if (cursor < 0) {
    throw new AppError(400, 'Invalid multipart payload.', 'INVALID_MULTIPART');
  }

  while (cursor >= 0) {
    let partStart = cursor + boundaryBuf.length;
    if (partStart + 2 <= body.length && body[partStart] === 0x2d && body[partStart + 1] === 0x2d) {
      break;
    }

    if (partStart + 2 <= body.length && body[partStart] === 0x0d && body[partStart + 1] === 0x0a) {
      partStart += 2;
    } else if (partStart < body.length && body[partStart] === 0x0a) {
      partStart += 1;
    }

    const nextBoundary = body.indexOf(boundaryBuf, partStart);
    if (nextBoundary < 0) {
      break;
    }

    let partEnd = nextBoundary;
    if (partEnd >= 2 && body[partEnd - 2] === 0x0d && body[partEnd - 1] === 0x0a) {
      partEnd -= 2;
    } else if (partEnd >= 1 && body[partEnd - 1] === 0x0a) {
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
        } else if (key === 'content-type') {
          contentType = val;
        }
      }

      const nameMatch = disposition.match(/name="([^"]+)"/i);
      const fieldName = nameMatch?.[1] ?? '';
      const filenameMatch = disposition.match(/filename="([^"]*)"/i);

      if (fieldName) {
        if (filenameMatch) {
          const safeOriginal = path.basename(filenameMatch[1] || 'upload');
          files.push({
            fieldName,
            originalName: safeOriginal,
            declaredMimeType: contentType.split(';')[0]?.trim().toLowerCase() ?? '',
            buffer: Buffer.from(payload),
          });
        } else {
          fields[fieldName] = payload.toString('utf8');
        }
      }
    }

    cursor = nextBoundary;
  }

  return { fields, files };
}

function mapMediaRow(row: DatabaseRow): MediaAsset {
  return {
    id: readString(row, 'id'),
    filename: readString(row, 'filename'),
    originalName: readString(row, 'original_name'),
    mimeType: readEnum(row, 'mime_type', ALLOWED_MEDIA_MIMES, 'image/png'),
    sizeBytes: readNumber(row, 'size_bytes', 0),
    url: readString(row, 'url'),
    altEn: readString(row, 'alt_en'),
    altAr: readString(row, 'alt_ar'),
    createdAt: readString(row, 'created_at'),
  };
}

function normalizeDeclaredMime(raw: string | undefined): string {
  if (!raw) {
    return '';
  }
  const clean = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  if (clean === 'image/jpg') {
    return 'image/jpeg';
  }
  return clean;
}

export async function saveUploadedMedia(params: {
  originalName: string;
  declaredMimeType?: string | undefined;
  buffer: Buffer;
  altEn?: string | undefined;
  altAr?: string | undefined;
}): Promise<MediaAsset> {
  const safeOriginal = path.basename(params.originalName || 'upload').slice(0, 200);
  const ext = path.extname(safeOriginal).toLowerCase();
  const normalizedDeclared = normalizeDeclaredMime(params.declaredMimeType);

  if (BLOCKED_EXTENSIONS.has(ext)) {
    throw new AppError(
      400,
      'SVG, HTML, XML, and script uploads are not allowed.',
      'UNSUPPORTED_MEDIA_TYPE'
    );
  }

  if (
    normalizedDeclared.includes('svg') ||
    normalizedDeclared.includes('html') ||
    normalizedDeclared.includes('xml') ||
    normalizedDeclared.includes('javascript')
  ) {
    throw new AppError(
      400,
      'SVG, HTML, XML, and script uploads are not allowed.',
      'UNSUPPORTED_MEDIA_TYPE'
    );
  }

  if (params.buffer.length === 0) {
    throw new AppError(400, 'Uploaded file is empty.', 'EMPTY_FILE');
  }

  if (params.buffer.length > MAX_MEDIA_BYTES) {
    throw new AppError(400, 'Uploaded file exceeds the 5 MB limit.', 'FILE_TOO_LARGE');
  }

  const detected = detectImageFormat(params.buffer);
  if (!detected) {
    throw new AppError(
      400,
      'Invalid or unsupported image file. Only PNG, JPEG, WebP, and GIF images are allowed.',
      'INVALID_IMAGE_BYTES'
    );
  }

  if (
    normalizedDeclared &&
    normalizedDeclared !== 'application/octet-stream' &&
    normalizedDeclared !== detected.mimeType
  ) {
    throw new AppError(
      400,
      `Declared MIME type (${normalizedDeclared}) does not match detected image format (${detected.mimeType}).`,
      'MIME_MISMATCH'
    );
  }

  const id = crypto.randomUUID();
  const filename = `${id}.${detected.ext}`;
  const url = `/uploads/${filename}`;
  const uploadsDir = getUploadsDir();
  const targetPath = path.join(uploadsDir, filename);

  await fs.promises.mkdir(uploadsDir, { recursive: true });
  await fs.promises.writeFile(targetPath, params.buffer);

  const createdAt = new Date().toISOString();
  const altEn = (params.altEn ?? '').trim().slice(0, 240);
  const altAr = (params.altAr ?? '').trim().slice(0, 240);

  const db = getDb();
  db.prepare(
    `INSERT INTO media_assets (id, filename, original_name, mime_type, size_bytes, url, alt_en, alt_ar, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    filename,
    safeOriginal,
    detected.mimeType,
    params.buffer.length,
    url,
    altEn,
    altAr,
    createdAt
  );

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

export async function saveJsonBase64Media(input: JsonMediaUploadInput): Promise<MediaAsset> {
  if (!input.filename || typeof input.filename !== 'string') {
    throw new AppError(400, 'Missing filename.', 'MISSING_FILENAME');
  }
  if (!input.dataBase64 || typeof input.dataBase64 !== 'string') {
    throw new AppError(400, 'Missing dataBase64.', 'MISSING_DATA');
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
    throw new AppError(400, 'Invalid base64 image payload.', 'INVALID_BASE64');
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

export function listMediaAssets(): MediaAsset[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, filename, original_name, mime_type, size_bytes, url, alt_en, alt_ar, created_at
       FROM media_assets
       ORDER BY created_at DESC`
    )
    .all() as DatabaseRow[];

  return rows.map(mapMediaRow);
}

export function listBuiltinImages(): BuiltinImageItem[] {
  const imagesDir = path.resolve(process.cwd(), 'public/images');
  if (!fs.existsSync(imagesDir)) {
    return [];
  }

  const allowedExt = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif']);
  const entries = fs.readdirSync(imagesDir, { withFileTypes: true });
  const results: BuiltinImageItem[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!allowedExt.has(ext)) {
      continue;
    }
    const stat = fs.statSync(path.join(imagesDir, entry.name));
    results.push({
      filename: entry.name,
      url: `/images/${entry.name}`,
      sizeBytes: stat.size,
    });
  }

  results.sort((a, b) => a.filename.localeCompare(b.filename));
  return results;
}

export async function deleteMediaAsset(id: string): Promise<boolean> {
  const db = getDb();
  const row = db
    .prepare('SELECT id, filename FROM media_assets WHERE id = ?')
    .get(id) as DatabaseRow | undefined;

  if (!row) {
    return false;
  }

  const filename = readString(row, 'filename');
  db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);

  if (filename) {
    const filePath = path.join(getUploadsDir(), path.basename(filename));
    try {
      await fs.promises.unlink(filePath);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') {
        throw err;
      }
    }
  }

  return true;
}
