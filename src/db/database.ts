import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { INITIAL_BLOG_POSTS } from '../content/blog';
import { SITE_SETTING_KEYS } from '../types/cms';
import type { DatabaseRow } from '../types/cms';

let dbInstance: DatabaseSync | null = null;
let exitHookRegistered = false;

export function getDataDir(): string {
  const envVal = process.env.DATA_DIR;
  if (envVal && envVal.trim().length > 0) {
    return path.resolve(envVal.trim());
  }
  return path.resolve(process.cwd(), 'data');
}

export function getUploadsDir(): string {
  const envVal = process.env.UPLOADS_DIR;
  if (envVal && envVal.trim().length > 0) {
    return path.resolve(envVal.trim());
  }
  return path.resolve(process.cwd(), 'public/uploads');
}

export function getDbPath(): string {
  return path.join(getDataDir(), 'insource.sqlite');
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      csrf_token TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires
      ON admin_sessions(expires_at);

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_overrides (
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      section_key TEXT NOT NULL,
      content_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (locale, section_key)
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      url TEXT NOT NULL,
      alt_en TEXT NOT NULL DEFAULT '',
      alt_ar TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_media_created
      ON media_assets(created_at DESC);

    CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL CHECK(status IN ('draft', 'published')),
      category_en TEXT NOT NULL,
      category_ar TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      excerpt_en TEXT NOT NULL,
      excerpt_ar TEXT NOT NULL,
      body_en TEXT NOT NULL,
      body_ar TEXT NOT NULL,
      featured_image TEXT NOT NULL DEFAULT '',
      featured_image_alt_en TEXT NOT NULL DEFAULT '',
      featured_image_alt_ar TEXT NOT NULL DEFAULT '',
      author_name TEXT NOT NULL DEFAULT 'Insource Editorial',
      reading_time_min INTEGER NOT NULL DEFAULT 4,
      seo_title_en TEXT NOT NULL DEFAULT '',
      seo_title_ar TEXT NOT NULL DEFAULT '',
      seo_desc_en TEXT NOT NULL DEFAULT '',
      seo_desc_ar TEXT NOT NULL DEFAULT '',
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_blog_status_pub
      ON blog_posts(status, published_at DESC);

    CREATE TABLE IF NOT EXISTS contact_leads (
      id TEXT PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT NOT NULL,
      phone TEXT NOT NULL,
      focus_area TEXT NOT NULL,
      monthly_volume TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source_page TEXT NOT NULL DEFAULT '/contact',
      status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'Replied', 'Archived')),
      admin_notes TEXT NOT NULL DEFAULT '',
      webhook_status TEXT NOT NULL DEFAULT 'not_configured'
        CHECK(webhook_status IN ('not_configured', 'pending', 'synced', 'failed')),
      webhook_attempts INTEGER NOT NULL DEFAULT 0,
      webhook_last_attempt_at TEXT,
      webhook_last_status_code INTEGER,
      webhook_last_error TEXT,
      webhook_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_leads_status
      ON contact_leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_locale
      ON contact_leads(locale);
    CREATE INDEX IF NOT EXISTS idx_leads_webhook
      ON contact_leads(webhook_status);
    CREATE INDEX IF NOT EXISTS idx_leads_created
      ON contact_leads(created_at DESC);

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL CHECK(event_type IN ('pageview', 'conversion')),
      path TEXT NOT NULL,
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      referrer_host TEXT NOT NULL DEFAULT '',
      device_class TEXT NOT NULL DEFAULT 'desktop',
      country_code TEXT NOT NULL DEFAULT '',
      utm_source TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_created
      ON analytics_events(created_at, event_type, locale);
    CREATE INDEX IF NOT EXISTS idx_analytics_path
      ON analytics_events(path, locale);

    CREATE TABLE IF NOT EXISTS analytics_visits (
      visit_id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL,
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      device_class TEXT NOT NULL DEFAULT 'desktop',
      country_code TEXT NOT NULL DEFAULT '',
      referrer_host TEXT NOT NULL DEFAULT '',
      utm_source TEXT NOT NULL DEFAULT '',
      duration_ms INTEGER NOT NULL DEFAULT 0,
      max_scroll_pct INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_visits_created
      ON analytics_visits(created_at, path);
    CREATE INDEX IF NOT EXISTS idx_analytics_visits_session
      ON analytics_visits(session_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_analytics_visits_country
      ON analytics_visits(country_code, created_at);

    CREATE TABLE IF NOT EXISTS analytics_section_reads (
      visit_id TEXT NOT NULL,
      path TEXT NOT NULL,
      section_key TEXT NOT NULL,
      section_label TEXT NOT NULL,
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      dwell_ms INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (visit_id, section_key)
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_sections_created
      ON analytics_section_reads(created_at, section_key);

    CREATE TABLE IF NOT EXISTS analytics_clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visit_id TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL,
      locale TEXT NOT NULL CHECK(locale IN ('en', 'ar')),
      target_href TEXT NOT NULL,
      label TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_analytics_clicks_created
      ON analytics_clicks(created_at, path);
  `);

  // Safe idempotent column migrations for pre-existing databases
  const eventCols = db.prepare('PRAGMA table_info(analytics_events)').all() as DatabaseRow[];
  const eventColNames = new Set(eventCols.map((c) => readString(c, 'name')));
  if (!eventColNames.has('country_code')) {
    db.exec("ALTER TABLE analytics_events ADD COLUMN country_code TEXT NOT NULL DEFAULT ''");
  }
  if (!eventColNames.has('utm_source')) {
    db.exec("ALTER TABLE analytics_events ADD COLUMN utm_source TEXT NOT NULL DEFAULT ''");
  }
}

function seedDefaults(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    const insertSettingStmt = db.prepare(
      'INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)'
    );
    for (const key of SITE_SETTING_KEYS) {
      insertSettingStmt.run(key, '', nowIso);
    }

    const markerRow = db
      .prepare("SELECT value FROM site_settings WHERE key = '__internal_blog_seeded'")
      .get() as DatabaseRow | undefined;
    const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM blog_posts').get() as
      | DatabaseRow
      | undefined;
    const postCount = countRow ? readNumber(countRow, 'cnt', 0) : 0;

    if (!markerRow && postCount === 0) {
      const insertPostStmt = db.prepare(`
        INSERT INTO blog_posts (
          id, slug, status, category_en, category_ar, title_en, title_ar,
          excerpt_en, excerpt_ar, body_en, body_ar,
          featured_image, featured_image_alt_en, featured_image_alt_ar,
          author_name, reading_time_min,
          seo_title_en, seo_title_ar, seo_desc_en, seo_desc_ar,
          published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const post of INITIAL_BLOG_POSTS) {
        insertPostStmt.run(
          crypto.randomUUID(),
          post.slug,
          post.status,
          post.categoryEn,
          post.categoryAr,
          post.titleEn,
          post.titleAr,
          post.excerptEn,
          post.excerptAr,
          post.bodyEn,
          post.bodyAr,
          post.featuredImage ?? '',
          post.featuredImageAltEn ?? '',
          post.featuredImageAltAr ?? '',
          post.authorName ?? 'Insource Editorial',
          post.readingTimeMin ?? 4,
          post.seoTitleEn ?? post.titleEn,
          post.seoTitleAr ?? post.titleAr,
          post.seoDescEn ?? post.excerptEn,
          post.seoDescAr ?? post.excerptAr,
          post.publishedAt,
          post.publishedAt,
          post.publishedAt
        );
      }

      db.prepare(
        "INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('__internal_blog_seeded', '1', ?)"
      ).run(nowIso);
      db.prepare(
        "INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('__internal_blog_editorial_v2', '1', ?)"
      ).run(nowIso);
    }

    const v2MarkerRow = db
      .prepare("SELECT value FROM site_settings WHERE key = '__internal_blog_editorial_v2'")
      .get() as DatabaseRow | undefined;

    if (!v2MarkerRow) {
      const checkSlugStmt = db.prepare('SELECT id FROM blog_posts WHERE slug = ?');
      const updateSeedStmt = db.prepare(`
        UPDATE blog_posts SET
          category_en = ?, category_ar = ?,
          title_en = ?, title_ar = ?,
          excerpt_en = ?, excerpt_ar = ?,
          body_en = ?, body_ar = ?,
          featured_image = ?, featured_image_alt_en = ?, featured_image_alt_ar = ?,
          author_name = ?, reading_time_min = ?,
          seo_title_en = ?, seo_title_ar = ?,
          seo_desc_en = ?, seo_desc_ar = ?,
          published_at = ?, updated_at = ?
        WHERE slug = ?
      `);
      const insertSeedStmt = db.prepare(`
        INSERT INTO blog_posts (
          id, slug, status, category_en, category_ar, title_en, title_ar,
          excerpt_en, excerpt_ar, body_en, body_ar,
          featured_image, featured_image_alt_en, featured_image_alt_ar,
          author_name, reading_time_min,
          seo_title_en, seo_title_ar, seo_desc_en, seo_desc_ar,
          published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const post of INITIAL_BLOG_POSTS) {
        const existing = checkSlugStmt.get(post.slug) as DatabaseRow | undefined;
        if (existing) {
          updateSeedStmt.run(
            post.categoryEn,
            post.categoryAr,
            post.titleEn,
            post.titleAr,
            post.excerptEn,
            post.excerptAr,
            post.bodyEn,
            post.bodyAr,
            post.featuredImage ?? '',
            post.featuredImageAltEn ?? '',
            post.featuredImageAltAr ?? '',
            post.authorName ?? 'Insource Editorial',
            post.readingTimeMin ?? 6,
            post.seoTitleEn ?? post.titleEn,
            post.seoTitleAr ?? post.titleAr,
            post.seoDescEn ?? post.excerptEn,
            post.seoDescAr ?? post.excerptAr,
            post.publishedAt,
            nowIso,
            post.slug
          );
        } else {
          insertSeedStmt.run(
            crypto.randomUUID(),
            post.slug,
            post.status,
            post.categoryEn,
            post.categoryAr,
            post.titleEn,
            post.titleAr,
            post.excerptEn,
            post.excerptAr,
            post.bodyEn,
            post.bodyAr,
            post.featuredImage ?? '',
            post.featuredImageAltEn ?? '',
            post.featuredImageAltAr ?? '',
            post.authorName ?? 'Insource Editorial',
            post.readingTimeMin ?? 6,
            post.seoTitleEn ?? post.titleEn,
            post.seoTitleAr ?? post.titleAr,
            post.seoDescEn ?? post.excerptEn,
            post.seoDescAr ?? post.excerptAr,
            post.publishedAt,
            post.publishedAt,
            nowIso
          );
        }
      }

      db.prepare(
        "INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('__internal_blog_editorial_v2', '1', ?)"
      ).run(nowIso);
    }

    db.exec('COMMIT');
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors if transaction already closed
    }
    throw err;
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance !== null) {
    return dbInstance;
  }

  fs.mkdirSync(getDataDir(), { recursive: true });
  fs.mkdirSync(getUploadsDir(), { recursive: true });

  const db = new DatabaseSync(getDbPath(), { timeout: 5000 });
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    PRAGMA synchronous = NORMAL;
  `);

  initSchema(db);
  seedDefaults(db);

  dbInstance = db;
  if (!exitHookRegistered) {
    exitHookRegistered = true;
    process.once('exit', () => {
      closeDb();
    });
  }

  return db;
}

export function initDatabase(): DatabaseSync {
  return getDb();
}

export function verifyDbHealthy(): boolean {
  try {
    const db = getDb();
    const row = db.prepare('SELECT 1 AS ok').get() as DatabaseRow | undefined;
    return row !== undefined && readNumber(row, 'ok', 0) === 1;
  } catch {
    return false;
  }
}

export function closeDb(): void {
  if (dbInstance !== null) {
    try {
      dbInstance.close();
    } catch {
      // Ignore already-closed errors
    } finally {
      dbInstance = null;
    }
  }
}

export function resetDbForTesting(): void {
  closeDb();
}

export function readString(row: DatabaseRow, key: string, fallback = ''): string {
  const val = row[key];
  return typeof val === 'string' ? val : fallback;
}

export function readNullableString(row: DatabaseRow, key: string): string | null {
  const val = row[key];
  return typeof val === 'string' ? val : null;
}

export function readNumber(row: DatabaseRow, key: string, fallback = 0): number {
  const val = row[key];
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : fallback;
  }
  if (typeof val === 'bigint') {
    return Number(val);
  }
  return fallback;
}

export function readNullableNumber(row: DatabaseRow, key: string): number | null {
  const val = row[key];
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  if (typeof val === 'bigint') {
    return Number(val);
  }
  return null;
}

export function readEnum<T extends string>(
  row: DatabaseRow,
  key: string,
  allowed: readonly T[],
  fallback: T
): T {
  const val = row[key];
  if (typeof val === 'string' && (allowed as readonly string[]).includes(val)) {
    return val as T;
  }
  return fallback;
}
