"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = exports.WEBHOOK_SYNC_STATUSES = exports.LEAD_STATUSES = exports.BLOG_POST_STATUSES = exports.ALLOWED_MEDIA_MIMES = exports.CMS_SECTION_KEYS = exports.SITE_SETTING_KEYS = exports.LOCALES = void 0;
exports.LOCALES = ['en', 'ar'];
exports.SITE_SETTING_KEYS = [
    'webhook_url',
    'webhook_secret',
    'umami_website_id',
    'umami_script_url',
    'ga4_measurement_id',
];
exports.CMS_SECTION_KEYS = [
    'home.hero',
    'home.metrics',
    'home.pillars',
    'home.industries',
    'home.sla',
    'home.leadgen',
    'home.pricing',
    'home.roadmap',
    'home.company',
    'contact.info',
    'footer.global',
    'media.slots',
];
exports.ALLOWED_MEDIA_MIMES = [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
];
exports.BLOG_POST_STATUSES = ['draft', 'published'];
exports.LEAD_STATUSES = ['New', 'Replied', 'Archived'];
exports.WEBHOOK_SYNC_STATUSES = [
    'not_configured',
    'pending',
    'synced',
    'failed',
];
class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, message, code = 'BAD_REQUEST') {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.code = code;
    }
}
exports.AppError = AppError;
//# sourceMappingURL=cms.js.map