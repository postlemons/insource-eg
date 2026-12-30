import type { ContactLead, CreateWebhookChannelInput, SecurityAlertRecord, SiteSettings, UpdateWebhookChannelInput, WebhookChannel, WebhookChannelPublicDto, WebhookEventType, WebhookProvider, WebhookTestResult } from '../types/cms';
export declare const DEFAULT_CHAT_EVENTS: readonly WebhookEventType[];
export declare const DEFAULT_CUSTOM_EVENTS: readonly WebhookEventType[];
export declare function detectWebhookProviderFromUrl(rawUrl: string): WebhookProvider;
export declare function normalizeWebhookProvider(raw: unknown, urlForAuto?: string): WebhookProvider;
export declare function normalizeWebhookEvents(raw: unknown, provider: WebhookProvider): WebhookEventType[];
export declare function validateProviderEndpointUrl(raw: string, provider: WebhookProvider): string;
export interface WebhookNotificationMessage {
    eventType: WebhookEventType | 'test';
    severity: 'success' | 'info' | 'warning' | 'critical';
    title: string;
    description: string;
    fields: Array<{
        name: string;
        value: string;
        inline?: boolean;
    }>;
    sentAt: string;
    rawPayload: Record<string, unknown>;
}
export declare function buildLeadCreatedNotification(lead: ContactLead, sentAt: string): WebhookNotificationMessage;
export declare function buildSecurityAlertNotification(alert: SecurityAlertRecord, eventType: WebhookEventType, sentAt: string): WebhookNotificationMessage;
export declare function buildTestNotification(provider: WebhookProvider, sentAt: string): WebhookNotificationMessage;
export interface ProviderSendResult {
    ok: boolean;
    statusCode: number | null;
    error: string | null;
    provider: WebhookProvider;
}
export declare function sendProviderWebhook(target: {
    url: string;
    provider: WebhookProvider;
    secret?: string | undefined;
    chatId?: string | undefined;
    message: WebhookNotificationMessage;
}): Promise<ProviderSendResult>;
export declare function toPublicChannelDto(ch: WebhookChannel): WebhookChannelPublicDto;
export declare function listWebhookChannelsInternal(): Promise<WebhookChannel[]>;
export declare function listWebhookChannels(): Promise<WebhookChannelPublicDto[]>;
export declare function createWebhookChannel(input: CreateWebhookChannelInput): Promise<WebhookChannelPublicDto>;
export declare function updateWebhookChannel(id: string, input: UpdateWebhookChannelInput): Promise<WebhookChannelPublicDto>;
export declare function deleteWebhookChannel(id: string): Promise<boolean>;
export declare function testWebhookChannelById(id: string): Promise<{
    result: WebhookTestResult;
    channel: WebhookChannelPublicDto;
}>;
export declare function testAdHocOrPrimaryWebhook(settings: SiteSettings, override?: {
    url?: string | undefined;
    provider?: WebhookProvider | 'auto' | undefined;
    secret?: string | undefined;
    chatId?: string | undefined;
}): Promise<WebhookTestResult>;
export declare function deliverLeadToAllWebhooks(lead: ContactLead, settings: SiteSettings, attemptAt: string): Promise<{
    attempted: number;
    errors: string[];
    lastStatusCode: number | null;
}>;
export declare function dispatchSecurityAlertToWebhooks(alert: SecurityAlertRecord, eventType: WebhookEventType, settings: SiteSettings): Promise<boolean>;
//# sourceMappingURL=webhookProviderService.d.ts.map