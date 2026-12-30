import { getCollections } from '../db/database';
import { AppError, SITE_SETTING_KEYS, SPAM_SENSITIVITIES } from '../types/cms';
import type {
  AnalyticsConfig,
  SiteSettings,
  SiteSettingsPublicDto,
  SpamSensitivity,
  UpdateSiteSettingsInput,
} from '../types/cms';
import {
  clearGoogleSheetsCaches,
  encryptServiceAccountKey,
  parseGoogleSheetUrl,
  resolveGoogleCredentials,
  validateAndExtractServiceAccountJson,
} from './googleSheetsService';
import { normalizeSpamSensitivity, parseRuleList } from './spamService';
import {
  detectWebhookProviderFromUrl,
  normalizeWebhookEvents,
  normalizeWebhookProvider,
  validateProviderEndpointUrl,
} from './webhookProviderService';

const DEFAULT_UMAMI_SCRIPT_URL = 'https://cloud.umami.is/script.js';
const UMAMI_ID_REGEX = /^[A-Za-z0-9_-]{4,128}$/;
const GA4_ID_REGEX = /^G-[A-Z0-9]{4,32}$/i;

export const DEFAULT_LOGIN_MAX_ATTEMPTS = 5;
export const DEFAULT_LOGIN_WINDOW_MINUTES = 15;
export const DEFAULT_LOGIN_BLOCK_MINUTES = 30;

function parseBoundedInt(raw: string | number | undefined, fallback: number, min: number, max: number): number {
  const n = typeof raw === 'number' ? raw : Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function validateWebhookUrl(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return '';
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

  return parsed.toString();
}

export function isValidWebhookUrl(raw: string): boolean {
  if (!raw || raw.trim().length === 0) {
    return false;
  }
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateUmamiScriptUrl(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return '';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(400, 'Invalid Umami script URL.', 'INVALID_UMAMI_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(
      400,
      'Umami script URL must use http:// or https://.',
      'INVALID_UMAMI_URL'
    );
  }

  return parsed.toString();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const { siteSettings } = getCollections();
  const docs = await siteSettings
    .find({ key: { $in: [...SITE_SETTING_KEYS] } }, { projection: { _id: 0, key: 1, value: 1 } })
    .toArray();

  const map = new Map<string, string>();
  for (const doc of docs) {
    if (typeof doc.key === 'string') {
      map.set(doc.key, typeof doc.value === 'string' ? doc.value : '');
    }
  }

  const webhookUrl = map.get('webhook_url') ?? '';
  const storedProvider = map.get('webhook_provider') ?? '';
  const webhookProvider = storedProvider
    ? normalizeWebhookProvider(storedProvider, webhookUrl)
    : detectWebhookProviderFromUrl(webhookUrl);
  const webhookEvents = normalizeWebhookEvents(map.get('webhook_events') ?? '', webhookProvider);

  return {
    webhookUrl,
    webhookSecret: map.get('webhook_secret') ?? '',
    webhookProvider,
    webhookEvents,
    webhookChatId: map.get('webhook_chat_id') ?? '',
    googleSheetUrl: map.get('google_sheet_url') ?? '',
    googleSheetId: map.get('google_sheet_id') ?? '',
    googleSheetTab: map.get('google_sheet_tab') ?? '',
    googleSheetTitle: map.get('google_sheet_title') ?? '',
    googleSaEmail: map.get('google_sa_email') ?? '',
    googleSaPrivateKeyEnc: map.get('google_sa_private_key_enc') ?? '',
    umamiWebsiteId: map.get('umami_website_id') ?? '',
    umamiScriptUrl: map.get('umami_script_url') ?? '',
    ga4MeasurementId: map.get('ga4_measurement_id') ?? '',
    spamSensitivity: normalizeSpamSensitivity(map.get('spam_sensitivity')),
    spamBlockedKeywords: map.get('spam_blocked_keywords') ?? '',
    spamBlockedDomains: map.get('spam_blocked_domains') ?? '',
    spamAllowedDomains: map.get('spam_allowed_domains') ?? '',
    loginMaxAttempts: parseBoundedInt(map.get('login_max_attempts'), DEFAULT_LOGIN_MAX_ATTEMPTS, 3, 50),
    loginWindowMinutes: parseBoundedInt(map.get('login_window_minutes'), DEFAULT_LOGIN_WINDOW_MINUTES, 5, 120),
    loginBlockMinutes: parseBoundedInt(map.get('login_block_minutes'), DEFAULT_LOGIN_BLOCK_MINUTES, 5, 1440),
  };
}

export async function getSiteSettingsPublic(): Promise<SiteSettingsPublicDto> {
  const s = await getSiteSettings();
  const resolvedCreds = resolveGoogleCredentials(s);
  return {
    webhookUrl: s.webhookUrl,
    webhookSecretSet: s.webhookSecret.length > 0,
    webhookProvider: s.webhookProvider,
    webhookEvents: s.webhookEvents,
    webhookChatId: s.webhookChatId,
    googleSheetUrl: s.googleSheetUrl,
    googleSheetId: s.googleSheetId,
    googleSheetTab: s.googleSheetTab,
    googleSheetTitle: s.googleSheetTitle,
    googleServiceAccountEmail: resolvedCreds?.clientEmail ?? '',
    googleServiceAccountConfigured: Boolean(resolvedCreds),
    googleServiceAccountSource: resolvedCreds?.source ?? 'none',
    umamiWebsiteId: s.umamiWebsiteId,
    umamiScriptUrl: s.umamiScriptUrl,
    ga4MeasurementId: s.ga4MeasurementId,
    spamSensitivity: s.spamSensitivity,
    spamBlockedKeywords: s.spamBlockedKeywords,
    spamBlockedDomains: s.spamBlockedDomains,
    spamAllowedDomains: s.spamAllowedDomains,
    loginMaxAttempts: s.loginMaxAttempts,
    loginWindowMinutes: s.loginWindowMinutes,
    loginBlockMinutes: s.loginBlockMinutes,
  };
}

export async function cacheGoogleSheetMetadata(title: string): Promise<void> {
  const cleanTitle = title.trim().slice(0, 160);
  if (!cleanTitle) return;
  const { siteSettings } = getCollections();
  const nowIso = new Date().toISOString();
  await siteSettings.updateOne(
    { key: 'google_sheet_title' },
    { $set: { key: 'google_sheet_title', value: cleanTitle, updatedAt: nowIso } },
    { upsert: true }
  );
}

export async function appendSpamBlockedDomain(domain: string): Promise<boolean> {
  const clean = domain.trim().toLowerCase();
  if (!clean || clean.length < 3 || !clean.includes('.')) return false;
  const current = await getSiteSettings();
  const existing = parseRuleList(current.spamBlockedDomains);
  if (existing.includes(clean)) return false;
  existing.push(clean);
  const nextVal = existing.join('\n').slice(0, 4000);
  const { siteSettings } = getCollections();
  const nowIso = new Date().toISOString();
  await siteSettings.updateOne(
    { key: 'spam_blocked_domains' },
    { $set: { key: 'spam_blocked_domains', value: nextVal, updatedAt: nowIso } },
    { upsert: true }
  );
  return true;
}

function sanitizeMultilineRuleText(raw: string, maxLen: number): string {
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n')
    .slice(0, maxLen);
}

export async function updateSiteSettings(
  input: UpdateSiteSettingsInput
): Promise<SiteSettingsPublicDto> {
  const { siteSettings } = getCollections();
  const nowIso = new Date().toISOString();
  const updates: Array<[string, string]> = [];
  let shouldClearGoogleCache = false;

  let resolvedProviderForEvents = detectWebhookProviderFromUrl(input.webhookUrl ?? '');

  if (input.webhookUrl !== undefined || input.webhookProvider !== undefined) {
    const current = await getSiteSettings();
    const rawUrl = input.webhookUrl !== undefined ? input.webhookUrl : current.webhookUrl;
    const provider =
      input.webhookProvider !== undefined && input.webhookProvider !== 'auto'
        ? normalizeWebhookProvider(input.webhookProvider, rawUrl)
        : input.webhookUrl !== undefined
          ? detectWebhookProviderFromUrl(rawUrl)
          : current.webhookProvider;
    resolvedProviderForEvents = provider;
    const cleanUrl = rawUrl.trim() ? validateProviderEndpointUrl(rawUrl, provider) : '';
    if (input.webhookUrl !== undefined) {
      updates.push(['webhook_url', cleanUrl]);
    }
    updates.push(['webhook_provider', cleanUrl ? provider : 'custom']);
    if (!cleanUrl) {
      updates.push(['webhook_events', '']);
    } else if (input.webhookEvents === undefined && input.webhookUrl !== undefined && provider !== current.webhookProvider) {
      // Auto-select sensible default events when switching to Discord/Slack/Teams/Telegram vs Custom JSON
      const autoEv = normalizeWebhookEvents('', provider);
      updates.push(['webhook_events', autoEv.join(',')]);
    }
  }

  if (input.webhookEvents !== undefined) {
    const cleanEvents = normalizeWebhookEvents(input.webhookEvents, resolvedProviderForEvents);
    updates.push(['webhook_events', cleanEvents.join(',')]);
  }

  if (input.webhookChatId !== undefined) {
    updates.push(['webhook_chat_id', input.webhookChatId.trim().slice(0, 64)]);
  }

  if (input.webhookSecret !== undefined) {
    const trimmed = input.webhookSecret.trim();
    if (trimmed.length > 256) {
      throw new AppError(400, 'Webhook secret exceeds 256 characters.', 'INVALID_WEBHOOK_SECRET');
    }
    updates.push(['webhook_secret', trimmed]);
  }

  if (input.googleSheetUrl !== undefined) {
    const parsed = parseGoogleSheetUrl(input.googleSheetUrl);
    updates.push(['google_sheet_url', parsed.canonicalUrl]);
    updates.push(['google_sheet_id', parsed.spreadsheetId]);
    if (!parsed.spreadsheetId) {
      updates.push(['google_sheet_title', '']);
    }
    shouldClearGoogleCache = true;
  }

  if (input.googleSheetTab !== undefined) {
    const cleanTab = input.googleSheetTab.trim().slice(0, 100);
    if (/[\r\n]/.test(cleanTab)) {
      throw new AppError(400, 'Sheet tab name cannot contain line breaks.', 'INVALID_SHEET_TAB');
    }
    updates.push(['google_sheet_tab', cleanTab]);
    shouldClearGoogleCache = true;
  }

  if (input.clearGoogleServiceAccount === true) {
    updates.push(['google_sa_email', '']);
    updates.push(['google_sa_private_key_enc', '']);
    shouldClearGoogleCache = true;
  } else if (input.googleServiceAccountJson !== undefined && input.googleServiceAccountJson.trim().length > 0) {
    const extracted = validateAndExtractServiceAccountJson(input.googleServiceAccountJson);
    const encryptedKey = encryptServiceAccountKey(extracted.privateKey);
    updates.push(['google_sa_email', extracted.clientEmail]);
    updates.push(['google_sa_private_key_enc', encryptedKey]);
    shouldClearGoogleCache = true;
  }

  if (input.umamiWebsiteId !== undefined) {
    const trimmed = input.umamiWebsiteId.trim();
    if (trimmed.length > 0 && !UMAMI_ID_REGEX.test(trimmed)) {
      throw new AppError(
        400,
        'Umami Website ID must be 4-128 alphanumeric, dash, or underscore characters.',
        'INVALID_UMAMI_ID'
      );
    }
    updates.push(['umami_website_id', trimmed]);
  }

  if (input.umamiScriptUrl !== undefined) {
    updates.push(['umami_script_url', validateUmamiScriptUrl(input.umamiScriptUrl)]);
  }

  if (input.ga4MeasurementId !== undefined) {
    const trimmed = input.ga4MeasurementId.trim();
    if (trimmed.length > 0 && !GA4_ID_REGEX.test(trimmed)) {
      throw new AppError(
        400,
        'GA4 Measurement ID must match G-XXXXXXXX format.',
        'INVALID_GA4_ID'
      );
    }
    updates.push(['ga4_measurement_id', trimmed.toUpperCase()]);
  }

  if (input.spamSensitivity !== undefined) {
    const clean = String(input.spamSensitivity).trim().toLowerCase();
    if (!(SPAM_SENSITIVITIES as readonly string[]).includes(clean)) {
      throw new AppError(
        400,
        'Invalid spam sensitivity. Use relaxed, balanced, or strict.',
        'INVALID_SPAM_SENSITIVITY'
      );
    }
    updates.push(['spam_sensitivity', clean as SpamSensitivity]);
  }

  if (input.spamBlockedKeywords !== undefined) {
    updates.push(['spam_blocked_keywords', sanitizeMultilineRuleText(input.spamBlockedKeywords, 4000)]);
  }

  if (input.spamBlockedDomains !== undefined) {
    updates.push([
      'spam_blocked_domains',
      sanitizeMultilineRuleText(input.spamBlockedDomains.toLowerCase(), 4000),
    ]);
  }

  if (input.spamAllowedDomains !== undefined) {
    updates.push([
      'spam_allowed_domains',
      sanitizeMultilineRuleText(input.spamAllowedDomains.toLowerCase(), 4000),
    ]);
  }

  if (input.loginMaxAttempts !== undefined) {
    updates.push([
      'login_max_attempts',
      String(parseBoundedInt(input.loginMaxAttempts, DEFAULT_LOGIN_MAX_ATTEMPTS, 3, 50)),
    ]);
  }

  if (input.loginWindowMinutes !== undefined) {
    updates.push([
      'login_window_minutes',
      String(parseBoundedInt(input.loginWindowMinutes, DEFAULT_LOGIN_WINDOW_MINUTES, 5, 120)),
    ]);
  }

  if (input.loginBlockMinutes !== undefined) {
    updates.push([
      'login_block_minutes',
      String(parseBoundedInt(input.loginBlockMinutes, DEFAULT_LOGIN_BLOCK_MINUTES, 5, 1440)),
    ]);
  }

  if (updates.length > 0) {
    await Promise.all(
      updates.map(([key, value]) =>
        siteSettings.updateOne(
          { key },
          { $set: { key, value, updatedAt: nowIso } },
          { upsert: true }
        )
      )
    );
  }

  if (shouldClearGoogleCache) {
    clearGoogleSheetsCaches();
  }

  return getSiteSettingsPublic();
}

export async function getAnalyticsConfig(): Promise<AnalyticsConfig> {
  const s = await getSiteSettings();
  const umamiId = UMAMI_ID_REGEX.test(s.umamiWebsiteId.trim()) ? s.umamiWebsiteId.trim() : '';
  const ga4Id = GA4_ID_REGEX.test(s.ga4MeasurementId.trim())
    ? s.ga4MeasurementId.trim().toUpperCase()
    : '';
  let umamiScript = '';
  if (umamiId) {
    const rawScript = s.umamiScriptUrl.trim();
    if (rawScript) {
      try {
        const u = new URL(rawScript);
        umamiScript =
          u.protocol === 'http:' || u.protocol === 'https:'
            ? u.toString()
            : DEFAULT_UMAMI_SCRIPT_URL;
      } catch {
        umamiScript = DEFAULT_UMAMI_SCRIPT_URL;
      }
    } else {
      umamiScript = DEFAULT_UMAMI_SCRIPT_URL;
    }
  }

  return {
    umamiWebsiteId: umamiId,
    umamiScriptUrl: umamiScript,
    ga4MeasurementId: ga4Id,
  };
}
