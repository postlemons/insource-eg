import express, { Router } from 'express';
import type { Request, Response } from 'express';
import {
  adminSecurityHeaders,
  requireAdminApi,
  requireAdminCsrf,
  verifyCsrfToken,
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
  exportLeadsCsv,
  listLeads,
  retryLeadWebhook,
  testWebhook,
  updateLead,
} from '../services/leadService';
import {
  deleteMediaAsset,
  listBuiltinImages,
  listMediaAssets,
  parseMultipartFormData,
  saveJsonBase64Media,
  saveUploadedMedia,
} from '../services/mediaService';
import {
  getSiteSettingsPublic,
  updateSiteSettings,
} from '../services/settingsService';
import {
  AppError,
  LEAD_STATUSES,
  LOCALES,
  WEBHOOK_SYNC_STATUSES,
} from '../types/cms';
import type {
  BlogPostInput,
  JsonMediaUploadInput,
  LeadFilterQuery,
  LeadStatus,
  Locale,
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

// Media upload handles both multipart/form-data and JSON base64
const multipartRawParser = express.raw({ type: 'multipart/form-data', limit: '6mb' });

apiAdminRouter.get('/media', (_req: Request, res: Response): void => {
  res.status(200).json({
    ok: true,
    assets: listMediaAssets(),
    builtinImages: listBuiltinImages(),
  });
});

apiAdminRouter.post(
  '/media',
  multipartRawParser,
  async (req: Request, res: Response): Promise<void> => {
    const session = req.adminSession;
    if (!session) {
      res.status(401).json({ ok: false, error: 'Unauthorized', code: 'UNAUTHORIZED' });
      return;
    }

    if (req.is('multipart/form-data')) {
      if (!Buffer.isBuffer(req.body)) {
        throw new AppError(400, 'Invalid multipart upload body.', 'INVALID_MULTIPART');
      }

      const parsed = parseMultipartFormData(req.body, req.headers['content-type']);
      const csrfCandidate = req.get('x-csrf-token')?.trim() || parsed.fields._csrf?.trim();
      if (!verifyCsrfToken(session, csrfCandidate)) {
        res.status(403).json({ ok: false, error: 'Invalid CSRF token', code: 'INVALID_CSRF' });
        return;
      }

      const file = parsed.files.find((f) => f.fieldName === 'file') ?? parsed.files[0];
      if (!file) {
        throw new AppError(400, 'Missing file field in multipart upload.', 'MISSING_FILE');
      }

      const asset = await saveUploadedMedia({
        originalName: file.originalName,
        declaredMimeType: file.declaredMimeType,
        buffer: file.buffer,
        altEn: parsed.fields.altEn,
        altAr: parsed.fields.altAr,
      });

      res.status(201).json({ ok: true, asset });
      return;
    }

    // JSON base64 upload
    const body = readBodyRecord(req);
    const csrfCandidate = req.get('x-csrf-token')?.trim() || readOptionalString(body, '_csrf')?.trim();
    if (!verifyCsrfToken(session, csrfCandidate)) {
      res.status(403).json({ ok: false, error: 'Invalid CSRF token', code: 'INVALID_CSRF' });
      return;
    }

    const input: JsonMediaUploadInput = {
      filename: typeof body.filename === 'string' ? body.filename : '',
      mimeType: readOptionalString(body, 'mimeType'),
      dataBase64: typeof body.dataBase64 === 'string' ? body.dataBase64 : '',
      altEn: readOptionalString(body, 'altEn'),
      altAr: readOptionalString(body, 'altAr'),
    };
    const asset = await saveJsonBase64Media(input);
    res.status(201).json({ ok: true, asset });
  }
);

// All remaining write endpoints require CSRF middleware
apiAdminRouter.use(requireAdminCsrf);

apiAdminRouter.delete('/media/:id', async (req: Request, res: Response): Promise<void> => {
  const id = extractSingleParam(req.params.id);
  const deleted = await deleteMediaAsset(id);
  if (!deleted) {
    res.status(404).json({ ok: false, error: 'Media asset not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true });
});

// CMS Content Endpoints
apiAdminRouter.get('/content', (_req: Request, res: Response): void => {
  res.status(200).json({
    ok: true,
    sections: getEditableSections(),
  });
});

apiAdminRouter.put('/content/:sectionKey', (req: Request, res: Response): void => {
  const sectionKey = extractSingleParam(req.params.sectionKey);
  const body = readBodyRecord(req);
  const enPayload = body.en ?? {};
  const arPayload = body.ar ?? {};
  const section = saveSectionOverride(sectionKey, enPayload, arPayload);
  res.status(200).json({ ok: true, section });
});

apiAdminRouter.delete('/content/:sectionKey', (req: Request, res: Response): void => {
  const sectionKey = extractSingleParam(req.params.sectionKey);
  const section = resetSectionOverride(sectionKey);
  res.status(200).json({ ok: true, section });
});

// Blog Manager CRUD Endpoints
apiAdminRouter.get('/posts', (_req: Request, res: Response): void => {
  res.status(200).json({ ok: true, posts: listAllPosts() });
});

apiAdminRouter.post('/posts', (req: Request, res: Response): void => {
  const body = readBodyRecord(req);
  const post = createPost(parseBlogBody(body));
  res.status(201).json({ ok: true, post });
});

apiAdminRouter.put('/posts/:id', (req: Request, res: Response): void => {
  const id = extractSingleParam(req.params.id);
  const body = readBodyRecord(req);
  const post = updatePost(id, parseBlogBody(body));
  if (!post) {
    res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true, post });
});

apiAdminRouter.delete('/posts/:id', (req: Request, res: Response): void => {
  const id = extractSingleParam(req.params.id);
  const deleted = deletePost(id);
  if (!deleted) {
    res.status(404).json({ ok: false, error: 'Blog post not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true });
});

// Contact Inbox & CSV Export & Webhook Retry
apiAdminRouter.get('/leads', (req: Request, res: Response): void => {
  const filters = parseLeadFilters(req.query);
  res.status(200).json({ ok: true, leads: listLeads(filters) });
});

apiAdminRouter.get('/leads/export.csv', (req: Request, res: Response): void => {
  const filters = parseLeadFilters(req.query);
  const csv = exportLeadsCsv(filters);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="insource-leads.csv"');
  res.status(200).send(csv);
});

apiAdminRouter.patch('/leads/:id', (req: Request, res: Response): void => {
  const id = extractSingleParam(req.params.id);
  const body = readBodyRecord(req);
  const rawStatus = readOptionalString(body, 'status');
  const status =
    rawStatus !== undefined && (LEAD_STATUSES as readonly string[]).includes(rawStatus)
      ? (rawStatus as LeadStatus)
      : undefined;
  if (rawStatus !== undefined && status === undefined) {
    throw new AppError(400, 'Invalid lead status. Use New, Replied, or Archived.', 'INVALID_LEAD_STATUS');
  }

  const adminNotes = readOptionalString(body, 'adminNotes');
  const lead = updateLead(id, { status, adminNotes });
  if (!lead) {
    res.status(404).json({ ok: false, error: 'Lead not found', code: 'NOT_FOUND' });
    return;
  }
  res.status(200).json({ ok: true, lead });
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
apiAdminRouter.get('/analytics', (req: Request, res: Response): void => {
  const rawDays = typeof req.query.days === 'string' ? Number(req.query.days) : 30;
  const days = Number.isFinite(rawDays) && rawDays > 0 ? rawDays : 30;
  const summary = getAnalyticsSummary(days);
  res.status(200).json({ ok: true, ...summary });
});

// Settings & Webhook Test
apiAdminRouter.get('/settings', (_req: Request, res: Response): void => {
  res.status(200).json({ ok: true, settings: getSiteSettingsPublic() });
});

apiAdminRouter.put('/settings', (req: Request, res: Response): void => {
  const body = readBodyRecord(req);
  const settings = updateSiteSettings({
    webhookUrl: readOptionalString(body, 'webhookUrl'),
    webhookSecret: readOptionalString(body, 'webhookSecret'),
    umamiWebsiteId: readOptionalString(body, 'umamiWebsiteId'),
    umamiScriptUrl: readOptionalString(body, 'umamiScriptUrl'),
    ga4MeasurementId: readOptionalString(body, 'ga4MeasurementId'),
  });
  res.status(200).json({ ok: true, settings });
});

apiAdminRouter.post('/settings/test-webhook', async (_req: Request, res: Response): Promise<void> => {
  const result = await testWebhook();
  res.status(200).json({ ok: true, result });
});
