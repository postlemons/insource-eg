import crypto from 'node:crypto';
import { getCollections } from '../db/database';
import type { WebhookChannelDoc } from '../db/database';
import {
  AppError,
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_PROVIDERS,
} from '../types/cms';
import type {
  ContactLead,
  CreateWebhookChannelInput,
  SecurityAlertRecord,
  SiteSettings,
  UpdateWebhookChannelInput,
  WebhookChannel,
  WebhookChannelPublicDto,
  WebhookEventType,
  WebhookProvider,
  WebhookTestResult,
} from '../types/cms';

const WEBHOOK_TIMEOUT_MS = 4500;
const MAX_CHANNELS = 20;

export const DEFAULT_CHAT_EVENTS: readonly WebhookEventType[] = [
  'lead.created',
  'form.blocked',
  'auth.login_failed',
  'auth.ip_blocked',
  'auth.login_success',
];

export const DEFAULT_CUSTOM_EVENTS: readonly WebhookEventType[] = ['lead.created'];

export function detectWebhookProviderFromUrl(rawUrl: string): WebhookProvider {
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return 'custom';
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    if (
      (host === 'discord.com' ||
        host === 'discordapp.com' ||
        host.endsWith('.discord.com') ||
        host.endsWith('.discordapp.com')) &&
      path.includes('/webhooks/')
    ) {
      return 'discord';
    }
    if (host === 'hooks.slack.com' || host === 'hooks.slack-gov.com') {
      return 'slack';
    }
    if (
      host.endsWith('.webhook.office.com') ||
      host.endsWith('.logic.azure.com') ||
      host.endsWith('.powerplatform.com')
    ) {
      return 'teams';
    }
    if (host === 'api.telegram.org' && path.includes('/bot')) {
      return 'telegram';
    }
  } catch {
    // Fallback to string prefix checks
  }
  return 'custom';
}

export function normalizeWebhookProvider(
  raw: unknown,
  urlForAuto = ''
): WebhookProvider {
  const val = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if ((WEBHOOK_PROVIDERS as readonly string[]).includes(val)) {
    return val as WebhookProvider;
  }
  return detectWebhookProviderFromUrl(urlForAuto);
}

export function normalizeWebhookEvents(
  raw: unknown,
  provider: WebhookProvider
): WebhookEventType[] {
  if (Array.isArray(raw)) {
    const valid = raw
      .filter((x): x is string => typeof x === 'string')
      .map((x) => x.trim())
      .filter((x): x is WebhookEventType =>
        (WEBHOOK_EVENT_TYPES as readonly string[]).includes(x)
      );
    const dedup = Array.from(new Set(valid));
    if (dedup.length > 0) return dedup;
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is WebhookEventType =>
        (WEBHOOK_EVENT_TYPES as readonly string[]).includes(s)
      );
    const dedup = Array.from(new Set(parts));
    if (dedup.length > 0) return dedup;
  }
  return provider === 'custom' ? [...DEFAULT_CUSTOM_EVENTS] : [...DEFAULT_CHAT_EVENTS];
}

export function validateProviderEndpointUrl(raw: string, provider: WebhookProvider): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow Telegram users to paste just a bot token like "123456:ABC-DEF..."
  if (provider === 'telegram' && /^\d{5,20}:[A-Za-z0-9_-]{20,120}$/.test(trimmed)) {
    return `https://api.telegram.org/bot${trimmed}/sendMessage`;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(400, 'Invalid webhook URL format.', 'INVALID_WEBHOOK_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(
      400,
      'Webhook URL must use http:// or https:// protocol.',
      'INVALID_WEBHOOK_PROTOCOL'
    );
  }

  // If Telegram URL only includes /bot<token> without /sendMessage, append /sendMessage
  if (
    provider === 'telegram' &&
    parsed.hostname.toLowerCase() === 'api.telegram.org' &&
    /^\/bot[^/]+\/?$/i.test(parsed.pathname)
  ) {
    parsed.pathname = `${parsed.pathname.replace(/\/$/, '')}/sendMessage`;
  }

  return parsed.toString();
}

export interface WebhookNotificationMessage {
  eventType: WebhookEventType | 'test';
  severity: 'success' | 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  fields: Array<{ name: string; value: string; inline?: boolean }>;
  sentAt: string;
  rawPayload: Record<string, unknown>;
}

function escapeTelegramHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function truncateText(val: string, maxLen: number): string {
  const clean = String(val || '').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

function severityColorInt(sev: WebhookNotificationMessage['severity']): number {
  if (sev === 'critical') return 0xef4444;
  if (sev === 'warning') return 0xf59e0b;
  if (sev === 'info') return 0x0f766e;
  return 0x95eb4b;
}

function severityColorHex(sev: WebhookNotificationMessage['severity']): string {
  if (sev === 'critical') return '#ef4444';
  if (sev === 'warning') return '#f59e0b';
  if (sev === 'info') return '#0f766e';
  return '#95eb4b';
}

function severityEmoji(sev: WebhookNotificationMessage['severity']): string {
  if (sev === 'critical') return '🚨';
  if (sev === 'warning') return '🛡️';
  if (sev === 'info') return '🔐';
  return '✅';
}

export function buildLeadCreatedNotification(
  lead: ContactLead,
  sentAt: string
): WebhookNotificationMessage {
  const fields: Array<{ name: string; value: string; inline?: boolean }> = [
    { name: 'Reference', value: lead.referenceId, inline: true },
    { name: 'Language', value: lead.locale.toUpperCase(), inline: true },
    { name: 'Focus Area', value: lead.focusArea || 'General', inline: true },
    { name: 'Contact', value: `${lead.fullName} (${lead.company || '—'})`, inline: true },
    { name: 'Email', value: lead.email || '—', inline: true },
    { name: 'Phone', value: lead.phone || '—', inline: true },
  ];
  if (lead.message) {
    fields.push({ name: 'Message', value: truncateText(lead.message, 600), inline: false });
  }
  return {
    eventType: 'lead.created',
    severity: 'success',
    title: `New Qualified Lead — ${lead.fullName}`,
    description: `${lead.company || 'Website inquiry'} submitted a contact inquiry via ${lead.sourcePage || '/contact'}.`,
    fields,
    sentAt,
    rawPayload: {
      event: 'insource.lead.created',
      sentAt,
      lead: {
        id: lead.id,
        referenceId: lead.referenceId,
        locale: lead.locale,
        fullName: lead.fullName,
        email: lead.email,
        company: lead.company,
        phone: lead.phone,
        focusArea: lead.focusArea,
        monthlyVolume: lead.monthlyVolume,
        message: lead.message,
        sourcePage: lead.sourcePage,
        status: lead.status,
        createdAt: lead.createdAt,
      },
    },
  };
}

export function buildSecurityAlertNotification(
  alert: SecurityAlertRecord,
  eventType: WebhookEventType,
  sentAt: string
): WebhookNotificationMessage {
  const sevMap: Record<SecurityAlertRecord['severity'], WebhookNotificationMessage['severity']> = {
    critical: 'critical',
    warning: 'warning',
    info: 'info',
  };
  const deviceLabel = [
    alert.browser ? `${alert.browser}${alert.browserVersion ? ` ${alert.browserVersion}` : ''}` : 'Unknown browser',
    alert.os ? `${alert.os}${alert.osVersion ? ` ${alert.osVersion}` : ''}` : 'Unknown OS',
  ].join(' · ');
  const locationLabel = alert.countryCode
    ? `${alert.countryName} (${alert.countryCode})${alert.timezone ? ` · ${alert.timezone}` : ''}`
    : alert.timezone || 'Unknown';

  const fields: Array<{ name: string; value: string; inline?: boolean }> = [
    { name: 'Actor / Account', value: alert.actor || '—', inline: true },
    { name: 'IP Address', value: alert.ip || 'unknown', inline: true },
    { name: 'Fingerprint', value: alert.fingerprintHash || '—', inline: true },
    { name: 'Location', value: locationLabel, inline: true },
    { name: 'Device & Stack', value: deviceLabel, inline: true },
    { name: 'Route', value: alert.targetPath || '/', inline: true },
  ];

  if (alert.riskScore > 0) {
    fields.push({ name: 'Risk Score', value: `${alert.riskScore}/100`, inline: true });
  }
  if (alert.reasons.length > 0) {
    fields.push({
      name: 'Signals / Details',
      value: truncateText(alert.reasons.join(' • '), 600),
      inline: false,
    });
  }

  return {
    eventType,
    severity: sevMap[alert.severity],
    title: alert.title,
    description: alert.summary,
    fields,
    sentAt,
    rawPayload: {
      event: `insource.${eventType}`,
      sentAt,
      alert: {
        id: alert.id,
        eventType: alert.eventType,
        severity: alert.severity,
        title: alert.title,
        summary: alert.summary,
        actor: alert.actor,
        targetPath: alert.targetPath,
        ip: alert.ip,
        fingerprintHash: alert.fingerprintHash,
        countryCode: alert.countryCode,
        countryName: alert.countryName,
        timezone: alert.timezone,
        browser: alert.browser,
        os: alert.os,
        deviceClass: alert.deviceClass,
        screenRes: alert.screenRes,
        riskScore: alert.riskScore,
        reasons: alert.reasons,
        metadata: alert.metadata,
        createdAt: alert.createdAt,
      },
    },
  };
}

export function buildTestNotification(
  provider: WebhookProvider,
  sentAt: string
): WebhookNotificationMessage {
  return {
    eventType: 'test',
    severity: 'success',
    title: 'Insource Studio Webhook Connected',
    description: `Test delivery verified for provider "${provider}". Lead notifications and security alerts are ready.`,
    fields: [
      { name: 'Provider', value: provider.toUpperCase(), inline: true },
      { name: 'Status', value: 'Healthy', inline: true },
      { name: 'Reference', value: 'INS-TEST-0000', inline: true },
    ],
    sentAt,
    rawPayload: {
      event: 'insource.webhook.test',
      sentAt,
      provider,
      lead: {
        referenceId: 'INS-TEST-0000',
        locale: 'en',
        fullName: 'Insource Webhook Verification',
        email: 'ops-test@insource-eg.com',
        company: 'Insource Systems',
        phone: '+201000000000',
        focusArea: 'Contact Center & Operations',
        status: 'New',
      },
    },
  };
}

function buildProviderRequestPayload(
  provider: WebhookProvider,
  msg: WebhookNotificationMessage,
  chatId: string
): { body: Record<string, unknown>; eventHeader: string } {
  const eventHeader =
    msg.eventType === 'test' ? 'insource.webhook.test' : `insource.${msg.eventType}`;
  const emoji = severityEmoji(msg.severity);

  if (provider === 'discord') {
    return {
      eventHeader,
      body: {
        username: 'Insource Studio',
        embeds: [
          {
            title: truncateText(`${emoji} ${msg.title}`, 250),
            description: truncateText(msg.description, 1500),
            color: severityColorInt(msg.severity),
            fields: msg.fields.slice(0, 12).map((f) => ({
              name: truncateText(f.name, 120),
              value: truncateText(f.value || '—', 900),
              inline: Boolean(f.inline),
            })),
            footer: { text: `Insource Egypt · ${eventHeader}` },
            timestamp: msg.sentAt,
          },
        ],
      },
    };
  }

  if (provider === 'slack') {
    return {
      eventHeader,
      body: {
        text: `${emoji} ${msg.title} — ${msg.description}`,
        attachments: [
          {
            color: severityColorHex(msg.severity),
            blocks: [
              {
                type: 'header',
                text: { type: 'plain_text', text: truncateText(`${emoji} ${msg.title}`, 145) },
              },
              {
                type: 'section',
                text: { type: 'mrkdwn', text: truncateText(msg.description, 2000) },
              },
              {
                type: 'section',
                fields: msg.fields.slice(0, 10).map((f) => ({
                  type: 'mrkdwn',
                  text: `*${f.name}:*\n${truncateText(f.value || '—', 300)}`,
                })),
              },
              {
                type: 'context',
                elements: [
                  { type: 'mrkdwn', text: `Insource Egypt · \`${eventHeader}\` · ${msg.sentAt}` },
                ],
              },
            ],
          },
        ],
      },
    };
  }

  if (provider === 'teams') {
    return {
      eventHeader,
      body: {
        type: 'message',
        summary: `${msg.title} — ${msg.description}`,
        attachments: [
          {
            contentType: 'application/vnd.microsoft.card.adaptive',
            contentUrl: null,
            content: {
              $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
              type: 'AdaptiveCard',
              version: '1.4',
              body: [
                {
                  type: 'TextBlock',
                  size: 'Medium',
                  weight: 'Bolder',
                  text: `${emoji} ${msg.title}`,
                  wrap: true,
                },
                {
                  type: 'TextBlock',
                  text: msg.description,
                  wrap: true,
                  isSubtle: true,
                },
                {
                  type: 'FactSet',
                  facts: msg.fields.slice(0, 10).map((f) => ({
                    title: f.name,
                    value: truncateText(f.value || '—', 400),
                  })),
                },
              ],
            },
          },
        ],
      },
    };
  }

  if (provider === 'telegram') {
    const lines = [
      `${emoji} <b>${escapeTelegramHtml(msg.title)}</b>`,
      escapeTelegramHtml(msg.description),
      '',
      ...msg.fields.slice(0, 12).map(
        (f) => `<b>${escapeTelegramHtml(f.name)}:</b> <code>${escapeTelegramHtml(truncateText(f.value || '—', 400))}</code>`
      ),
    ];
    return {
      eventHeader,
      body: {
        chat_id: chatId.trim(),
        text: lines.join('\n').slice(0, 3900),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      },
    };
  }

  // Custom JSON / Zapier / Make / n8n / CRM
  return {
    eventHeader,
    body: msg.rawPayload,
  };
}

export interface ProviderSendResult {
  ok: boolean;
  statusCode: number | null;
  error: string | null;
  provider: WebhookProvider;
}

export async function sendProviderWebhook(target: {
  url: string;
  provider: WebhookProvider;
  secret?: string | undefined;
  chatId?: string | undefined;
  message: WebhookNotificationMessage;
}): Promise<ProviderSendResult> {
  const effectiveProvider = target.provider || detectWebhookProviderFromUrl(target.url);
  const url = validateProviderEndpointUrl(target.url, effectiveProvider);
  if (!url) {
    return { ok: false, statusCode: null, error: 'Webhook URL is empty.', provider: effectiveProvider };
  }

  if (effectiveProvider === 'telegram' && !(target.chatId || '').trim()) {
    return {
      ok: false,
      statusCode: null,
      error: 'Telegram provider requires a Chat ID (e.g. -1001234567890 or your user ID).',
      provider: effectiveProvider,
    };
  }

  const { body: payloadObj, eventHeader } = buildProviderRequestPayload(
    effectiveProvider,
    target.message,
    target.chatId || ''
  );
  const body = JSON.stringify(payloadObj);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'User-Agent': 'Insource-Webhook/2.0',
    'X-Insource-Event': eventHeader,
    'X-Insource-Delivery': crypto.randomUUID(),
  };

  if (effectiveProvider === 'custom' && target.secret && target.secret.trim().length > 0) {
    const hmac = crypto
      .createHmac('sha256', target.secret.trim())
      .update(body, 'utf8')
      .digest('hex');
    headers['X-Insource-Signature-256'] = `sha256=${hmac}`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    if (response.ok) {
      return { ok: true, statusCode: response.status, error: null, provider: effectiveProvider };
    }

    let snippet = '';
    try {
      const text = await response.text();
      snippet = text.replace(/\s+/g, ' ').trim().slice(0, 180);
    } catch {
      snippet = '';
    }
    return {
      ok: false,
      statusCode: response.status,
      error: `HTTP ${response.status}${snippet ? `: ${snippet}` : ''}`.slice(0, 240),
      provider: effectiveProvider,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      statusCode: null,
      error: rawMsg.trim().slice(0, 240) || 'Webhook delivery failed',
      provider: effectiveProvider,
    };
  }
}

function mapChannelDoc(doc: WebhookChannelDoc): WebhookChannel {
  const provider = normalizeWebhookProvider(doc.provider, doc.url);
  return {
    id: doc.id,
    name: doc.name,
    provider,
    url: doc.url,
    secret: doc.secret ?? '',
    chatId: doc.chatId ?? '',
    enabled: Boolean(doc.enabled),
    events: normalizeWebhookEvents(doc.events, provider),
    lastStatus: doc.lastStatus ?? 'never',
    lastStatusCode: doc.lastStatusCode ?? null,
    lastError: doc.lastError ?? null,
    lastTriggeredAt: doc.lastTriggeredAt ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function toPublicChannelDto(ch: WebhookChannel): WebhookChannelPublicDto {
  return {
    id: ch.id,
    name: ch.name,
    provider: ch.provider,
    url: ch.url,
    secretSet: ch.secret.length > 0,
    chatId: ch.chatId,
    enabled: ch.enabled,
    events: ch.events,
    lastStatus: ch.lastStatus,
    lastStatusCode: ch.lastStatusCode,
    lastError: ch.lastError,
    lastTriggeredAt: ch.lastTriggeredAt,
    createdAt: ch.createdAt,
    updatedAt: ch.updatedAt,
  };
}

export async function listWebhookChannelsInternal(): Promise<WebhookChannel[]> {
  const { webhookChannels } = getCollections();
  const docs = await webhookChannels
    .find({}, { projection: { _id: 0 } })
    .sort({ createdAt: 1 })
    .toArray();
  return docs.map(mapChannelDoc);
}

export async function listWebhookChannels(): Promise<WebhookChannelPublicDto[]> {
  const list = await listWebhookChannelsInternal();
  return list.map(toPublicChannelDto);
}

export async function createWebhookChannel(
  input: CreateWebhookChannelInput
): Promise<WebhookChannelPublicDto> {
  const { webhookChannels } = getCollections();
  const count = await webhookChannels.countDocuments({});
  if (count >= MAX_CHANNELS) {
    throw new AppError(400, `Maximum of ${MAX_CHANNELS} webhook channels reached.`, 'WEBHOOK_LIMIT');
  }

  const rawUrl = (input.url || '').trim();
  const provider =
    !input.provider || input.provider === 'auto'
      ? detectWebhookProviderFromUrl(rawUrl)
      : normalizeWebhookProvider(input.provider, rawUrl);
  const cleanUrl = validateProviderEndpointUrl(rawUrl, provider);
  if (!cleanUrl) {
    throw new AppError(400, 'A valid webhook endpoint URL or Telegram bot token is required.', 'INVALID_WEBHOOK_URL');
  }

  const chatId = (input.chatId || '').trim().slice(0, 64);
  if (provider === 'telegram' && !chatId) {
    throw new AppError(400, 'Telegram webhook requires a Chat ID.', 'MISSING_CHAT_ID');
  }

  const name =
    (input.name || '').trim().slice(0, 80) ||
    `${provider.charAt(0).toUpperCase()}${provider.slice(1)} Alerts`;
  const secret = (input.secret || '').trim().slice(0, 256);
  const events = normalizeWebhookEvents(input.events, provider);
  const nowIso = new Date().toISOString();

  const doc: WebhookChannelDoc = {
    id: crypto.randomUUID(),
    name,
    provider,
    url: cleanUrl,
    secret,
    chatId,
    enabled: input.enabled !== false,
    events,
    lastStatus: 'never',
    lastStatusCode: null,
    lastError: null,
    lastTriggeredAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await webhookChannels.insertOne(doc);
  return toPublicChannelDto(mapChannelDoc(doc));
}

export async function updateWebhookChannel(
  id: string,
  input: UpdateWebhookChannelInput
): Promise<WebhookChannelPublicDto> {
  const { webhookChannels } = getCollections();
  const existing = await webhookChannels.findOne({ id }, { projection: { _id: 0 } });
  if (!existing) {
    throw new AppError(404, 'Webhook channel not found.', 'WEBHOOK_NOT_FOUND');
  }

  const nextRawUrl = input.url !== undefined ? input.url.trim() : existing.url;
  const nextProvider =
    input.provider !== undefined
      ? input.provider === 'auto'
        ? detectWebhookProviderFromUrl(nextRawUrl)
        : normalizeWebhookProvider(input.provider, nextRawUrl)
      : normalizeWebhookProvider(existing.provider, nextRawUrl);
  const cleanUrl = validateProviderEndpointUrl(nextRawUrl, nextProvider);
  if (!cleanUrl) {
    throw new AppError(400, 'A valid webhook endpoint URL is required.', 'INVALID_WEBHOOK_URL');
  }

  const nextChatId = input.chatId !== undefined ? input.chatId.trim().slice(0, 64) : (existing.chatId ?? '');
  if (nextProvider === 'telegram' && !nextChatId) {
    throw new AppError(400, 'Telegram webhook requires a Chat ID.', 'MISSING_CHAT_ID');
  }

  const nextSecret =
    input.clearSecret === true
      ? ''
      : input.secret !== undefined
        ? input.secret.trim().slice(0, 256)
        : existing.secret ?? '';

  const nextEvents =
    input.events !== undefined
      ? normalizeWebhookEvents(input.events, nextProvider)
      : normalizeWebhookEvents(existing.events, nextProvider);

  const nowIso = new Date().toISOString();
  await webhookChannels.updateOne(
    { id },
    {
      $set: {
        name: input.name !== undefined ? input.name.trim().slice(0, 80) || existing.name : existing.name,
        provider: nextProvider,
        url: cleanUrl,
        secret: nextSecret,
        chatId: nextChatId,
        enabled: input.enabled !== undefined ? Boolean(input.enabled) : existing.enabled,
        events: nextEvents,
        updatedAt: nowIso,
      },
    }
  );

  const updated = await webhookChannels.findOne({ id }, { projection: { _id: 0 } });
  if (!updated) throw new AppError(404, 'Webhook channel not found.', 'WEBHOOK_NOT_FOUND');
  return toPublicChannelDto(mapChannelDoc(updated));
}

export async function deleteWebhookChannel(id: string): Promise<boolean> {
  const { webhookChannels } = getCollections();
  const res = await webhookChannels.deleteOne({ id });
  return res.deletedCount > 0;
}

async function recordChannelDeliveryStatus(
  id: string,
  res: ProviderSendResult,
  triggeredAt: string
): Promise<void> {
  const { webhookChannels } = getCollections();
  await webhookChannels.updateOne(
    { id },
    {
      $set: {
        lastStatus: res.ok ? 'ok' : 'failed',
        lastStatusCode: res.statusCode,
        lastError: res.error,
        lastTriggeredAt: triggeredAt,
        updatedAt: triggeredAt,
      },
    }
  );
}

export async function testWebhookChannelById(id: string): Promise<{
  result: WebhookTestResult;
  channel: WebhookChannelPublicDto;
}> {
  const { webhookChannels } = getCollections();
  const doc = await webhookChannels.findOne({ id }, { projection: { _id: 0 } });
  if (!doc) {
    throw new AppError(404, 'Webhook channel not found.', 'WEBHOOK_NOT_FOUND');
  }

  const ch = mapChannelDoc(doc);
  const started = Date.now();
  const nowIso = new Date(started).toISOString();
  const sendRes = await sendProviderWebhook({
    url: ch.url,
    provider: ch.provider,
    secret: ch.secret,
    chatId: ch.chatId,
    message: buildTestNotification(ch.provider, nowIso),
  });
  const latencyMs = Date.now() - started;
  await recordChannelDeliveryStatus(ch.id, sendRes, nowIso);
  const refreshed = await webhookChannels.findOne({ id }, { projection: { _id: 0 } });

  return {
    result: {
      ok: sendRes.ok,
      statusCode: sendRes.statusCode,
      latencyMs,
      error: sendRes.ok ? null : (sendRes.error || 'Webhook test failed.'),
      provider: ch.provider,
      message: sendRes.ok
        ? `Test delivered to ${ch.name} (${ch.provider.toUpperCase()}, HTTP ${sendRes.statusCode ?? 200}, ${latencyMs}ms).`
        : sendRes.error || 'Webhook test failed.',
    },
    channel: toPublicChannelDto(mapChannelDoc(refreshed || doc)),
  };
}

export async function testAdHocOrPrimaryWebhook(
  settings: SiteSettings,
  override?: {
    url?: string | undefined;
    provider?: WebhookProvider | 'auto' | undefined;
    secret?: string | undefined;
    chatId?: string | undefined;
  }
): Promise<WebhookTestResult> {
  const started = Date.now();
  const nowIso = new Date(started).toISOString();
  const rawUrl = (override?.url !== undefined ? override.url : settings.webhookUrl).trim();
  if (!rawUrl) {
    return {
      ok: false,
      statusCode: null,
      latencyMs: 0,
      error: 'Webhook URL is empty. Enter a Discord, Slack, Teams, Telegram, or Custom URL first.',
      message: 'Webhook URL is empty. Enter a Discord, Slack, Teams, Telegram, or Custom URL first.',
    };
  }

  const provider =
    override?.provider && override.provider !== 'auto'
      ? normalizeWebhookProvider(override.provider, rawUrl)
      : override?.url !== undefined
        ? detectWebhookProviderFromUrl(rawUrl)
        : settings.webhookProvider || detectWebhookProviderFromUrl(rawUrl);

  const secret = override?.secret !== undefined ? override.secret : settings.webhookSecret;
  const chatId = override?.chatId !== undefined ? override.chatId : settings.webhookChatId;

  let cleanUrl = '';
  try {
    cleanUrl = validateProviderEndpointUrl(rawUrl, provider);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid webhook URL.';
    return {
      ok: false,
      statusCode: null,
      latencyMs: Date.now() - started,
      error: msg,
      provider,
      message: msg,
    };
  }

  const sendRes = await sendProviderWebhook({
    url: cleanUrl,
    provider,
    secret,
    chatId,
    message: buildTestNotification(provider, nowIso),
  });
  const latencyMs = Date.now() - started;

  return {
    ok: sendRes.ok,
    statusCode: sendRes.statusCode,
    latencyMs,
    error: sendRes.ok ? null : (sendRes.error || 'Webhook test failed.'),
    provider,
    message: sendRes.ok
      ? `Test delivered cleanly (${provider.toUpperCase()}, HTTP ${sendRes.statusCode ?? 200}, ${latencyMs}ms).`
      : sendRes.error || 'Webhook test failed.',
  };
}

export async function deliverLeadToAllWebhooks(
  lead: ContactLead,
  settings: SiteSettings,
  attemptAt: string
): Promise<{
  attempted: number;
  errors: string[];
  lastStatusCode: number | null;
}> {
  const msg = buildLeadCreatedNotification(lead, attemptAt);
  const channels = await listWebhookChannelsInternal();
  const matchingChannels = channels.filter(
    (ch) => ch.enabled && ch.url && ch.events.includes('lead.created')
  );

  const primaryEnabled = Boolean(
    settings.webhookUrl && settings.webhookEvents.includes('lead.created')
  );

  let attempted = 0;
  const errors: string[] = [];
  let lastStatusCode: number | null = null;

  if (primaryEnabled) {
    attempted += 1;
    const provider = settings.webhookProvider || detectWebhookProviderFromUrl(settings.webhookUrl);
    const res = await sendProviderWebhook({
      url: settings.webhookUrl,
      provider,
      secret: settings.webhookSecret,
      chatId: settings.webhookChatId,
      message: msg,
    });
    if (res.statusCode !== null) lastStatusCode = res.statusCode;
    if (!res.ok && res.error) errors.push(res.error);
  }

  if (matchingChannels.length > 0) {
    const results = await Promise.all(
      matchingChannels.map(async (ch) => {
        const res = await sendProviderWebhook({
          url: ch.url,
          provider: ch.provider,
          secret: ch.secret,
          chatId: ch.chatId,
          message: msg,
        });
        await recordChannelDeliveryStatus(ch.id, res, attemptAt).catch(() => {});
        return { ch, res };
      })
    );
    for (const item of results) {
      attempted += 1;
      if (item.res.statusCode !== null) lastStatusCode = item.res.statusCode;
      if (!item.res.ok && item.res.error) {
        errors.push(`${item.ch.name}: ${item.res.error}`);
      }
    }
  }

  return { attempted, errors, lastStatusCode };
}

export async function dispatchSecurityAlertToWebhooks(
  alert: SecurityAlertRecord,
  eventType: WebhookEventType,
  settings: SiteSettings
): Promise<boolean> {
  const sentAt = new Date().toISOString();
  const msg = buildSecurityAlertNotification(alert, eventType, sentAt);
  const channels = await listWebhookChannelsInternal();
  const matchingChannels = channels.filter(
    (ch) => ch.enabled && ch.url && ch.events.includes(eventType)
  );
  const primaryMatches = Boolean(
    settings.webhookUrl && settings.webhookEvents.includes(eventType)
  );

  if (!primaryMatches && matchingChannels.length === 0) {
    return false;
  }

  let notifiedAny = false;

  const tasks: Array<Promise<void>> = [];

  if (primaryMatches) {
    const provider = settings.webhookProvider || detectWebhookProviderFromUrl(settings.webhookUrl);
    tasks.push(
      sendProviderWebhook({
        url: settings.webhookUrl,
        provider,
        secret: settings.webhookSecret,
        chatId: settings.webhookChatId,
        message: msg,
      })
        .then((res) => {
          if (res.ok) notifiedAny = true;
        })
        .catch(() => {})
    );
  }

  for (const ch of matchingChannels) {
    tasks.push(
      sendProviderWebhook({
        url: ch.url,
        provider: ch.provider,
        secret: ch.secret,
        chatId: ch.chatId,
        message: msg,
      })
        .then(async (res) => {
          if (res.ok) notifiedAny = true;
          await recordChannelDeliveryStatus(ch.id, res, sentAt).catch(() => {});
        })
        .catch(() => {})
    );
  }

  await Promise.all(tasks);
  return notifiedAny;
}
