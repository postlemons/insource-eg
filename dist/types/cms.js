"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = exports.WEBHOOK_SYNC_STATUSES = exports.LEAD_STATUSES = exports.BLOG_POST_STATUSES = exports.CMS_SECTION_KEYS = exports.SPAM_SENSITIVITIES = exports.SITE_SETTING_KEYS = exports.LOCALES = void 0;
exports.LOCALES = ['en', 'ar'];
exports.SITE_SETTING_KEYS = [
    'webhook_url',
    'webhook_secret',
    'google_sheet_url',
    'google_sheet_id',
    'google_sheet_tab',
    'google_sheet_title',
    'google_sa_email',
    'google_sa_private_key_enc',
    'umami_website_id',
    'umami_script_url',
    'ga4_measurement_id',
    'spam_sensitivity',
    'spam_blocked_keywords',
    'spam_blocked_domains',
    'spam_allowed_domains',
];
exports.SPAM_SENSITIVITIES = ['relaxed', 'balanced', 'strict'];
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
exports.BLOG_POST_STATUSES = ['draft', 'published'];
exports.LEAD_STATUSES = ['New', 'Replied', 'Archived', 'Spam'];
exports.WEBHOOK_SYNC_STATUSES = [
    'not_configured',
    'pending',
    'synced',
    'failed',
    'skipped_spam',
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