import type { BuiltinImageItem, JsonMediaUploadInput, MediaAsset, MediaMimeType } from '../types/cms';
export declare const MAX_MEDIA_BYTES: number;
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
export declare function detectImageFormat(buf: Buffer): DetectedImageFormat | null;
export declare function parseMultipartFormData(body: Buffer, contentTypeHeader: string | undefined): ParsedMultipartResult;
export declare function saveUploadedMedia(params: {
    originalName: string;
    declaredMimeType?: string | undefined;
    buffer: Buffer;
    altEn?: string | undefined;
    altAr?: string | undefined;
}): Promise<MediaAsset>;
export declare function saveJsonBase64Media(input: JsonMediaUploadInput): Promise<MediaAsset>;
export declare function listMediaAssets(): MediaAsset[];
export declare function listBuiltinImages(): BuiltinImageItem[];
export declare function deleteMediaAsset(id: string): Promise<boolean>;
//# sourceMappingURL=mediaService.d.ts.map