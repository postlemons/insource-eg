import type { BuiltinImageItem } from '../types/cms';
/**
 * Read-only scan of static images already committed under `public/images/`
 * (including `public/images/editorial/`). Performs zero filesystem writes.
 */
export declare function listBuiltinImages(): BuiltinImageItem[];
/**
 * Validates that an image reference is either a safe local static path under `/images/`
 * or a valid external `http://` / `https://` URL. Custom `/uploads/` paths are disabled.
 */
export declare function validateStaticOrExternalImageUrl(raw: string, fieldName: string): string;
//# sourceMappingURL=builtinImages.d.ts.map