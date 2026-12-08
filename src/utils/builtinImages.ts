import fs from 'node:fs';
import path from 'node:path';
import type { BuiltinImageItem } from '../types/cms';

const IMAGE_EXT_REGEX = /\.(?:webp|png|jpe?g|gif)$/i;

/**
 * Read-only scan of static images already committed under `public/images/`
 * (including `public/images/editorial/`). Performs zero filesystem writes.
 */
export function listBuiltinImages(): BuiltinImageItem[] {
  const publicImagesDir = path.resolve(process.cwd(), 'public/images');
  if (!fs.existsSync(publicImagesDir)) {
    return [];
  }

  const items: BuiltinImageItem[] = [];

  const scanDir = (dirPath: string, urlPrefix: string): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dirPath, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (!entry.isFile() || !IMAGE_EXT_REGEX.test(entry.name)) {
        continue;
      }
      const fullPath = path.join(dirPath, entry.name);
      try {
        const stat = fs.statSync(fullPath);
        items.push({
          filename: urlPrefix ? `${urlPrefix}/${entry.name}` : entry.name,
          url: urlPrefix ? `/images/${urlPrefix}/${entry.name}` : `/images/${entry.name}`,
          sizeBytes: stat.size,
        });
      } catch {
        // Ignore unreadable static entry
      }
    }
  };

  scanDir(publicImagesDir, '');
  const editorialDir = path.join(publicImagesDir, 'editorial');
  if (fs.existsSync(editorialDir)) {
    scanDir(editorialDir, 'editorial');
  }

  return items.sort((a, b) => a.filename.localeCompare(b.filename));
}

/**
 * Validates that an image reference is either a safe local static path under `/images/`
 * or a valid external `http://` / `https://` URL. Custom `/uploads/` paths are disabled.
 */
export function validateStaticOrExternalImageUrl(raw: string, fieldName: string): string {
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
    } catch {
      // Fall through to throw
    }
  }

  throw new Error(
    `Image for ${fieldName} must be a static /images/... path or a valid https:// URL.`
  );
}
