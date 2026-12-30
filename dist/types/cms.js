"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = exports.SECURITY_ALERT_SEVERITIES = exports.SECURITY_ALERT_TYPES = exports.WEBHOOK_SYNC_STATUSES = exports.LEAD_STATUSES = exports.BLOG_POST_STATUSES = exports.CMS_SECTION_KEYS = exports.WEBHOOK_EVENT_TYPES = exports.WEBHOOK_PROVIDERS = exports.SPAM_SENSITIVITIES = exports.SITE_SETTING_KEYS = exports.LOCALES = void 0;
exports.LOCALES = ['en', 'ar'];
exports.SITE_SETTING_KEYS = [
    'webhook_url',
    'webhook_secret',
    'webhook_provider',
    'webhook_events',
    'webhook_chat_id',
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
    'login_max_attempts',
    'login_window_minutes',
    'login_block_minutes',
];
exports.SPAM_SENSITIVITIES = ['relaxed', 'balanced', 'strict'];
exports.WEBHOOK_PROVIDERS = ['custom', 'discord', 'slack', 'teams', 'telegram'];
exports.WEBHOOK_EVENT_TYPES = [
    'lead.created',
    'form.blocked',
    'auth.login_failed',
    'auth.ip_blocked',
    'auth.login_success',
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
exports.BLOG_POST_STATUSES = ['draft', 'published'];
exports.LEAD_STATUSES = ['New', 'Replied', 'Archived', 'Spam'];
exports.WEBHOOK_SYNC_STATUSES = [
    'not_configured',
    'pending',
    'synced',
    'failed',
    'skipped_spam',
];
exports.SECURITY_ALERT_TYPES = [
    'form_blocked',
    'login_failed',
    'login_success',
    'ip_blocked',
    'ip_unblocked',
];
exports.SECURITY_ALERT_SEVERITIES = ['info', 'warning', 'critical'];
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