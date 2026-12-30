"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMongoUri = getMongoUri;
exports.getMongoDbName = getMongoDbName;
exports.initDatabase = initDatabase;
exports.getDb = getDb;
exports.getCollections = getCollections;
exports.getPersistedSessionSecret = getPersistedSessionSecret;
exports.verifyDbHealthy = verifyDbHealthy;
exports.closeDb = closeDb;
const node_crypto_1 = __importDefault(require("node:crypto"));
const mongodb_1 = require("mongodb");
const blog_1 = require("../content/blog");
const cms_1 = require("../types/cms");
let mongoClient = null;
let dbInstance = null;
let collectionsInstance = null;
let persistedSessionSecret = null;
function getMongoUri() {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) {
        throw new Error('MONGODB_URI environment variable is required. Set MONGODB_URI (and optionally MONGODB_DB_NAME) before starting the server.');
    }
    return uri;
}
function getMongoDbName() {
    const name = process.env.MONGODB_DB_NAME?.trim();
    return name && name.length > 0 ? name : 'insource';
}
function buildCollections(db) {
    return {
        adminSessions: db.collection('admin_sessions'),
        siteSettings: db.collection('site_settings'),
        cmsOverrides: db.collection('cms_overrides'),
        blogPosts: db.collection('blog_posts'),
        contactLeads: db.collection('contact_leads'),
        analyticsEvents: db.collection('analytics_events'),
        analyticsVisits: db.collection('analytics_visits'),
        analyticsSectionReads: db.collection('analytics_section_reads'),
        analyticsClicks: db.collection('analytics_clicks'),
        webhookChannels: db.collection('webhook_channels'),
        securityAlerts: db.collection('security_alerts'),
        blockedIps: db.collection('blocked_ips'),
    };
}
async function ensureIndexes(cols) {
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
async function seedDefaults(cols) {
    const nowIso = new Date().toISOString();
    // 1. Seed default site_settings keys idempotently
    await Promise.all(cms_1.SITE_SETTING_KEYS.map((key) => cols.siteSettings.updateOne({ key }, { $setOnInsert: { key, value: '', updatedAt: nowIso } }, { upsert: true })));
    // 2. Ensure stateless persisted session secret exists when SESSION_SECRET env is omitted
    const envSecret = process.env.SESSION_SECRET?.trim();
    if (envSecret && envSecret.length >= 16) {
        persistedSessionSecret = envSecret;
    }
    else {
        const generated = node_crypto_1.default.randomBytes(32).toString('hex');
        const secretDoc = await cols.siteSettings.findOneAndUpdate({ key: '__internal_session_secret' }, { $setOnInsert: { key: '__internal_session_secret', value: generated, updatedAt: nowIso } }, { upsert: true, returnDocument: 'after' });
        persistedSessionSecret = secretDoc?.value || generated;
    }
    // 3. Seed initial bilingual blog posts idempotently
    const markerDoc = await cols.siteSettings.findOne({ key: '__internal_blog_seeded' });
    const postCount = await cols.blogPosts.countDocuments({});
    if (!markerDoc && postCount === 0) {
        for (const post of blog_1.INITIAL_BLOG_POSTS) {
            const doc = {
                id: node_crypto_1.default.randomUUID(),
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
            await cols.blogPosts.updateOne({ slug: post.slug }, { $setOnInsert: doc }, { upsert: true });
        }
        await Promise.all([
            cols.siteSettings.updateOne({ key: '__internal_blog_seeded' }, { $set: { key: '__internal_blog_seeded', value: '1', updatedAt: nowIso } }, { upsert: true }),
            cols.siteSettings.updateOne({ key: '__internal_blog_editorial_v2' }, { $set: { key: '__internal_blog_editorial_v2', value: '1', updatedAt: nowIso } }, { upsert: true }),
        ]);
    }
    else {
        const v2MarkerDoc = await cols.siteSettings.findOne({ key: '__internal_blog_editorial_v2' });
        if (!v2MarkerDoc) {
            for (const post of blog_1.INITIAL_BLOG_POSTS) {
                await cols.blogPosts.updateOne({ slug: post.slug }, {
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
                        id: node_crypto_1.default.randomUUID(),
                        slug: post.slug,
                        status: post.status,
                        createdAt: post.publishedAt,
                    },
                }, { upsert: true });
            }
            await cols.siteSettings.updateOne({ key: '__internal_blog_editorial_v2' }, { $set: { key: '__internal_blog_editorial_v2', value: '1', updatedAt: nowIso } }, { upsert: true });
        }
    }
}
async function initDatabase() {
    if (dbInstance && mongoClient) {
        return dbInstance;
    }
    const uri = getMongoUri();
    const dbName = getMongoDbName();
    const client = new mongodb_1.MongoClient(uri, {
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
function getDb() {
    if (!dbInstance) {
        throw new Error('MongoDB is not initialized. Await initDatabase() before querying.');
    }
    return dbInstance;
}
function getCollections() {
    if (!collectionsInstance) {
        throw new Error('MongoDB collections are not initialized. Await initDatabase() first.');
    }
    return collectionsInstance;
}
function getPersistedSessionSecret() {
    const envSecret = process.env.SESSION_SECRET?.trim();
    if (envSecret && envSecret.length >= 16) {
        return envSecret;
    }
    if (persistedSessionSecret && persistedSessionSecret.length >= 16) {
        return persistedSessionSecret;
    }
    persistedSessionSecret = node_crypto_1.default.randomBytes(32).toString('hex');
    return persistedSessionSecret;
}
async function verifyDbHealthy(timeoutMs = 2000) {
    if (!dbInstance) {
        return false;
    }
    let timer;
    try {
        const pingPromise = dbInstance.command({ ping: 1 }).then((res) => res?.ok === 1);
        const timeoutPromise = new Promise((resolve) => {
            timer = setTimeout(() => resolve(false), timeoutMs);
        });
        return await Promise.race([pingPromise, timeoutPromise]);
    }
    catch {
        return false;
    }
    finally {
        if (timer)
            clearTimeout(timer);
    }
}
async function closeDb() {
    const client = mongoClient;
    mongoClient = null;
    dbInstance = null;
    collectionsInstance = null;
    if (client) {
        try {
            await client.close();
        }
        catch {
            // Ignore already-closed client errors
        }
    }
}
//# sourceMappingURL=database.js.map