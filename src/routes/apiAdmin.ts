import express, { Router } from 'express';
import type { Request, Response } from 'express';
import {
  adminSecurityHeaders,
  requireAdminApi,
  requireAdminCsrf,
} from '../middleware/auth';
import {
  exportTrafficInspectorCsv,
  getAnalyticsSummary,
  queryTrafficInspector,
} from '../services/analyticsService';
import {
  createPost,
  deletePost,
  listAllPosts,
  updatePost,
} from '../services/blogService';
import {
  getEditableSections,
  resetSectionOverride,
  saveSectionOverride,
} from '../services/cmsService';
import {
  deleteLead,
  exportLeadsCsv,
  listLeads,
  retryLeadWebhook,
  scanExistingLeadsForSpam,
  syncAllUnsyncedLeads,
  testGoogleSheetConnection,
  testSpamRules,
  testWebhook,
  updateLead,
} from '../services/leadService';
import {
  blockIpManually,
  querySecurityAlerts,
  unblockIp,
} from '../services/securityService';
import {
  getSiteSettingsPublic,
  updateSiteSettings,
} from '../services/settingsService';
import {
  createWebhookChannel,
  deleteWebhookChannel,
  listWebhookChannels,
  testWebhookChannelById,
  updateWebhookChannel,
} from '../services/webhookProviderService';
import {
  AppError,
  LEAD_STATUSES,
  LOCALES,
  SECURITY_ALERT_TYPES,
  SPAM_SENSITIVITIES,
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_PROVIDERS,
  WEBHOOK_SYNC_STATUSES,
} from '../types/cms';
import type {
  BlogPostInput,
  BotCategory,
  DeviceClass,
  LeadFilterQuery,
  LeadStatus,
  Locale,
  SecurityAlertType,
  SpamSensitivity,
  TrafficFilterQuery,
  WebhookEventType,
  WebhookProvider,
  WebhookSyncStatus,
} from '../types/cms';

function extractSingleParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

function readBodyRecord(req: Request): Record<string, unknown> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  return {};
}

function readOptionalString(obj: Record<string, unknown>, key: string): string | undefined {
  const val = obj[key];
  return typeof val === 'string' ? val : undefined;
}

function parseBlogBody(body: Record<string, unknown>): BlogPostInput {
  const reqStr = (key: string): string => (typeof body[key] === 'string' ? (body[key] as string) : '');
  const rawReadingTime = body.readingTimeMin;
  const readingTimeMin =
    typeof rawReadingTime === 'number' && Number.isFinite(rawReadingTime)
      ? rawReadingTime
      : typeof rawReadingTime === 'string' && rawReadingTime.trim() !== ''
        ? Number(rawReadingTime)
        : undefined;

  return {
    slug: reqStr('slug'),
    status: body.status === 'published' ? 'published' : 'draft',
    categoryEn: reqStr('categoryEn'),
    categoryAr: reqStr('categoryAr'),
    titleEn: reqStr('titleEn'),
    titleAr: reqStr('titleAr'),
    excerptEn: reqStr('excerptEn'),
    excerptAr: reqStr('excerptAr'),
    bodyEn: reqStr('bodyEn'),
    bodyAr: reqStr('bodyAr'),
    featuredImage: readOptionalString(body, 'featuredImage'),
    featuredImageAltEn: readOptionalString(body, 'featuredImageAltEn'),
    featuredImageAltAr: readOptionalString(body, 'featuredImageAltAr'),
    authorName: readOptionalString(body, 'authorName'),
    readingTimeMin: readingTimeMin !== undefined && Number.isFinite(readingTimeMin) ? readingTimeMin : undefined,
    seoTitleEn: readOptionalString(body, 'seoTitleEn'),
    seoTitleAr: readOptionalString(body, 'seoTitleAr'),
    seoDescEn: readOptionalString(body, 'seoDescEn'),
    seoDescAr: readOptionalString(body, 'seoDescAr'),
  };
}

function parseLeadFilters(query: Request['query']): LeadFilterQuery {
  const rawStatus = typeof query.status === 'string' ? query.status.trim() : '';
  const rawLocale = typeof query.locale === 'string' ? query.locale.trim() : '';
  const rawWebhook = typeof query.webhookStatus === 'string' ? query.webhookStatus.trim() : '';
  const rawQ = typeof query.q === 'string' ? query.q.trim() : '';

  const status = (LEAD_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as LeadStatus)
    : undefined;
  const locale = (LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : undefined;
  const webhookStatus = (WEBHOOK_SYNC_STATUSES as readonly string[]).includes(rawWebhook)
    ? (rawWebhook as WebhookSyncStatus)
    : undefined;

  return {
    status,
    locale,
    webhookStatus,
    q: rawQ || undefined,
  };
}

export const apiAdminRouter: Router = express.Router();

apiAdminRouter.use(adminSecurityHeaders);
apiAdminRouter.use(requireAdminApi);

// Session endpoint
apiAdminRouter.get('/session', (req: Request, res: Response): void => {
  res.status(200).json({
    ok: true,
    user: req.adminUser ?? null,
    csrfToken: req.adminSession?.csrfToken ?? '',
  });
});

// All write endpoints require CSRF middleware
apiAdminRouter.use(requireAdminCsrf);

// CMS Content Endpoints
apiAdminRouter.get('/content', async (_req: Request, res: Response): Promise<void> => {
  const sections = await getEditableSections();
  res.status(200).json({
    ok: true,
    sections,
  });
});

apiAdminRouter.put('/content/:sectionKey', async (req: Request, res: Response): Promise<void> => {
  const sectionKey = extractSingleParam(req.params.sectionKey);
  const body = readBodyRecord(req);
  const enPayload = body.en ?? {};
  const arPayload = body.ar ?? {};
  const section = await saveSectionOverride(sectionKey, enPayload, arPayload);
  res.status(200).json({ ok: true, section });
});

apiAdminRouter.delete('/content/:sectionKey', async (req: Request, res: Response): Promise<void> => {
  const sectionKey = extractSingleParam(req.params.sectionKey);
  const section = await resetSectionOverride(sectionKey);
  res.status(200).json({ ok: true, section });
});

// Blog Manager CRUD Endpoints
apiAdminRouter.get('/posts', async (_req: Request, res: Response): Promise<void> => {
  const posts = await listAllPosts();
  res.status(200).json({ ok: true, posts });
});

apiAdminRouter.post('/posts', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const post = await createPost(parseBlogBody(body));
  res.status(201).json({ ok: true, post });
});

apiAdminRouter.put('/posts/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const body = readBodyRecord(req);
  const post = await updatePost(id, parseBlogBody(body));
  if (!post) {
    res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true, post });
});

apiAdminRouter.delete('/posts/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const deleted = await deletePost(id);
  if (!deleted) {
    res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true });
});

// Contact Inbox & CSV Export & Webhook Retry
apiAdminRouter.get('/leads', async (req: Request, res: Response): Promise<void> => {
  const filters = parseLeadFilters(req.query);
  const leads = await listLeads(filters);
  res.status(200).json({ ok: true, leads });
});

apiAdminRouter.get('/leads/export.csv', async (req: Request, res: Response): Promise<void> => {
  const filters = parseLeadFilters(req.query);
  const csv = await exportLeadsCsv(filters);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="insource-leads.csv"');
  res.status(200).send(csv);
});

apiAdminRouter.patch('/leads/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const body = readBodyRecord(req);
  const rawStatus = readOptionalString(body, 'status');
  const status =
    rawStatus !== undefined && (LEAD_STATUSES as readonly string[]).includes(rawStatus)
      ? (rawStatus as LeadStatus)
      : undefined;
  if (rawStatus !== undefined && status === undefined) {
    throw new AppError(
      400,
      'Invalid lead status. Use New, Replied, Archived, or Spam.',
      'INVALID_LEAD_STATUS'
    );
  }

  const adminNotes = readOptionalString(body, 'adminNotes');
  const markNotSpam = body.markNotSpam === true;
  const markAsSpam = body.markAsSpam === true;
  const blockSenderDomain = body.blockSenderDomain === true;

  const lead = await updateLead(id, {
    status,
    adminNotes,
    markNotSpam,
    markAsSpam,
    blockSenderDomain,
  });
  if (!lead) {
    res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
    return;
  }

  const settings = blockSenderDomain ? await getSiteSettingsPublic() : undefined;
  res.status(200).json({ ok: true, lead, ...(settings ? { settings } : {}) });
});

apiAdminRouter.delete('/leads/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const deleted = await deleteLead(id);
  if (!deleted) {
    res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true });
});

apiAdminRouter.post('/leads/scan-spam', async (_req: Request, res: Response): Promise<void> => {
  const result = await scanExistingLeadsForSpam();
  res.status(200).json({ ok: true, result });
});

apiAdminRouter.post('/leads/sync-all', async (_req: Request, res: Response): Promise<void> => {
  const result = await syncAllUnsyncedLeads();
  res.status(200).json({ ok: true, result });
});

apiAdminRouter.post('/leads/:id/retry-sync', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const lead = await retryLeadWebhook(id);
  if (!lead) {
    res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true, lead });
});

// Analytics Endpoint
apiAdminRouter.get('/analytics', async (req: Request, res: Response): Promise<void> => {
  const rawDays = typeof req.query.days === 'string' ? Number(req.query.days) : 30;
  const days = Number.isFinite(rawDays) && rawDays > 0 ? rawDays : 30;
  const summary = await getAnalyticsSummary(days);
  res.status(200).json({ ok: true, ...summary });
});

// Settings, Google Sheets Direct Sync, Spam Rules & Webhook Test
apiAdminRouter.get('/settings', async (_req: Request, res: Response): Promise<void> => {
  const settings = await getSiteSettingsPublic();
  res.status(200).json({ ok: true, settings });
});

function parseOptionalNumber(obj: Record<string, unknown>, key: string): number | undefined {
  const val = obj[key];
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim().length > 0) {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function parseOptionalEvents(val: unknown): WebhookEventType[] | undefined {
  if (!Array.isArray(val)) return undefined;
  return val
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim())
    .filter((v): v is WebhookEventType =>
      (WEBHOOK_EVENT_TYPES as readonly string[]).includes(v)
    );
}

function parseOptionalProvider(val: unknown): WebhookProvider | 'auto' | undefined {
  if (typeof val !== 'string') return undefined;
  const clean = val.trim().toLowerCase();
  if (clean === 'auto') return 'auto';
  if ((WEBHOOK_PROVIDERS as readonly string[]).includes(clean)) {
    return clean as WebhookProvider;
  }
  return undefined;
}

function parseTrafficQuery(req: Request): TrafficFilterQuery {
  const qStr = (k: string): string => {
    const v = req.query[k];
    return typeof v === 'string' ? v.trim() : '';
  };
  const rawBot = qStr('botCategory');
  const botCategory: BotCategory | '' =
    rawBot === 'human' ||
    rawBot === 'suspected_bot' ||
    rawBot === 'verified_crawler' ||
    rawBot === 'ai_crawler'
      ? rawBot
      : '';
  const rawDev = qStr('device');
  const device: DeviceClass | '' =
    rawDev === 'desktop' || rawDev === 'mobile' || rawDev === 'tablet' || rawDev === 'bot'
      ? rawDev
      : '';
  const rawLoc = qStr('locale');
  const locale: Locale | '' = rawLoc === 'en' || rawLoc === 'ar' ? rawLoc : '';
  const rawJs = qStr('js');
  const js: 'verified' | 'no_js' | 'engaged' | '' =
    rawJs === 'verified' || rawJs === 'no_js' || rawJs === 'engaged' ? rawJs : '';
  const rawSort = qStr('sort');
  const sort: TrafficFilterQuery['sort'] =
    rawSort === 'risk_desc' || rawSort === 'duration_desc' || rawSort === 'scroll_desc'
      ? rawSort
      : 'newest';

  const page = Math.max(1, Number.parseInt(qStr('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(10, Number.parseInt(qStr('limit') || '25', 10) || 25));

  return {
    range: qStr('range') || '30d',
    from: qStr('from') || undefined,
    to: qStr('to') || undefined,
    country: qStr('country') || undefined,
    botCategory,
    device,
    platform: qStr('platform') || undefined,
    locale,
    browser: qStr('browser') || undefined,
    os: qStr('os') || undefined,
    js,
    q: qStr('q') || undefined,
    sort,
    page,
    limit,
  };
}

// =========================================================================
// TRAFFIC INSPECTOR ROUTES
// =========================================================================

apiAdminRouter.get('/analytics/traffic', async (req: Request, res: Response): Promise<void> => {
  const traffic = await queryTrafficInspector(parseTrafficQuery(req));
  res.status(200).json({ ok: true, traffic });
});

apiAdminRouter.get(
  '/analytics/traffic/export.csv',
  async (req: Request, res: Response): Promise<void> => {
    const csv = await exportTrafficInspectorCsv(parseTrafficQuery(req));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="insource-traffic.csv"');
    res.status(200).send(csv);
  }
);

// =========================================================================
// SECURITY ALERTS & IP LOCKOUT ROUTES
// =========================================================================

apiAdminRouter.get('/security/alerts', async (req: Request, res: Response): Promise<void> => {
  const qStr = (k: string): string => {
    const v = req.query[k];
    return typeof v === 'string' ? v.trim() : '';
  };
  const rawType = qStr('eventType');
  const eventType: SecurityAlertType | '' = (SECURITY_ALERT_TYPES as readonly string[]).includes(
    rawType
  )
    ? (rawType as SecurityAlertType)
    : '';
  const page = Math.max(1, Number.parseInt(qStr('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(10, Number.parseInt(qStr('limit') || '25', 10) || 25));

  const data = await querySecurityAlerts({
    eventType,
    country: qStr('country') || undefined,
    range: qStr('range') || '30d',
    from: qStr('from') || undefined,
    to: qStr('to') || undefined,
    q: qStr('q') || undefined,
    page,
    limit,
  });
  res.status(200).json({ ok: true, security: data });
});

apiAdminRouter.post('/security/blocked-ips', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const ip = readOptionalString(body, 'ip') ?? '';
  const reason = readOptionalString(body, 'reason');
  const durationMinutes = parseOptionalNumber(body, 'durationMinutes');
  const record = await blockIpManually({
    ip,
    reason,
    durationMinutes: durationMinutes ?? null,
    adminUsername: req.adminUser?.username ?? 'admin',
    req,
  });
  res.status(201).json({ ok: true, blockedIp: record });
});

apiAdminRouter.delete(
  '/security/blocked-ips/:ip',
  async (req: Request, res: Response): Promise<void> => {
    const ip = decodeURIComponent(extractSingleParam(req.params.ip));
    const unblocked = await unblockIp(ip, req.adminUser?.username ?? 'admin');
    res.status(200).json({ ok: true, unblocked, ip });
  }
);

// =========================================================================
// MULTI-PROVIDER WEBHOOK CHANNELS CRUD
// =========================================================================

apiAdminRouter.get('/webhooks', async (_req: Request, res: Response): Promise<void> => {
  const channels = await listWebhookChannels();
  res.status(200).json({ ok: true, channels });
});

apiAdminRouter.post('/webhooks', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const channel = await createWebhookChannel({
    name: readOptionalString(body, 'name') ?? '',
    provider: parseOptionalProvider(body.provider),
    url: readOptionalString(body, 'url') ?? '',
    secret: readOptionalString(body, 'secret'),
    chatId: readOptionalString(body, 'chatId'),
    enabled: body.enabled !== false,
    events: parseOptionalEvents(body.events),
  });
  res.status(201).json({ ok: true, channel });
});

apiAdminRouter.patch('/webhooks/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const body = readBodyRecord(req);
  const channel = await updateWebhookChannel(id, {
    name: readOptionalString(body, 'name'),
    provider: parseOptionalProvider(body.provider),
    url: readOptionalString(body, 'url'),
    secret: readOptionalString(body, 'secret'),
    clearSecret: body.clearSecret === true,
    chatId: readOptionalString(body, 'chatId'),
    enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
    events: parseOptionalEvents(body.events),
  });
  res.status(200).json({ ok: true, channel });
});

apiAdminRouter.delete('/webhooks/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const deleted = await deleteWebhookChannel(id);
  if (!deleted) {
    throw new AppError(404, 'Webhook channel not found.', 'WEBHOOK_NOT_FOUND');
  }
  res.status(200).json({ ok: true, deleted: true });
});

apiAdminRouter.post('/webhooks/:id/test', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const { result, channel } = await testWebhookChannelById(id);
  res.status(200).json({ ok: true, result, channel });
});

// =========================================================================
// SETTINGS ROUTES
// =========================================================================

apiAdminRouter.put('/settings', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const rawSensitivity = readOptionalString(body, 'spamSensitivity');
  const spamSensitivity =
    rawSensitivity !== undefined &&
    (SPAM_SENSITIVITIES as readonly string[]).includes(rawSensitivity.trim().toLowerCase())
      ? (rawSensitivity.trim().toLowerCase() as SpamSensitivity)
      : undefined;
  if (rawSensitivity !== undefined && spamSensitivity === undefined) {
    throw new AppError(
      400,
      'Invalid spam sensitivity. Use relaxed, balanced, or strict.',
      'INVALID_SPAM_SENSITIVITY'
    );
  }

  const settings = await updateSiteSettings({
    webhookUrl: readOptionalString(body, 'webhookUrl'),
    webhookSecret: readOptionalString(body, 'webhookSecret'),
    webhookProvider: parseOptionalProvider(body.webhookProvider),
    webhookEvents: parseOptionalEvents(body.webhookEvents),
    webhookChatId: readOptionalString(body, 'webhookChatId'),
    googleSheetUrl: readOptionalString(body, 'googleSheetUrl'),
    googleSheetTab: readOptionalString(body, 'googleSheetTab'),
    googleServiceAccountJson: readOptionalString(body, 'googleServiceAccountJson'),
    clearGoogleServiceAccount: body.clearGoogleServiceAccount === true,
    umamiWebsiteId: readOptionalString(body, 'umamiWebsiteId'),
    umamiScriptUrl: readOptionalString(body, 'umamiScriptUrl'),
    ga4MeasurementId: readOptionalString(body, 'ga4MeasurementId'),
    spamSensitivity,
    spamBlockedKeywords: readOptionalString(body, 'spamBlockedKeywords'),
    spamBlockedDomains: readOptionalString(body, 'spamBlockedDomains'),
    spamAllowedDomains: readOptionalString(body, 'spamAllowedDomains'),
    loginMaxAttempts: parseOptionalNumber(body, 'loginMaxAttempts'),
    loginWindowMinutes: parseOptionalNumber(body, 'loginWindowMinutes'),
    loginBlockMinutes: parseOptionalNumber(body, 'loginBlockMinutes'),
  });
  res.status(200).json({ ok: true, settings });
});

apiAdminRouter.post(
  '/settings/test-google-sheet',
  async (_req: Request, res: Response): Promise<void> => {
    const result = await testGoogleSheetConnection();
    const settings = await getSiteSettingsPublic();
    res.status(200).json({ ok: true, result, settings });
  }
);

apiAdminRouter.post('/settings/test-webhook', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const url = readOptionalString(body, 'url');
  const provider = parseOptionalProvider(body.provider);
  const secret = readOptionalString(body, 'secret');
  const chatId = readOptionalString(body, 'chatId');
  const hasOverride =
    url !== undefined || provider !== undefined || secret !== undefined || chatId !== undefined;
  const result = await testWebhook(
    hasOverride ? { url, provider, secret, chatId } : undefined
  );
  res.status(200).json({ ok: true, result });
});

apiAdminRouter.post('/settings/test-spam', async (req: Request, res: Response): Promise<void> => {
  const body = readBodyRecord(req);
  const fullName = readOptionalString(body, 'fullName');
  const email = readOptionalString(body, 'email');
  const company = readOptionalString(body, 'company');
  const phone = readOptionalString(body, 'phone');
  const focusArea = readOptionalString(body, 'focusArea');
  const message = readOptionalString(body, 'message');
  const payload: Parameters<typeof testSpamRules>[0] = {};
  if (fullName !== undefined) payload.fullName = fullName;
  if (email !== undefined) payload.email = email;
  if (company !== undefined) payload.company = company;
  if (phone !== undefined) payload.phone = phone;
  if (focusArea !== undefined) payload.focusArea = focusArea;
  if (message !== undefined) payload.message = message;
  const result = await testSpamRules(payload);
  res.status(200).json({ ok: true, result });
});
