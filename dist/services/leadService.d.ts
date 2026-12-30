import type { Request } from 'express';
import type { BulkLeadSyncResult, ContactLead, CreateLeadInput, DeviceClass, GoogleSheetTestResult, LeadFilterQuery, LeadSpamSignals, SpamBulkScanResult, SpamEvaluationResult, UpdateLeadInput, WebhookProvider, WebhookTestResult } from '../types/cms';
export declare function createLead(input: CreateLeadInput, telemetry?: {
    referrerHost?: string | undefined;
    deviceClass?: DeviceClass | undefined;
    req?: Request | undefined;
    rawClientFp?: unknown;
}, spamSignals?: LeadSpamSignals): Promise<ContactLead>;
export declare function getLeadById(id: string): Promise<ContactLead | null>;
export declare function listLeads(filters?: LeadFilterQuery): Promise<ContactLead[]>;
export declare function updateLead(id: string, input: UpdateLeadInput): Promise<ContactLead | null>;
export declare function deleteLead(id: string): Promise<boolean>;
export declare function scanExistingLeadsForSpam(): Promise<SpamBulkScanResult>;
export declare function testSpamRules(input: Partial<CreateLeadInput>): Promise<SpamEvaluationResult>;
export declare function retryLeadWebhook(id: string): Promise<ContactLead | null>;
export declare function syncAllUnsyncedLeads(): Promise<BulkLeadSyncResult>;
export declare function testGoogleSheetConnection(): Promise<GoogleSheetTestResult>;
export declare function testWebhook(override?: {
    url?: string | undefined;
    provider?: WebhookProvider | 'auto' | undefined;
    secret?: string | undefined;
    chatId?: string | undefined;
}): Promise<WebhookTestResult>;
export declare function escapeCsvCell(raw: string | number | null | undefined): string;
export declare function exportLeadsCsv(filters?: LeadFilterQuery): Promise<string>;
//# sourceMappingURL=leadService.d.ts.map