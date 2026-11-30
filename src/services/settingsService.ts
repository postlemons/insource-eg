import { getDb, readString } from '../db/database';
import { AppError, SITE_SETTING_KEYS } from '../types/cms';
import type {
  AnalyticsConfig,
  DatabaseRow,
  SiteSettings,
  SiteSettingsPublicDto,
  UpdateSiteSettingsInput,
} from '../types/cms';

const DEFAULT_UMAMI_SCRIPT_URL = 'https://cloud.umami.is/script.js';
const UMAMI_ID_REGEX = /^[A-Za-z0-9_-]{4,128}$/;
const GA4_ID_REGEX = /^G-[A-Z0-9]{4,32}$/i;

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

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT key, value FROM site_settings WHERE key IN (${SITE_SETTING_KEYS.map(() => '?').join(', ')})`
    )
    .all(...SITE_SETTING_KEYS) as DatabaseRow[];

  const map = new Map<string, string>();
  for (const row of rows) {
    const k = readString(row, 'key');
    const v = readString(row, 'value');
    if (k) {
      map.set(k, v);
    }
  }

  return {
    webhookUrl: map.get('webhook_url') ?? '',
    webhookSecret: map.get('webhook_secret') ?? '',
    umamiWebsiteId: map.get('umami_website_id') ?? '',
    umamiScriptUrl: map.get('umami_script_url') ?? '',
    ga4MeasurementId: map.get('ga4_measurement_id') ?? '',
  };
}

export function getSiteSettingsPublic(): SiteSettingsPublicDto {
  const s = getSiteSettings();
  return {
    webhookUrl: s.webhookUrl,
    webhookSecretSet: s.webhookSecret.length > 0,
    umamiWebsiteId: s.umamiWebsiteId,
    umamiScriptUrl: s.umamiScriptUrl,
    ga4MeasurementId: s.ga4MeasurementId,
  };
}

export function updateSiteSettings(input: UpdateSiteSettingsInput): SiteSettingsPublicDto {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const updates: Array<[string, string]> = [];

  if (input.webhookUrl !== undefined) {
    updates.push(['webhook_url', validateWebhookUrl(input.webhookUrl)]);
  }

  if (input.webhookSecret !== undefined) {
    const trimmed = input.webhookSecret.trim();
    if (trimmed.length > 256) {
      throw new AppError(400, 'Webhook secret exceeds 256 characters.', 'INVALID_WEBHOOK_SECRET');
    }
    updates.push(['webhook_secret', trimmed]);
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

  if (updates.length > 0) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const stmt = db.prepare(
        'INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)'
      );
      for (const [key, value] of updates) {
        stmt.run(key, value, nowIso);
      }
      db.exec('COMMIT');
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      throw err;
    }
  }

  return getSiteSettingsPublic();
}

export function getAnalyticsConfig(): AnalyticsConfig {
  const s = getSiteSettings();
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
