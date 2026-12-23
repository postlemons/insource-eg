"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeSpamSensitivity = normalizeSpamSensitivity;
exports.getSpamThreshold = getSpamThreshold;
exports.parseRuleList = parseRuleList;
exports.extractEmailDomain = extractEmailDomain;
exports.isFreeEmailProvider = isFreeEmailProvider;
exports.isLoopbackIp = isLoopbackIp;
exports.createContactFormToken = createContactFormToken;
exports.verifyContactFormToken = verifyContactFormToken;
exports.evaluateLeadSpam = evaluateLeadSpam;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const cms_1 = require("../types/cms");
const SENSITIVITY_THRESHOLDS = {
    relaxed: 65,
    balanced: 45,
    strict: 30,
};
const FORM_TOKEN_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours
const MIN_HUMAN_FILL_MS = 1200;
const IP_BURST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const IP_BURST_LIMIT = 3;
const ipSubmissionHistory = new Map();
const DISPOSABLE_EMAIL_DOMAINS = new Set([
    'mailinator.com',
    'guerrillamail.com',
    'guerrillamail.net',
    'guerrillamail.org',
    'sharklasers.com',
    'tempmail.com',
    'temp-mail.org',
    '10minutemail.com',
    'yopmail.com',
    'trashmail.com',
    'throwawaymail.com',
    'dispostable.com',
    'getnada.com',
    'maildrop.cc',
    'fakeinbox.com',
    'mintemail.com',
    'emailondeck.com',
    'mohmal.com',
    'tempail.com',
]);
const FREE_EMAIL_PROVIDERS = new Set([
    'gmail.com',
    'googlemail.com',
    'yahoo.com',
    'outlook.com',
    'hotmail.com',
    'live.com',
    'icloud.com',
    'me.com',
    'aol.com',
    'proton.me',
    'protonmail.com',
    'gmx.com',
    'mail.com',
    'yandex.com',
    'zoho.com',
]);
const MARKETING_PITCH_FAMILIES = [
    {
        label: 'SEO services',
        pattern: /\b(?:local\s+seo|technical\s+seo|on-?page\s+seo|off-?page\s+seo|seo\s+(?:services?|agency|package|packages|audit|expert|specialist|optimization|ranking)|improve\s+your\s+seo|help\s+with\s+seo)\b|(?:^|[\s,:;/-])seo(?:$|[\s,:;./-])|تحسين\s+محركات\s+البحث/i,
    },
    {
        label: 'Google Ads / PPC',
        pattern: /\b(?:google\s+ads|adwords|ppc\s+(?:campaign|management|services?))\b|إعلانات\s+جوجل/i,
    },
    {
        label: 'Social / Meta Ads',
        pattern: /\b(?:social\s+media\s+ads?|meta\s*(?:\/|\s+)?social\s+ads?|meta\s+ads?|facebook\s+ads?|instagram\s+ads?|tiktok\s+ads?)\b|إعلانات\s+ممولة|إعلانات\s+السوشيال/i,
    },
    {
        label: 'AI Search / GEO optimization',
        pattern: /\b(?:ai\s+search\s+optimization|ai\s+search\s*\(geo\)|geo\s+optimization|generative\s+engine\s+optimization|llm\s+seo|ai\s+seo)\b/i,
    },
    {
        label: 'Online visibility / rankings pitch',
        pattern: /\b(?:improve\s+your\s+online\s+visibility|boost\s+your\s+(?:online\s+)?visibility|online\s+visibility|first\s+page\s+of\s+google|page\s*(?:1|one)\s+of\s+google|rank\s*#?1|top\s+of\s+google|search\s+rankings?|organic\s+traffic|website\s+traffic)\b|تصدر\s+نتائج\s+جوجل|زيادة\s+زيارات\s+موقعك/i,
    },
    {
        label: 'Backlinks / Guest posting',
        pattern: /\b(?:backlinks?|link\s+building|guest\s+post(?:ing|s)?|domain\s+authority|high\s+da\b|da\s*\/\s*dr|sponsored\s+post|do-?follow\s+links?)\b|باك\s*لينك/i,
    },
    {
        label: 'Web design / Redesign pitch',
        pattern: /\b(?:new\s+website|website\s+redesign|redesign\s+your\s+website|web\s+design\s+services?|wordpress\s+redesign|shopify\s+store\s+design|mobile\s+app\s+development\s+services?)\b|تصميم\s+موقع|إعادة\s+تصميم\s+موقع/i,
    },
    {
        label: 'Cold lead lists / Email database',
        pattern: /\b(?:verified\s+email\s+list|b2b\s+(?:email\s+)?database|decision\s+makers?\s+list|prospect\s+list\s+for\s+sale|buy\s+leads|email\s+blast)\b/i,
    },
];
const SELF_DOMAIN_SCRAPE_REGEX = /\b(?:insource-eg\.com|insource-eg|came\s+across\s+your\s+(?:website|site)|visited\s+your\s+(?:website|site)|found\s+your\s+(?:website|site)|noticed\s+your\s+(?:website|site)|checked\s+out\s+your\s+(?:website|site)|reviewed\s+your\s+(?:website|site)|saw\s+your\s+(?:website|site))\b|تصفحت\s+موقعكم|زرت\s+موقعكم/i;
const COLD_OFFER_CTA_REGEX = /\b(?:quote\s*(?:&|and)\s*price\s*list|price\s*list|may\s+i\s+send\s+you|can\s+i\s+send\s+you\s+(?:a|our)|would\s+you\s+like\s+me\s+to\s+send|if\s+interested|let\s+me\s+know\s+if\s+(?:you(?:'re|\s+are)?\s+)?interested|free\s+(?:seo\s+|website\s+)?audit|free\s+proposal|no\s+obligation|reply\s+(?:with\s+)?["']?yes["']?|affordable\s+packages?|unbeatable\s+rates?|special\s+discount\s+for\s+your\s+website)\b|قائمة\s+أسعار|عرض\s+سعر\s+لخدمات\s+التسويق/i;
const TEMPLATE_INJECTION_REGEX = /\b(?:you\s+asked\s+for\s+help\s+with\s*:|not\s+sure\s+yet\b|unsubscribe\s+from\s+future|opt-?\s*out\s+(?:here|link)|click\s+here\s+to\s+(?:remove|unsubscribe)|sent\s+via\s+(?:gsa|scrapebox|contact\s+form))\b/i;
const OUTREACH_TITLE_REGEX = /\b(?:online\s+marketing\s+manager|digital\s+marketing\s+(?:manager|executive|consultant|specialist)|seo\s+(?:manager|specialist|expert|consultant|executive)|outreach\s+(?:manager|specialist|coordinator)|link\s+building\s+(?:manager|specialist)|growth\s+marketing\s+specialist)\b/i;
const HIGH_RISK_SPAM_REGEX = /\b(?:crypto\s+recovery|bitcoin\s+investment|guaranteed\s+profit|forex\s+signals?|online\s+casino|slot\s+gacor|betting\s+tips|viagra|cialis|porn|escort\s+services?|instant\s+loan\s+approval|whatsapp\s+hack|telegram\s+pump)\b/i;
const SHORTENER_OR_CHAT_SPAM_REGEX = /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy|shorturl\.at|rebrand\.ly|t\.me|wa\.me)\//i;
const URL_MATCH_REGEX = /https?:\/\/[^\s<>"']+/gi;
const HEADLESS_OR_SCRIPT_UA_REGEX = /\b(?:curl\/|python-requests|python-urllib|scrapy|go-http-client|java\/|libwww-perl|gsa\s+website|wget\/|axios\/|node-fetch|postmanruntime)\b/i;
const LEGITIMATE_BPO_INTENT_REGEX = /\b(?:call\s*center|contact\s*center|bpo|customer\s+(?:care|support|service|experience)|cx\s+pod|bilingual\s+(?:agents?|team|cx|support)|outsourc(?:e|ing)|technical\s+support|helpdesk|back-?\s*office|outbound\s+sales|lead\s+generation\s+team|dedicated\s+(?:agents?|team|seats?|pod)|sla|cairo\s+team|shift\s+coverage|24\/7\s+support)\b|مركز\s+اتصال|خدمة\s+عملاء|دعم\s+فني|تأسيس\s+فريق|مبيعات\s+B2B|الاستعانة\s+بمصادر\s+خارجية/i;
function normalizeSpamSensitivity(raw) {
    const val = (raw ?? '').trim().toLowerCase();
    if (cms_1.SPAM_SENSITIVITIES.includes(val)) {
        return val;
    }
    return 'balanced';
}
function getSpamThreshold(sensitivity) {
    return SENSITIVITY_THRESHOLDS[sensitivity] ?? SENSITIVITY_THRESHOLDS.balanced;
}
function parseRuleList(raw) {
    if (!raw || typeof raw !== 'string')
        return [];
    const seen = new Set();
    const out = [];
    const parts = raw.split(/[\r\n,;]+/);
    for (const part of parts) {
        const clean = part.trim().toLowerCase();
        if (clean.length >= 2 && !seen.has(clean)) {
            seen.add(clean);
            out.push(clean);
        }
    }
    return out;
}
function extractEmailDomain(email) {
    const idx = email.lastIndexOf('@');
    if (idx === -1)
        return '';
    return email.slice(idx + 1).trim().toLowerCase();
}
function isFreeEmailProvider(domain) {
    return FREE_EMAIL_PROVIDERS.has(domain.trim().toLowerCase());
}
function isLoopbackIp(ip) {
    if (!ip)
        return false;
    const clean = ip.trim().toLowerCase();
    return (clean === '127.0.0.1' ||
        clean === '::1' ||
        clean === '::ffff:127.0.0.1' ||
        clean === 'localhost');
}
/**
 * Generates an HMAC-signed timestamp token embedded in the lead capture form
 * to detect automated bots posting without loading the page or submitting instantaneously.
 */
function createContactFormToken(nowMs = Date.now()) {
    const ts = String(Math.floor(nowMs));
    const sig = node_crypto_1.default
        .createHmac('sha256', `${(0, database_1.getPersistedSessionSecret)()}:contact-form-v1`)
        .update(ts, 'utf8')
        .digest('hex')
        .slice(0, 24);
    return `${ts}.${sig}`;
}
function verifyContactFormToken(token, nowMs = Date.now()) {
    if (!token || typeof token !== 'string') {
        return { valid: false, elapsedMs: null };
    }
    const parts = token.trim().split('.');
    if (parts.length !== 2) {
        return { valid: false, elapsedMs: null };
    }
    const [tsRaw, sigRaw] = parts;
    if (!tsRaw || !sigRaw || !/^\d{10,16}$/.test(tsRaw) || !/^[a-f0-9]{24}$/i.test(sigRaw)) {
        return { valid: false, elapsedMs: null };
    }
    const expectedSig = node_crypto_1.default
        .createHmac('sha256', `${(0, database_1.getPersistedSessionSecret)()}:contact-form-v1`)
        .update(tsRaw, 'utf8')
        .digest('hex')
        .slice(0, 24);
    try {
        const a = Buffer.from(sigRaw, 'hex');
        const b = Buffer.from(expectedSig, 'hex');
        if (a.length !== b.length || !node_crypto_1.default.timingSafeEqual(a, b)) {
            return { valid: false, elapsedMs: null };
        }
    }
    catch {
        return { valid: false, elapsedMs: null };
    }
    const tsNum = Number(tsRaw);
    const elapsedMs = nowMs - tsNum;
    if (!Number.isFinite(elapsedMs) || elapsedMs < -5000 || elapsedMs > FORM_TOKEN_MAX_AGE_MS) {
        return { valid: false, elapsedMs: null };
    }
    return { valid: true, elapsedMs };
}
function recordAndCheckIpBurst(clientIp, nowMs = Date.now()) {
    if (!clientIp)
        return false;
    if (process.env.NODE_ENV !== 'production' && isLoopbackIp(clientIp)) {
        return false;
    }
    const ipHash = node_crypto_1.default
        .createHash('sha256')
        .update(`${(0, database_1.getPersistedSessionSecret)()}:lead-ip:${clientIp}`)
        .digest('hex')
        .slice(0, 20);
    const cutoff = nowMs - IP_BURST_WINDOW_MS;
    const recent = (ipSubmissionHistory.get(ipHash) ?? []).filter((t) => t > cutoff);
    recent.push(nowMs);
    ipSubmissionHistory.set(ipHash, recent);
    // Opportunistic cleanup to keep memory bounded
    if (ipSubmissionHistory.size > 2000) {
        for (const [key, times] of ipSubmissionHistory.entries()) {
            const alive = times.filter((t) => t > cutoff);
            if (alive.length === 0)
                ipSubmissionHistory.delete(key);
            else
                ipSubmissionHistory.set(key, alive);
        }
    }
    return recent.length > IP_BURST_LIMIT;
}
function looksLikeGibberish(input) {
    const msg = (input.message ?? '').trim();
    const name = input.fullName.trim().toLowerCase();
    const company = input.company.trim().toLowerCase();
    if (msg.length >= 36 && !/\s/.test(msg) && !/^https?:\/\//i.test(msg)) {
        return true;
    }
    if (/(.)\1{7,}/.test(msg) || /(.)\1{6,}/.test(name)) {
        return true;
    }
    if (msg.length > 0 && name.length > 2 && name === company && name === msg.toLowerCase()) {
        return true;
    }
    return false;
}
/**
 * Evaluates a contact lead submission using built-in smart cold-pitch / ad-spam rules,
 * admin-configured keywords/domains, and invisible bot traps.
 */
function evaluateLeadSpam(input, settings, signals, options) {
    const sensitivity = normalizeSpamSensitivity(settings.spamSensitivity);
    const threshold = getSpamThreshold(sensitivity);
    const reasons = [];
    let score = 0;
    const emailDomain = extractEmailDomain(input.email);
    const allowedDomains = parseRuleList(settings.spamAllowedDomains);
    const blockedDomains = parseRuleList(settings.spamBlockedDomains);
    const blockedKeywords = parseRuleList(settings.spamBlockedKeywords);
    const honeypotFilled = Boolean(signals?.honeypotValue && signals.honeypotValue.trim().length > 0);
    if (honeypotFilled) {
        score += 95;
        reasons.push('Hidden bot trap field was filled');
    }
    // Trusted sender domain allowlist bypasses content rules (unless bot trap triggered)
    if (!honeypotFilled &&
        emailDomain &&
        allowedDomains.some((d) => emailDomain === d || emailDomain.endsWith(`.${d}`))) {
        return {
            isSpam: false,
            score: 0,
            threshold,
            sensitivity,
            reasons: ['Trusted allowlisted sender domain'],
        };
    }
    // 1. Invisible bot & velocity traps
    if (signals?.formToken && signals.formToken.trim().length > 0) {
        const tokenCheck = verifyContactFormToken(signals.formToken);
        if (!tokenCheck.valid) {
            score += 30;
            reasons.push('Invalid or expired form security token');
        }
        else if (tokenCheck.elapsedMs !== null &&
            tokenCheck.elapsedMs < MIN_HUMAN_FILL_MS &&
            !(process.env.NODE_ENV !== 'production' && isLoopbackIp(signals.clientIp))) {
            score += 25;
            reasons.push(`Submitted unusually fast (${Math.max(0, tokenCheck.elapsedMs)}ms)`);
        }
    }
    if (options?.recordIpHit && recordAndCheckIpBurst(signals?.clientIp)) {
        score += 40;
        reasons.push('Rapid burst submissions from same IP');
    }
    if (signals?.userAgent && HEADLESS_OR_SCRIPT_UA_REGEX.test(signals.userAgent)) {
        score += 35;
        reasons.push('Automated HTTP client user-agent');
    }
    // 2. Admin custom domain & keyword rules
    let hitAdminBlockRule = false;
    if (emailDomain &&
        blockedDomains.some((d) => emailDomain === d || emailDomain.endsWith(`.${d}`))) {
        score += 80;
        hitAdminBlockRule = true;
        reasons.push(`Blocked sender domain (${emailDomain})`);
    }
    const combinedText = [
        input.fullName,
        input.company,
        input.email,
        input.focusArea,
        input.message ?? '',
    ]
        .join('\n')
        .trim();
    const combinedLower = combinedText.toLowerCase();
    if (blockedKeywords.length > 0) {
        const matchedCustom = [];
        for (const kw of blockedKeywords) {
            if (combinedLower.includes(kw)) {
                matchedCustom.push(kw);
            }
        }
        if (matchedCustom.length > 0) {
            score += Math.min(90, matchedCustom.length * 45);
            hitAdminBlockRule = true;
            reasons.push(`Blocked keyword match (${matchedCustom.slice(0, 3).join(', ')})`);
        }
    }
    // 3. Built-in smart cold-pitch & ad-spam detection (EN + AR)
    const messageText = (input.message ?? '').trim();
    if (SELF_DOMAIN_SCRAPE_REGEX.test(messageText)) {
        score += 35;
        reasons.push('Automated website-scrape outreach greeting');
    }
    const matchedPitchFamilies = [];
    for (const fam of MARKETING_PITCH_FAMILIES) {
        if (fam.pattern.test(messageText)) {
            matchedPitchFamilies.push(fam.label);
        }
    }
    if (matchedPitchFamilies.length >= 3) {
        score += 62;
        reasons.push(`Unsolicited marketing / SEO pitch (${matchedPitchFamilies.slice(0, 3).join(', ')})`);
    }
    else if (matchedPitchFamilies.length === 2) {
        score += 40;
        reasons.push(`Marketing agency pitch terms (${matchedPitchFamilies.join(', ')})`);
    }
    else if (matchedPitchFamilies.length === 1) {
        score += 18;
        reasons.push(`Mentions ${matchedPitchFamilies[0]}`);
    }
    if (COLD_OFFER_CTA_REGEX.test(messageText)) {
        score += 28;
        reasons.push('Unsolicited quote / price-list solicitation');
    }
    if (TEMPLATE_INJECTION_REGEX.test(messageText)) {
        score += 45;
        reasons.push('Automated form-filler template signature');
    }
    if (OUTREACH_TITLE_REGEX.test(combinedText)) {
        score += 22;
        reasons.push('Outreach / marketing agency sender signature');
    }
    if (HIGH_RISK_SPAM_REGEX.test(combinedText)) {
        score += 70;
        reasons.push('High-risk spam / scam vertical keywords');
    }
    const urls = messageText.match(URL_MATCH_REGEX) ?? [];
    if (urls.length >= 4) {
        score += 40;
        reasons.push(`Excessive promotional links (${urls.length} URLs)`);
    }
    else if (urls.length >= 2) {
        score += 20;
        reasons.push(`Multiple external links (${urls.length} URLs)`);
    }
    if (SHORTENER_OR_CHAT_SPAM_REGEX.test(messageText)) {
        score += 30;
        reasons.push('Shortened or unsolicited chat spam link');
    }
    if (emailDomain && DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
        score += 40;
        reasons.push(`Disposable email provider (${emailDomain})`);
    }
    if (looksLikeGibberish(input)) {
        score += 30;
        reasons.push('Gibberish or repetitive filler text');
    }
    // Positive signal dampening: protect genuine Insource BPO / CX inquiries from false positives
    if (!honeypotFilled &&
        !hitAdminBlockRule &&
        matchedPitchFamilies.length < 2 &&
        LEGITIMATE_BPO_INTENT_REGEX.test(messageText)) {
        score = Math.max(0, score - 20);
    }
    const finalScore = Math.min(100, Math.max(0, Math.round(score)));
    return {
        isSpam: finalScore >= threshold,
        score: finalScore,
        threshold,
        sensitivity,
        reasons: reasons.slice(0, 6),
    };
}
//# sourceMappingURL=spamService.js.map