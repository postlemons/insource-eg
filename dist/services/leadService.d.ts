import type { ContactLead, CreateLeadInput, DeviceClass, LeadFilterQuery, UpdateLeadInput, WebhookTestResult } from '../types/cms';
export declare function createLead(input: CreateLeadInput, telemetry?: {
    referrerHost?: string | undefined;
    deviceClass?: DeviceClass | undefined;
}): Promise<ContactLead>;
export declare function getLeadById(id: string): ContactLead | null;
export declare function listLeads(filters?: LeadFilterQuery): ContactLead[];
export declare function updateLead(id: string, input: UpdateLeadInput): ContactLead | null;
export declare function retryLeadWebhook(id: string): Promise<ContactLead | null>;
export declare function testWebhook(): Promise<WebhookTestResult>;
export declare function escapeCsvCell(raw: string | number | null | undefined): string;
export declare function exportLeadsCsv(filters?: LeadFilterQuery): string;
//# sourceMappingURL=leadService.d.ts.map