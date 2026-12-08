import type { ContactLead, GoogleServiceAccountSource, GoogleSheetTestResult, SiteSettings } from '../types/cms';
export declare const DEFAULT_GOOGLE_SHEET_TAB = "Insource Leads";
export declare const LEAD_SHEET_HEADERS: readonly string[];
export interface ParsedGoogleSheetUrl {
    spreadsheetId: string;
    gid: number | null;
    canonicalUrl: string;
}
export interface GoogleServiceAccountCredentials {
    clientEmail: string;
    privateKey: string;
    source: GoogleServiceAccountSource;
}
export interface GoogleSheetLeadSyncResult {
    ok: boolean;
    statusCode: number | null;
    action: 'appended' | 'updated' | 'failed';
    spreadsheetTitle: string | null;
    tabName: string | null;
    error: string | null;
}
export declare function encryptServiceAccountKey(privateKeyPem: string): string;
export declare function decryptServiceAccountKey(encoded: string): string | null;
export declare function parseGoogleSheetUrl(raw: string): ParsedGoogleSheetUrl;
export declare function validateAndExtractServiceAccountJson(rawInput: string): {
    clientEmail: string;
    privateKey: string;
};
export declare function resolveEnvServiceAccount(): GoogleServiceAccountCredentials | null;
export declare function resolveGoogleCredentials(settings: Pick<SiteSettings, 'googleSaEmail' | 'googleSaPrivateKeyEnc'>): GoogleServiceAccountCredentials | null;
export declare function isGoogleSheetSyncReady(settings: Pick<SiteSettings, 'googleSheetId' | 'googleSaEmail' | 'googleSaPrivateKeyEnc'>): boolean;
export declare function clearGoogleSheetsCaches(): void;
export declare function testAndInitializeGoogleSheet(settings: SiteSettings): Promise<GoogleSheetTestResult>;
export declare function syncLeadToGoogleSheet(lead: ContactLead, settings: SiteSettings, _options?: {
    checkExisting?: boolean | undefined;
}): Promise<GoogleSheetLeadSyncResult>;
//# sourceMappingURL=googleSheetsService.d.ts.map