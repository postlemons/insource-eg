import type { BulkLeadSyncResult, ContactLead, CreateLeadInput, DeviceClass, GoogleSheetTestResult, LeadFilterQuery, UpdateLeadInput, WebhookTestResult } from '../types/cms';
export declare function createLead(input: CreateLeadInput, telemetry?: {
    referrerHost?: string | undefined;
    deviceClass?: DeviceClass | undefined;
}): Promise<ContactLead>;
export declare function getLeadById(id: string): Promise<ContactLead | null>;
export declare function listLeads(filters?: LeadFilterQuery): Promise<ContactLead[]>;
export declare function updateLead(id: string, input: UpdateLeadInput): Promise<ContactLead | null>;
export declare function retryLeadWebhook(id: string): Promise<ContactLead | null>;
export declare function syncAllUnsyncedLeads(): Promise<BulkLeadSyncResult>;
export declare function testGoogleSheetConnection(): Promise<GoogleSheetTestResult>;
export declare function testWebhook(): Promise<WebhookTestResult>;
export declare function escapeCsvCell(raw: string | number | null | undefined): string;
export declare function exportLeadsCsv(filters?: LeadFilterQuery): Promise<string>;
//# sourceMappingURL=leadService.d.ts.map