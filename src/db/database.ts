import crypto from 'node:crypto';
import { MongoClient } from 'mongodb';
import type { Collection, Db } from 'mongodb';
import { INITIAL_BLOG_POSTS } from '../content/blog';
import { SITE_SETTING_KEYS } from '../types/cms';
import type {
  AnalyticsEventType,
  BlogPostStatus,
  BotCategory,
  DeviceClass,
  LeadStatus,
  Locale,
  WebhookSyncStatus,
} from '../types/cms';

export interface AdminSessionDoc {
  tokenHash: string;
  username: string;
  csrfToken: string;
  createdAt: string;
  expiresAt: string;
  expiresAtDate: Date;
}

export interface SiteSettingDoc {
  key: string;
  value: string;
  updatedAt: string;
}

export interface CmsOverrideDoc {
  locale: Locale;
  sectionKey: string;
  content: Record<string, unknown>;
  updatedAt: string;
}

export interface BlogPostDoc {
  id: string;
  slug: string;
  status: BlogPostStatus;
  categoryEn: string;
  categoryAr: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  bodyEn: string;
  bodyAr: string;
  featuredImage: string;
  featuredImageAltEn: string;
  featuredImageAltAr: string;
  authorName: string;
  readingTimeMin: number;
  seoTitleEn: string;
  seoTitleAr: string;
  seoDescEn: string;
  seoDescAr: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactLeadDoc {
  id: string;
  referenceId: string;
  locale: Locale;
  fullName: string;
  email: string;
  company: string;
  phone: string;
  focusArea: string;
  monthlyVolume: string;
  message: string;
  sourcePage: string;
  status: LeadStatus;
  adminNotes: string;
  isSpam?: boolean | undefined;
  spamScore?: number | undefined;
  spamReasons?: string[] | undefined;
  spamReviewedByAdmin?: boolean | undefined;
  webhookStatus: WebhookSyncStatus;
  webhookAttempts: number;
  webhookLastAttemptAt: string | null;
  webhookLastStatusCode: number | null;
  webhookLastError: string | null;
  webhookSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsEventDoc {
  eventType: AnalyticsEventType;
  path: string;
  locale: Locale;
  platform: string;
  referrerHost: string;
  utmSource: string;
  deviceClass: DeviceClass;
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  countryCode: string;
  isBot: boolean;
  botScore: number;
  botCategory: BotCategory;
  botSignals: string[];
  ipHash: string;
  fingerprintHash: string;
  userAgent: string;
  acceptLanguage: string;
  secChUa: string;
  createdAt: string;
}

export interface AnalyticsVisitDoc {
  visitId: string;
  sessionId: string;
  fingerprintHash: string;
  ipHash: string;
  path: string;
  locale: Locale;
  platform: string;
  deviceClass: DeviceClass;
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  countryCode: string;
  referrerHost: string;
  utmSource: string;
  screenRes: string;
  viewportRes: string;
  colorDepth: number | null;
  pixelRatio: number;
  cpuCores: number | null;
  deviceMemoryGb: number | null;
  touchPoints: number | null;
  language: string;
  languages: string;
  platformHint: string;
  colorScheme: string;
  reducedMotion: boolean;
  cookiesEnabled: boolean;
  doNotTrack: string;
  connectionType: string;
  timezone: string;
  webglRenderer: string;
  canvasHash: string;
  webdriver: boolean;
  outerWidthZero: boolean;
  interactionCount: number;
  isBot: boolean;
  botScore: number;
  botCategory: BotCategory;
  botSignals: string[];
  userAgent: string;
  durationMs: number;
  maxScrollPct: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSectionReadDoc {
  visitId: string;
  path: string;
  sectionKey: string;
  sectionLabel: string;
  locale: Locale;
  dwellMs: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsClickDoc {
  visitId: string;
  path: string;
  locale: Locale;
  targetHref: string;
  label: string;
  createdAt: string;
}

export interface WebhookChannelDoc {
  id: string;
  name: string;
  provider: 'custom' | 'discord' | 'slack' | 'teams' | 'telegram';
  url: string;
  secret: string;
  chatId: string;
  enabled: boolean;
  events: string[];
  lastStatus: 'never' | 'ok' | 'failed';
  lastStatusCode: number | null;
  lastError: string | null;
  lastTriggeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityAlertDoc {
  id: string;
  eventType: 'form_blocked' | 'login_failed' | 'login_success' | 'ip_blocked' | 'ip_unblocked';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  summary: string;
  actor: string;
  targetPath: string;
  ip: string;
  ipHash: string;
  fingerprintHash: string;
  countryCode: string;
  timezone: string;
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  deviceClass: DeviceClass;
  screenRes: string;
  webglRenderer: string;
  userAgent: string;
  riskScore: number;
  reasons: string[];
  metadata: Record<string, string | number | boolean | null>;
  webhookNotified: boolean;
  createdAt: string;
}

export interface BlockedIpDoc {
  ip: string;
  reason: string;
  source: 'auto_login_bruteforce' | 'manual';
  failedAttempts: number;
  fingerprintHash: string;
  countryCode: string;
  browser: string;
  os: string;
  blockedAt: string;
  blockedUntil: string | null;
  blockedBy: string;
  unblockedAt: string | null;
  active: boolean;
}

export interface MongoCollections {
  adminSessions: Collection<AdminSessionDoc>;
  siteSettings: Collection<SiteSettingDoc>;
  cmsOverrides: Collection<CmsOverrideDoc>;
  blogPosts: Collection<BlogPostDoc>;
  contactLeads: Collection<ContactLeadDoc>;
  analyticsEvents: Collection<AnalyticsEventDoc>;
  analyticsVisits: Collection<AnalyticsVisitDoc>;
  analyticsSectionReads: Collection<AnalyticsSectionReadDoc>;
  analyticsClicks: Collection<AnalyticsClickDoc>;
  webhookChannels: Collection<WebhookChannelDoc>;
  securityAlerts: Collection<SecurityAlertDoc>;
  blockedIps: Collection<BlockedIpDoc>;
}

let mongoClient: MongoClient | null = null;
let dbInstance: Db | null = null;
let collectionsInstance: MongoCollections | null = null;
let persistedSessionSecret: string | null = null;

export function getMongoUri(): string {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      'MONGODB_URI environment variable is required. Set MONGODB_URI (and optionally MONGODB_DB_NAME) before starting the server.'
    );
  }
  return uri;
}

export function getMongoDbName(): string {
  const name = process.env.MONGODB_DB_NAME?.trim();
  return name && name.length > 0 ? name : 'insource';
}

function buildCollections(db: Db): MongoCollections {
  return {
    adminSessions: db.collection<AdminSessionDoc>('admin_sessions'),
    siteSettings: db.collection<SiteSettingDoc>('site_settings'),
    cmsOverrides: db.collection<CmsOverrideDoc>('cms_overrides'),
    blogPosts: db.collection<BlogPostDoc>('blog_posts'),
    contactLeads: db.collection<ContactLeadDoc>('contact_leads'),
    analyticsEvents: db.collection<AnalyticsEventDoc>('analytics_events'),
    analyticsVisits: db.collection<AnalyticsVisitDoc>('analytics_visits'),
    analyticsSectionReads: db.collection<AnalyticsSectionReadDoc>('analytics_section_reads'),
    analyticsClicks: db.collection<AnalyticsClickDoc>('analytics_clicks'),
    webhookChannels: db.collection<WebhookChannelDoc>('webhook_channels'),
    securityAlerts: db.collection<SecurityAlertDoc>('security_alerts'),
    blockedIps: db.collection<BlockedIpDoc>('blocked_ips'),
  };
}

async function ensureIndexes(cols: MongoCollections): Promise<void> {
  await Promise.all([
    cols.adminSessions.createIndex({ tokenHash: 1 }, { unique: true }),
    cols.adminSessions.createIndex({ expiresAtDate: 1 }, { expireAfterSeconds: 0 }),

    cols.siteSettings.createIndex({ key: 1 }, { unique: true }),

    cols.cmsOverrides.createIndex({ locale: 1, sectionKey: 1 }, { unique: true }),

    cols.blogPosts.createIndex({ id: 1 }, { unique: true }),
    cols.blogPosts.createIndex({ slug: 1 }, { unique: true }),
    cols.blogPosts.createIndex({ status: 1, publishedAt: -1 }),

    cols.contactLeads.createIndex({ id: 1 }, { unique: true }),
    cols.contactLeads.createIndex({ referenceId: 1 }, { unique: true }),
    cols.contactLeads.createIndex({ status: 1 }),
    cols.contactLeads.createIndex({ locale: 1 }),
    cols.contactLeads.createIndex({ webhookStatus: 1 }),
    cols.contactLeads.createIndex({ createdAt: -1 }),

    cols.analyticsEvents.createIndex({ createdAt: -1, eventType: 1, locale: 1 }),
    cols.analyticsEvents.createIndex({ path: 1, locale: 1 }),
    cols.analyticsEvents.createIndex({ isBot: 1, createdAt: -1 }),
    cols.analyticsEvents.createIndex({ platform: 1, createdAt: -1 }),
    cols.analyticsEvents.createIndex({ browser: 1, os: 1, createdAt: -1 }),

    cols.analyticsVisits.createIndex({ visitId: 1 }, { unique: true }),
    cols.analyticsVisits.createIndex({ createdAt: -1, path: 1 }),
    cols.analyticsVisits.createIndex({ sessionId: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ fingerprintHash: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ countryCode: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ isBot: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ botCategory: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ deviceClass: 1, createdAt: -1 }),
    cols.analyticsVisits.createIndex({ platform: 1, createdAt: -1 }),

    cols.analyticsSectionReads.createIndex({ visitId: 1, sectionKey: 1 }, { unique: true }),
    cols.analyticsSectionReads.createIndex({ createdAt: -1, sectionKey: 1 }),

    cols.analyticsClicks.createIndex({ createdAt: -1, path: 1 }),

    cols.webhookChannels.createIndex({ id: 1 }, { unique: true }),
    cols.webhookChannels.createIndex({ enabled: 1, createdAt: -1 }),

    cols.securityAlerts.createIndex({ id: 1 }, { unique: true }),
    cols.securityAlerts.createIndex({ createdAt: -1 }),
    cols.securityAlerts.createIndex({ eventType: 1, createdAt: -1 }),
    cols.securityAlerts.createIndex({ ip: 1, eventType: 1, createdAt: -1 }),
    cols.securityAlerts.createIndex({ fingerprintHash: 1, createdAt: -1 }),
    cols.securityAlerts.createIndex({ countryCode: 1, createdAt: -1 }),

    cols.blockedIps.createIndex({ ip: 1 }, { unique: true }),
    cols.blockedIps.createIndex({ active: 1, blockedUntil: 1 }),
  ]);
}

async function seedDefaults(cols: MongoCollections): Promise<void> {
  const nowIso = new Date().toISOString();

  // 1. Seed default site_settings keys idempotently
  await Promise.all(
    SITE_SETTING_KEYS.map((key) =>
      cols.siteSettings.updateOne(
        { key },
        { $setOnInsert: { key, value: '', updatedAt: nowIso } },
        { upsert: true }
      )
    )
  );

  // 2. Ensure stateless persisted session secret exists when SESSION_SECRET env is omitted
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    persistedSessionSecret = envSecret;
  } else {
    const generated = crypto.randomBytes(32).toString('hex');
    const secretDoc = await cols.siteSettings.findOneAndUpdate(
      { key: '__internal_session_secret' },
      { $setOnInsert: { key: '__internal_session_secret', value: generated, updatedAt: nowIso } },
      { upsert: true, returnDocument: 'after' }
    );
    persistedSessionSecret = secretDoc?.value || generated;
  }

  // 3. Seed initial bilingual blog posts idempotently
  const markerDoc = await cols.siteSettings.findOne({ key: '__internal_blog_seeded' });
  const postCount = await cols.blogPosts.countDocuments({});

  if (!markerDoc && postCount === 0) {
    for (const post of INITIAL_BLOG_POSTS) {
      const doc: BlogPostDoc = {
        id: crypto.randomUUID(),
        slug: post.slug,
        status: post.status,
        categoryEn: post.categoryEn,
        categoryAr: post.categoryAr,
        titleEn: post.titleEn,
        titleAr: post.titleAr,
        excerptEn: post.excerptEn,
        excerptAr: post.excerptAr,
        bodyEn: post.bodyEn,
        bodyAr: post.bodyAr,
        featuredImage: post.featuredImage ?? '',
        featuredImageAltEn: post.featuredImageAltEn ?? '',
        featuredImageAltAr: post.featuredImageAltAr ?? '',
        authorName: post.authorName ?? 'Insource Editorial',
        readingTimeMin: post.readingTimeMin ?? 4,
        seoTitleEn: post.seoTitleEn ?? post.titleEn,
        seoTitleAr: post.seoTitleAr ?? post.titleAr,
        seoDescEn: post.seoDescEn ?? post.excerptEn,
        seoDescAr: post.seoDescAr ?? post.excerptAr,
        publishedAt: post.publishedAt,
        createdAt: post.publishedAt,
        updatedAt: post.publishedAt,
      };
      await cols.blogPosts.updateOne(
        { slug: post.slug },
        { $setOnInsert: doc },
        { upsert: true }
      );
    }

    await Promise.all([
      cols.siteSettings.updateOne(
        { key: '__internal_blog_seeded' },
        { $set: { key: '__internal_blog_seeded', value: '1', updatedAt: nowIso } },
        { upsert: true }
      ),
      cols.siteSettings.updateOne(
        { key: '__internal_blog_editorial_v2' },
        { $set: { key: '__internal_blog_editorial_v2', value: '1', updatedAt: nowIso } },
        { upsert: true }
      ),
    ]);
  } else {
    const v2MarkerDoc = await cols.siteSettings.findOne({ key: '__internal_blog_editorial_v2' });
    if (!v2MarkerDoc) {
      for (const post of INITIAL_BLOG_POSTS) {
        await cols.blogPosts.updateOne(
          { slug: post.slug },
          {
            $set: {
              categoryEn: post.categoryEn,
              categoryAr: post.categoryAr,
              titleEn: post.titleEn,
              titleAr: post.titleAr,
              excerptEn: post.excerptEn,
              excerptAr: post.excerptAr,
              bodyEn: post.bodyEn,
              bodyAr: post.bodyAr,
              featuredImage: post.featuredImage ?? '',
              featuredImageAltEn: post.featuredImageAltEn ?? '',
              featuredImageAltAr: post.featuredImageAltAr ?? '',
              authorName: post.authorName ?? 'Insource Editorial',
              readingTimeMin: post.readingTimeMin ?? 6,
              seoTitleEn: post.seoTitleEn ?? post.titleEn,
              seoTitleAr: post.seoTitleAr ?? post.titleAr,
              seoDescEn: post.seoDescEn ?? post.excerptEn,
              seoDescAr: post.seoDescAr ?? post.excerptAr,
              publishedAt: post.publishedAt,
              updatedAt: nowIso,
            },
            $setOnInsert: {
              id: crypto.randomUUID(),
              slug: post.slug,
              status: post.status,
              createdAt: post.publishedAt,
            },
          },
          { upsert: true }
        );
      }

      await cols.siteSettings.updateOne(
        { key: '__internal_blog_editorial_v2' },
        { $set: { key: '__internal_blog_editorial_v2', value: '1', updatedAt: nowIso } },
        { upsert: true }
      );
    }
  }
}

export async function initDatabase(): Promise<Db> {
  if (dbInstance && mongoClient) {
    return dbInstance;
  }

  const uri = getMongoUri();
  const dbName = getMongoDbName();

  const client = new MongoClient(uri, {
    maxPoolSize: 20,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 15000,
  });

  await client.connect();
  const db = client.db(dbName);
  await db.command({ ping: 1 });

  const cols = buildCollections(db);
  await ensureIndexes(cols);
  await seedDefaults(cols);

  mongoClient = client;
  dbInstance = db;
  collectionsInstance = cols;

  return db;
}

export function getDb(): Db {
  if (!dbInstance) {
    throw new Error('MongoDB is not initialized. Await initDatabase() before querying.');
  }
  return dbInstance;
}

export function getCollections(): MongoCollections {
  if (!collectionsInstance) {
    throw new Error('MongoDB collections are not initialized. Await initDatabase() first.');
  }
  return collectionsInstance;
}

export function getPersistedSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (persistedSessionSecret && persistedSessionSecret.length >= 16) {
    return persistedSessionSecret;
  }
  persistedSessionSecret = crypto.randomBytes(32).toString('hex');
  return persistedSessionSecret;
}

export async function verifyDbHealthy(timeoutMs = 2000): Promise<boolean> {
  if (!dbInstance) {
    return false;
  }
  let timer: NodeJS.Timeout | undefined;
  try {
    const pingPromise = dbInstance.command({ ping: 1 }).then((res) => res?.ok === 1);
    const timeoutPromise = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), timeoutMs);
    });
    return await Promise.race([pingPromise, timeoutPromise]);
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function closeDb(): Promise<void> {
  const client = mongoClient;
  mongoClient = null;
  dbInstance = null;
  collectionsInstance = null;
  if (client) {
    try {
      await client.close();
    } catch {
      // Ignore already-closed client errors
    }
  }
}
