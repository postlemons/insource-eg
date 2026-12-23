import express, { Router } from 'express';
import type { Request, Response } from 'express';
import {
  adminSecurityHeaders,
  requireAdminApi,
  requireAdminCsrf,
} from '../middleware/auth';
import { getAnalyticsSummary } from '../services/analyticsService';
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
  getSiteSettingsPublic,
  updateSiteSettings,
} from '../services/settingsService';
import {
  AppError,
  LEAD_STATUSES,
  LOCALES,
  SPAM_SENSITIVITIES,
  WEBHOOK_SYNC_STATUSES,
} from '../types/cms';
import type {
  BlogPostInput,
  LeadFilterQuery,
  LeadStatus,
  Locale,
  SpamSensitivity,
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

apiAdminRouter.post('/settings/test-webhook', async (_req: Request, res: Response): Promise<void> => {
  const result = await testWebhook();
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
