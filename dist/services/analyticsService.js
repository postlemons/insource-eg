"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCountryName = getCountryName;
exports.shouldTrackPath = shouldTrackPath;
exports.hashVisitorIp = hashVisitorIp;
exports.computeServerFingerprintHash = computeServerFingerprintHash;
exports.parseUserAgent = parseUserAgent;
exports.classifyDevice = classifyDevice;
exports.extractReferrerHost = extractReferrerHost;
exports.detectPlatform = detectPlatform;
exports.evaluateBotSignals = evaluateBotSignals;
exports.resolveCountryCode = resolveCountryCode;
exports.recordEvent = recordEvent;
exports.trackPublicPageview = trackPublicPageview;
exports.parseBeaconPayload = parseBeaconPayload;
exports.recordEngagementBeacon = recordEngagementBeacon;
exports.getAnalyticsSummary = getAnalyticsSummary;
exports.queryTrafficInspector = queryTrafficInspector;
exports.exportTrafficInspectorCsv = exportTrafficInspectorCsv;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const EXCLUDED_PREFIXES = [
    '/analytics/manage',
    '/admin',
    '/api',
    '/assets',
    '/css',
    '/js',
    '/images',
    '/fonts',
    '/lang',
];
const EXCLUDED_EXACT_PATHS = new Set([
    '/health',
    '/sitemap.xml',
    '/robots.txt',
    '/manifest.webmanifest',
    '/favicon.ico',
    '/favicon.png',
    '/apple-icon.png',
    '/opengraph-image',
    '/twitter-image',
]);
const STATIC_EXT_REGEX = /\.(?:css|js|mjs|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|json|xml|txt|webmanifest)$/i;
const TIMEZONE_TO_COUNTRY = {
    'Africa/Cairo': 'EG',
    'Asia/Riyadh': 'SA',
    'Asia/Dubai': 'AE',
    'Asia/Kuwait': 'KW',
    'Asia/Qatar': 'QA',
    'Asia/Bahrain': 'BH',
    'Asia/Muscat': 'OM',
    'Asia/Amman': 'JO',
    'Asia/Beirut': 'LB',
    'Asia/Baghdad': 'IQ',
    'Asia/Damascus': 'SY',
    'Asia/Aden': 'YE',
    'Asia/Gaza': 'PS',
    'Asia/Hebron': 'PS',
    'Africa/Casablanca': 'MA',
    'Africa/Tunis': 'TN',
    'Africa/Algiers': 'DZ',
    'Africa/Tripoli': 'LY',
    'Africa/Khartoum': 'SD',
    'America/New_York': 'US',
    'America/Chicago': 'US',
    'America/Denver': 'US',
    'America/Los_Angeles': 'US',
    'America/Phoenix': 'US',
    'America/Detroit': 'US',
    'America/Anchorage': 'US',
    'Pacific/Honolulu': 'US',
    'America/Toronto': 'CA',
    'America/Vancouver': 'CA',
    'America/Edmonton': 'CA',
    'America/Montreal': 'CA',
    'Europe/London': 'GB',
    'Europe/Dublin': 'IE',
    'Europe/Berlin': 'DE',
    'Europe/Paris': 'FR',
    'Europe/Amsterdam': 'NL',
    'Europe/Brussels': 'BE',
    'Europe/Madrid': 'ES',
    'Europe/Rome': 'IT',
    'Europe/Zurich': 'CH',
    'Europe/Vienna': 'AT',
    'Europe/Stockholm': 'SE',
    'Europe/Oslo': 'NO',
    'Europe/Copenhagen': 'DK',
    'Europe/Helsinki': 'FI',
    'Europe/Warsaw': 'PL',
    'Europe/Prague': 'CZ',
    'Europe/Lisbon': 'PT',
    'Europe/Athens': 'GR',
    'Europe/Istanbul': 'TR',
    'Asia/Istanbul': 'TR',
    'Asia/Kolkata': 'IN',
    'Asia/Calcutta': 'IN',
    'Asia/Karachi': 'PK',
    'Asia/Singapore': 'SG',
    'Asia/Kuala_Lumpur': 'MY',
    'Asia/Tokyo': 'JP',
    'Asia/Seoul': 'KR',
    'Asia/Shanghai': 'CN',
    'Asia/Hong_Kong': 'HK',
    'Asia/Manila': 'PH',
    'Asia/Jakarta': 'ID',
    'Australia/Sydney': 'AU',
    'Australia/Melbourne': 'AU',
    'Australia/Brisbane': 'AU',
    'Australia/Perth': 'AU',
    'Pacific/Auckland': 'NZ',
    'America/Sao_Paulo': 'BR',
    'America/Mexico_City': 'MX',
    'Africa/Johannesburg': 'ZA',
    'Africa/Lagos': 'NG',
    'Africa/Nairobi': 'KE',
};
const regionNames = typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;
const BOT_CATEGORY_LABELS = {
    human: 'Likely Human',
    suspected_bot: 'Suspected Bot / Automation',
    verified_crawler: 'Verified Search & Social Bots',
    ai_crawler: 'AI Crawlers & Scrapers',
};
const VERIFIED_CRAWLERS = [
    { pattern: /Googlebot/i, name: 'Googlebot' },
    { pattern: /Bingbot/i, name: 'Bingbot' },
    { pattern: /Applebot(?!-Extended)/i, name: 'Applebot' },
    { pattern: /DuckDuckBot/i, name: 'DuckDuckBot' },
    { pattern: /YandexBot/i, name: 'YandexBot' },
    { pattern: /Baiduspider/i, name: 'Baiduspider' },
    { pattern: /Slurp/i, name: 'Yahoo Slurp' },
    { pattern: /facebookexternalhit|Facebot/i, name: 'Facebook Crawler' },
    { pattern: /LinkedInBot/i, name: 'LinkedInBot' },
    { pattern: /Twitterbot/i, name: 'Twitterbot' },
    { pattern: /Slackbot/i, name: 'Slackbot' },
    { pattern: /Discordbot/i, name: 'Discordbot' },
    { pattern: /TelegramBot/i, name: 'TelegramBot' },
    { pattern: /WhatsApp\//i, name: 'WhatsApp Preview' },
    { pattern: /Pinterestbot/i, name: 'Pinterestbot' },
    { pattern: /UptimeRobot/i, name: 'UptimeRobot' },
];
const AI_CRAWLERS = [
    { pattern: /GPTBot/i, name: 'GPTBot' },
    { pattern: /OAI-SearchBot/i, name: 'OAI-SearchBot' },
    { pattern: /ChatGPT-User/i, name: 'ChatGPT-User' },
    { pattern: /ClaudeBot|Claude-Web|anthropic-ai/i, name: 'ClaudeBot' },
    { pattern: /PerplexityBot/i, name: 'PerplexityBot' },
    { pattern: /Google-Extended/i, name: 'Google-Extended' },
    { pattern: /Bytespider/i, name: 'Bytespider' },
    { pattern: /CCBot/i, name: 'CCBot' },
    { pattern: /Meta-ExternalAgent|Meta-ExternalFetcher/i, name: 'Meta-ExternalAgent' },
    { pattern: /Amazonbot/i, name: 'Amazonbot' },
    { pattern: /Applebot-Extended/i, name: 'Applebot-Extended' },
    { pattern: /cohere-ai/i, name: 'Cohere AI' },
];
const SCRAPER_OR_CLI_BOTS = [
    { pattern: /AhrefsBot/i, name: 'AhrefsBot' },
    { pattern: /SemrushBot/i, name: 'SemrushBot' },
    { pattern: /MJ12bot/i, name: 'MJ12bot' },
    { pattern: /DotBot/i, name: 'DotBot' },
    { pattern: /PetalBot/i, name: 'PetalBot' },
    { pattern: /BLEXBot/i, name: 'BLEXBot' },
    { pattern: /DataForSeoBot/i, name: 'DataForSeoBot' },
    { pattern: /Screaming Frog/i, name: 'Screaming Frog' },
    { pattern: /Scrapy/i, name: 'Scrapy' },
    { pattern: /\bcurl\//i, name: 'cURL' },
    { pattern: /\bWget\//i, name: 'Wget' },
    { pattern: /python-requests|Python-urllib|aiohttp|httpx/i, name: 'Python HTTP' },
    { pattern: /Go-http-client/i, name: 'Go HTTP Client' },
    { pattern: /\baxios\//i, name: 'Axios' },
    { pattern: /node-fetch|undici/i, name: 'Node Fetch' },
    { pattern: /PostmanRuntime|Insomnia/i, name: 'API Client' },
    { pattern: /Apache-HttpClient|Java\/|libwww-perl|okhttp/i, name: 'HTTP Bot' },
];
const HEADLESS_PATTERNS = [
    { pattern: /HeadlessChrome/i, name: 'Headless Chrome' },
    { pattern: /Playwright/i, name: 'Playwright' },
    { pattern: /Puppeteer/i, name: 'Puppeteer' },
    { pattern: /PhantomJS/i, name: 'PhantomJS' },
    { pattern: /Selenium|WebDriver/i, name: 'Selenium' },
];
// Bounded in-memory burst detector per salted IP hash (10-second sliding window)
const ipBurstMap = new Map();
function checkIpBurst(ipHash) {
    if (!ipHash)
        return false;
    const now = Date.now();
    const entry = ipBurstMap.get(ipHash);
    if (entry && entry.resetAt > now) {
        entry.count += 1;
        return entry.count > 25;
    }
    if (ipBurstMap.size > 2000) {
        ipBurstMap.clear();
    }
    ipBurstMap.set(ipHash, { count: 1, resetAt: now + 10_000 });
    return false;
}
function getCountryName(code) {
    const clean = code.trim().toUpperCase();
    if (!clean || clean === 'UNKNOWN' || !/^[A-Z]{2}$/.test(clean)) {
        return 'Unknown';
    }
    try {
        return regionNames?.of(clean) || clean;
    }
    catch {
        return clean;
    }
}
function shouldTrackPath(pathname) {
    if (!pathname || !pathname.startsWith('/')) {
        return false;
    }
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (EXCLUDED_EXACT_PATHS.has(normalized)) {
        return false;
    }
    if (normalized.endsWith('/opengraph-image') || normalized.endsWith('/twitter-image')) {
        return false;
    }
    for (const prefix of EXCLUDED_PREFIXES) {
        if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
            return false;
        }
    }
    if (STATIC_EXT_REGEX.test(normalized)) {
        return false;
    }
    return true;
}
function hashVisitorIp(req) {
    const rawIp = req.ip || req.socket.remoteAddress || '';
    if (!rawIp)
        return '';
    return node_crypto_1.default
        .createHmac('sha256', `${(0, database_1.getPersistedSessionSecret)()}:ip-v1`)
        .update(rawIp)
        .digest('hex')
        .slice(0, 16);
}
function computeServerFingerprintHash(ipHash, userAgent, acceptLanguage, secChUa) {
    return node_crypto_1.default
        .createHash('sha256')
        .update(`${ipHash}|${userAgent.slice(0, 240)}|${acceptLanguage.slice(0, 64)}|${secChUa.slice(0, 128)}`)
        .digest('hex')
        .slice(0, 16);
}
function parseUserAgent(userAgentRaw) {
    const ua = (userAgentRaw ?? '').trim();
    if (!ua) {
        return {
            browser: 'Unknown',
            browserVersion: '',
            os: 'Unknown',
            osVersion: '',
            deviceClass: 'bot',
            crawlerKind: 'none',
            crawlerName: '',
        };
    }
    let crawlerKind = 'none';
    let crawlerName = '';
    for (const item of AI_CRAWLERS) {
        if (item.pattern.test(ua)) {
            crawlerKind = 'ai';
            crawlerName = item.name;
            break;
        }
    }
    if (crawlerKind === 'none') {
        for (const item of VERIFIED_CRAWLERS) {
            if (item.pattern.test(ua)) {
                crawlerKind = 'verified';
                crawlerName = item.name;
                break;
            }
        }
    }
    if (crawlerKind === 'none') {
        for (const item of SCRAPER_OR_CLI_BOTS) {
            if (item.pattern.test(ua)) {
                crawlerKind = 'scraper';
                crawlerName = item.name;
                break;
            }
        }
    }
    if (crawlerKind === 'none') {
        for (const item of HEADLESS_PATTERNS) {
            if (item.pattern.test(ua)) {
                crawlerKind = 'headless';
                crawlerName = item.name;
                break;
            }
        }
    }
    // OS detection
    let os = 'Unknown';
    let osVersion = '';
    const iosMatch = ua.match(/(?:iPhone OS|CPU OS|CPU iPhone OS)\s+(\d+[._]\d+(?:[._]\d+)?)/i);
    const androidMatch = ua.match(/Android\s+(\d+(?:\.\d+)?)/i);
    const winMatch = ua.match(/Windows NT\s+(\d+\.\d+)/i);
    const macMatch = ua.match(/Mac OS X\s+(\d+[._]\d+(?:[._]\d+)?)/i);
    if (iosMatch) {
        os = 'iOS';
        osVersion = (iosMatch[1] || '').replace(/_/g, '.');
    }
    else if (androidMatch) {
        os = 'Android';
        osVersion = androidMatch[1] || '';
    }
    else if (winMatch) {
        os = 'Windows';
        const nt = winMatch[1] || '';
        osVersion = nt === '10.0' ? '10/11' : nt === '6.3' ? '8.1' : nt === '6.2' ? '8' : nt === '6.1' ? '7' : nt;
    }
    else if (/Windows/i.test(ua)) {
        os = 'Windows';
    }
    else if (macMatch) {
        os = 'macOS';
        osVersion = (macMatch[1] || '').replace(/_/g, '.');
    }
    else if (/CrOS/i.test(ua)) {
        os = 'ChromeOS';
    }
    else if (/Linux|Ubuntu|Fedora|Debian|X11/i.test(ua)) {
        os = 'Linux';
    }
    else if (crawlerKind === 'verified' || crawlerKind === 'ai' || crawlerKind === 'scraper') {
        os = 'Bot / Server';
    }
    // Browser detection
    let browser = crawlerName || 'Other';
    let browserVersion = '';
    const matchVer = (re) => {
        const m = ua.match(re);
        return m?.[1] ? m[1].split('.').slice(0, 2).join('.') : '';
    };
    if (crawlerKind === 'verified' || crawlerKind === 'ai' || crawlerKind === 'scraper') {
        browser = crawlerName;
        browserVersion = matchVer(new RegExp(`${crawlerName.replace(/[^a-z0-9]/gi, '.')}[/\\s]([\\d.]+)`, 'i'));
    }
    else if (/HeadlessChrome\/([\d.]+)/i.test(ua)) {
        browser = 'Headless Chrome';
        browserVersion = matchVer(/HeadlessChrome\/([\d.]+)/i);
    }
    else if (/SamsungBrowser\/([\d.]+)/i.test(ua)) {
        browser = 'Samsung Internet';
        browserVersion = matchVer(/SamsungBrowser\/([\d.]+)/i);
    }
    else if (/(?:OPR|Opera)\/([\d.]+)/i.test(ua)) {
        browser = 'Opera';
        browserVersion = matchVer(/(?:OPR|Opera)\/([\d.]+)/i);
    }
    else if (/(?:Edg|EdgA|EdgiOS)\/([\d.]+)/i.test(ua)) {
        browser = 'Edge';
        browserVersion = matchVer(/(?:Edg|EdgA|EdgiOS)\/([\d.]+)/i);
    }
    else if (/Brave\/([\d.]+)/i.test(ua)) {
        browser = 'Brave';
        browserVersion = matchVer(/Brave\/([\d.]+)/i);
    }
    else if (/Vivaldi\/([\d.]+)/i.test(ua)) {
        browser = 'Vivaldi';
        browserVersion = matchVer(/Vivaldi\/([\d.]+)/i);
    }
    else if (/(?:Firefox|FxiOS)\/([\d.]+)/i.test(ua)) {
        browser = 'Firefox';
        browserVersion = matchVer(/(?:Firefox|FxiOS)\/([\d.]+)/i);
    }
    else if (/(?:Chrome|CriOS)\/([\d.]+)/i.test(ua)) {
        browser = 'Chrome';
        browserVersion = matchVer(/(?:Chrome|CriOS)\/([\d.]+)/i);
    }
    else if (/Version\/([\d.]+).*Safari\//i.test(ua)) {
        browser = 'Safari';
        browserVersion = matchVer(/Version\/([\d.]+)/i);
    }
    else if (/Safari\//i.test(ua)) {
        browser = 'Safari';
    }
    // Device class detection (keep browser-driven headless visits as desktop/mobile/tablet; server bots as 'bot')
    let deviceClass = 'desktop';
    if (crawlerKind === 'verified' || crawlerKind === 'ai' || crawlerKind === 'scraper') {
        deviceClass = 'bot';
    }
    else if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
        deviceClass = 'tablet';
    }
    else if (/mobile|iphone|ipod|android.*mobile|blackberry|opera mini|iemobile|wpdesktop/i.test(ua)) {
        deviceClass = 'mobile';
    }
    else {
        deviceClass = 'desktop';
    }
    return {
        browser,
        browserVersion,
        os,
        osVersion,
        deviceClass,
        crawlerKind,
        crawlerName,
    };
}
function classifyDevice(userAgent) {
    return parseUserAgent(userAgent).deviceClass;
}
function extractReferrerHost(referer) {
    if (!referer) {
        return '';
    }
    try {
        const host = new URL(referer).hostname.toLowerCase().replace(/^www\./, '');
        if (host === 'localhost' || host === '127.0.0.1' || host === 'insource-eg.com') {
            return '';
        }
        return host.slice(0, 120);
    }
    catch {
        return '';
    }
}
function sanitizeUtm(raw) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .slice(0, 48);
}
function detectPlatform(referrerHost, utmSource, userAgent) {
    const utm = utmSource.trim().toLowerCase();
    const ref = referrerHost.trim().toLowerCase();
    const ua = userAgent;
    // 1. Explicit UTM source mapping
    if (utm) {
        if (/^(google|adwords|gads)$/.test(utm))
            return 'Google';
        if (/^(linkedin|li)$/.test(utm))
            return 'LinkedIn';
        if (/^(facebook|fb|meta)$/.test(utm))
            return 'Facebook';
        if (/^(instagram|ig)$/.test(utm))
            return 'Instagram';
        if (/^(twitter|x)$/.test(utm))
            return 'X / Twitter';
        if (/^(whatsapp|wa)$/.test(utm))
            return 'WhatsApp';
        if (/^(youtube|yt)$/.test(utm))
            return 'YouTube';
        if (/^tiktok$/.test(utm))
            return 'TikTok';
        if (/^bing$/.test(utm))
            return 'Bing';
        if (/^(chatgpt|openai|perplexity|claude)$/.test(utm))
            return 'AI Search';
        if (/^(reddit)$/.test(utm))
            return 'Reddit';
        if (/^(telegram|tg)$/.test(utm))
            return 'Telegram';
        if (/^(email|newsletter|mailchimp|hubspot)$/.test(utm))
            return 'Email';
        return utm.charAt(0).toUpperCase() + utm.slice(1);
    }
    // 2. Referrer domain classification
    if (ref) {
        if (/(^|\.)google\.[a-z.]+$/.test(ref) || ref === 'ampproject.org')
            return 'Google Search';
        if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(ref))
            return 'LinkedIn';
        if (/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(ref))
            return 'Facebook';
        if (/(^|\.)(instagram\.com|instagr\.am)$/.test(ref))
            return 'Instagram';
        if (/(^|\.)(t\.co|x\.com|twitter\.com)$/.test(ref))
            return 'X / Twitter';
        if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(ref))
            return 'WhatsApp';
        if (/(^|\.)(youtube\.com|youtu\.be)$/.test(ref))
            return 'YouTube';
        if (/(^|\.)tiktok\.com$/.test(ref))
            return 'TikTok';
        if (/(^|\.)bing\.com$/.test(ref))
            return 'Bing';
        if (/(^|\.)duckduckgo\.com$/.test(ref))
            return 'DuckDuckGo';
        if (/(^|\.)yahoo\.com$/.test(ref))
            return 'Yahoo';
        if (/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com)$/.test(ref)) {
            return 'AI Search';
        }
        if (/(^|\.)(reddit\.com|redd\.it)$/.test(ref))
            return 'Reddit';
        if (/(^|\.)(t\.me|telegram\.org)$/.test(ref))
            return 'Telegram';
        if (/(^|\.)github\.com$/.test(ref))
            return 'GitHub';
        return ref.slice(0, 64);
    }
    // 3. In-app browser UA hints (often omit Referer header)
    if (/FBAN|FBAV|FB_IAB/i.test(ua))
        return 'Facebook';
    if (/Instagram/i.test(ua))
        return 'Instagram';
    if (/LinkedInApp/i.test(ua))
        return 'LinkedIn';
    if (/WhatsApp/i.test(ua))
        return 'WhatsApp';
    if (/BytedanceWebview|musical_ly|TikTok/i.test(ua))
        return 'TikTok';
    if (/Twitter/i.test(ua))
        return 'X / Twitter';
    return 'Direct';
}
function evaluateBotSignals(req, parsedUa, ipHash, clientFp, engagement) {
    const ua = (req.get('user-agent') ?? '').trim();
    const acceptLang = (req.get('accept-language') ?? '').trim();
    const accept = (req.get('accept') ?? '').trim();
    const signals = [];
    let score = 0;
    if (parsedUa.crawlerKind === 'verified') {
        return {
            isBot: true,
            botScore: 95,
            botCategory: 'verified_crawler',
            botSignals: ['verified_crawler_ua'],
        };
    }
    if (parsedUa.crawlerKind === 'ai') {
        return {
            isBot: true,
            botScore: 95,
            botCategory: 'ai_crawler',
            botSignals: ['ai_crawler_ua'],
        };
    }
    if (parsedUa.crawlerKind === 'scraper') {
        score += 90;
        signals.push('scraper_or_cli_ua');
    }
    else if (parsedUa.crawlerKind === 'headless') {
        score += 65;
        signals.push('headless_browser_ua');
    }
    if (!ua || ua.length < 12) {
        score += 55;
        signals.push('missing_or_short_ua');
    }
    if (!acceptLang) {
        score += 25;
        signals.push('missing_accept_language');
    }
    if (!accept || (accept === '*/*' && req.method.toUpperCase() === 'GET')) {
        score += 15;
        signals.push('non_browser_accept');
    }
    if (checkIpBurst(ipHash)) {
        score += 40;
        signals.push('high_request_burst');
    }
    if (clientFp) {
        if (clientFp.webdriver === true) {
            score += 55;
            signals.push('navigator_webdriver');
        }
        if (clientFp.outerWidthZero === true) {
            score += 35;
            signals.push('zero_outer_viewport');
        }
        if (clientFp.webglRenderer &&
            /SwiftShader|llvmpipe|Mesa OffScreen|Microsoft Basic Render/i.test(clientFp.webglRenderer)) {
            score += 25;
            signals.push('software_webgl_renderer');
        }
        if (clientFp.languages !== undefined && clientFp.languages.trim() === '') {
            score += 15;
            signals.push('empty_languages');
        }
        if (engagement &&
            engagement.durationMs >= 15_000 &&
            engagement.maxScrollPct === 0 &&
            (clientFp.interactionCount ?? 0) === 0) {
            score += 20;
            signals.push('zero_interaction_dwell');
        }
    }
    const clampedScore = Math.min(100, Math.max(0, score));
    const isBot = clampedScore >= 50;
    const botCategory = isBot ? 'suspected_bot' : 'human';
    return {
        isBot,
        botScore: clampedScore,
        botCategory,
        botSignals: Array.from(new Set(signals)),
    };
}
function resolveCountryCode(req, clientTimezone) {
    const headerKeys = [
        'cf-ipcountry',
        'x-vercel-ip-country',
        'cloudfront-viewer-country',
        'x-country-code',
        'x-geo-country',
    ];
    for (const h of headerKeys) {
        const val = req.get(h);
        if (val) {
            const code = val.trim().toUpperCase();
            if (/^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1') {
                return code;
            }
        }
    }
    if (clientTimezone && typeof clientTimezone === 'string') {
        const tz = clientTimezone.trim();
        const mapped = TIMEZONE_TO_COUNTRY[tz];
        if (mapped) {
            return mapped;
        }
    }
    const acceptLang = req.get('accept-language');
    if (acceptLang) {
        const firstTag = acceptLang.split(',')[0]?.split(';')[0]?.trim() || '';
        const regionMatch = firstTag.match(/^[a-z]{2,3}[-_]([A-Z]{2})$/i);
        if (regionMatch?.[1]) {
            const code = regionMatch[1].toUpperCase();
            if (/^[A-Z]{2}$/.test(code)) {
                return code;
            }
        }
    }
    return '';
}
async function recordEvent(input) {
    const { analyticsEvents } = (0, database_1.getCollections)();
    const normalizedPath = input.pagePath.length > 1 ? input.pagePath.replace(/\/+$/, '') : input.pagePath || '/';
    const doc = {
        eventType: input.eventType,
        path: normalizedPath,
        locale: input.locale,
        platform: input.platform || detectPlatform(input.referrerHost ?? '', input.utmSource ?? '', input.userAgent ?? ''),
        referrerHost: input.referrerHost ?? '',
        utmSource: input.utmSource ?? '',
        deviceClass: input.deviceClass ?? 'desktop',
        browser: input.browser ?? 'Unknown',
        browserVersion: input.browserVersion ?? '',
        os: input.os ?? 'Unknown',
        osVersion: input.osVersion ?? '',
        countryCode: input.countryCode ?? '',
        isBot: input.isBot ?? false,
        botScore: Math.min(100, Math.max(0, Math.round(input.botScore ?? 0))),
        botCategory: input.botCategory ?? 'human',
        botSignals: Array.isArray(input.botSignals) ? input.botSignals.slice(0, 12) : [],
        ipHash: input.ipHash ?? '',
        fingerprintHash: input.fingerprintHash ?? '',
        userAgent: (input.userAgent ?? '').slice(0, 320),
        acceptLanguage: (input.acceptLanguage ?? '').slice(0, 96),
        secChUa: (input.secChUa ?? '').slice(0, 160),
        createdAt: new Date().toISOString(),
    };
    await analyticsEvents.insertOne(doc);
}
function trackPublicPageview(req, locale, pagePath) {
    if (req.method.toUpperCase() !== 'GET') {
        return;
    }
    const targetPath = pagePath ?? req.path;
    if (!shouldTrackPath(targetPath)) {
        return;
    }
    const ua = req.get('user-agent') ?? '';
    const acceptLanguage = req.get('accept-language') ?? '';
    const secChUa = req.get('sec-ch-ua') ?? '';
    const referrerHost = extractReferrerHost(req.get('referer'));
    const utmSource = sanitizeUtm(req.query?.utm_source);
    const countryCode = resolveCountryCode(req);
    const parsedUa = parseUserAgent(ua);
    const ipHash = hashVisitorIp(req);
    const fingerprintHash = computeServerFingerprintHash(ipHash, ua, acceptLanguage, secChUa);
    const platform = detectPlatform(referrerHost, utmSource, ua);
    const botEval = evaluateBotSignals(req, parsedUa, ipHash);
    void recordEvent({
        eventType: 'pageview',
        pagePath: targetPath,
        locale,
        platform,
        referrerHost,
        utmSource,
        deviceClass: parsedUa.deviceClass,
        browser: parsedUa.browser,
        browserVersion: parsedUa.browserVersion,
        os: parsedUa.os,
        osVersion: parsedUa.osVersion,
        countryCode,
        isBot: botEval.isBot,
        botScore: botEval.botScore,
        botCategory: botEval.botCategory,
        botSignals: botEval.botSignals,
        ipHash,
        fingerprintHash,
        userAgent: ua,
        acceptLanguage,
        secChUa,
    }).catch((err) => {
        console.error('[analytics] Failed to record pageview:', err);
    });
}
function sanitizeId(raw) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 64);
}
function sanitizeLabel(raw, maxLen) {
    if (typeof raw !== 'string')
        return '';
    return raw
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen);
}
function sanitizePositiveInt(raw, max) {
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0)
        return undefined;
    return Math.min(max, Math.round(num));
}
function sanitizePositiveFloat(raw, max) {
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0)
        return undefined;
    return Math.min(max, Number(num.toFixed(2)));
}
function parseClientFingerprint(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return undefined;
    }
    const obj = raw;
    const sanitizeRes = (val) => {
        if (typeof val !== 'string')
            return undefined;
        const clean = val.trim().slice(0, 24);
        return /^\d{2,5}x\d{2,5}$/.test(clean) ? clean : undefined;
    };
    return {
        fingerprintHash: sanitizeId(obj.fingerprintHash).slice(0, 32) || undefined,
        screenRes: sanitizeRes(obj.screenRes),
        viewportRes: sanitizeRes(obj.viewportRes),
        colorDepth: sanitizePositiveInt(obj.colorDepth, 64),
        pixelRatio: sanitizePositiveFloat(obj.pixelRatio, 10),
        cpuCores: sanitizePositiveInt(obj.cpuCores, 256),
        deviceMemoryGb: sanitizePositiveFloat(obj.deviceMemoryGb, 256),
        touchPoints: sanitizePositiveInt(obj.touchPoints, 64),
        language: sanitizeLabel(obj.language, 24) || undefined,
        languages: typeof obj.languages === 'string' ? sanitizeLabel(obj.languages, 120) : undefined,
        platformHint: sanitizeLabel(obj.platformHint, 48) || undefined,
        colorScheme: obj.colorScheme === 'dark' || obj.colorScheme === 'light' ? obj.colorScheme : undefined,
        reducedMotion: typeof obj.reducedMotion === 'boolean' ? obj.reducedMotion : undefined,
        cookiesEnabled: typeof obj.cookiesEnabled === 'boolean' ? obj.cookiesEnabled : undefined,
        doNotTrack: sanitizeLabel(obj.doNotTrack, 16) || undefined,
        connectionType: sanitizeLabel(obj.connectionType, 24) || undefined,
        webglRenderer: sanitizeLabel(obj.webglRenderer, 140) || undefined,
        canvasHash: sanitizeId(obj.canvasHash).slice(0, 32) || undefined,
        webdriver: typeof obj.webdriver === 'boolean' ? obj.webdriver : undefined,
        outerWidthZero: typeof obj.outerWidthZero === 'boolean' ? obj.outerWidthZero : undefined,
        interactionCount: sanitizePositiveInt(obj.interactionCount, 100_000),
    };
}
function parseBeaconPayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
    }
    const obj = raw;
    const visitId = sanitizeId(obj.visitId);
    const sessionId = sanitizeId(obj.sessionId);
    const rawPath = typeof obj.path === 'string' ? obj.path.trim() : '';
    const pathOnly = rawPath.split('?')[0]?.split('#')[0] || '';
    if (!visitId || !pathOnly.startsWith('/') || !shouldTrackPath(pathOnly)) {
        return null;
    }
    const locale = obj.locale === 'ar' ? 'ar' : 'en';
    const durationMs = Math.min(1_800_000, Math.max(0, Math.round(Number(obj.durationMs || 0) || 0)));
    const maxScrollPct = Math.min(100, Math.max(0, Math.round(Number(obj.maxScrollPct || 0) || 0)));
    const sections = [];
    if (Array.isArray(obj.sections)) {
        for (const item of obj.sections.slice(0, 25)) {
            if (!item || typeof item !== 'object')
                continue;
            const rec = item;
            const key = sanitizeId(rec.key);
            const label = sanitizeLabel(rec.label, 80);
            const dwellMs = Math.min(1_800_000, Math.max(0, Math.round(Number(rec.dwellMs || 0) || 0)));
            if (key && label && dwellMs >= 600) {
                sections.push({ key, label, dwellMs });
            }
        }
    }
    const clicks = [];
    if (Array.isArray(obj.clicks)) {
        for (const item of obj.clicks.slice(0, 10)) {
            if (!item || typeof item !== 'object')
                continue;
            const rec = item;
            const label = sanitizeLabel(rec.label, 80);
            const href = sanitizeLabel(rec.href, 180);
            if (label && href) {
                clicks.push({ label, href });
            }
        }
    }
    return {
        visitId,
        sessionId: sessionId || visitId,
        path: pathOnly.length > 1 ? pathOnly.replace(/\/+$/, '') : '/',
        locale,
        durationMs,
        maxScrollPct,
        timezone: typeof obj.timezone === 'string' ? obj.timezone.trim().slice(0, 64) : undefined,
        utmSource: sanitizeUtm(obj.utmSource) || undefined,
        referrerHost: typeof obj.referrerHost === 'string'
            ? extractReferrerHost(obj.referrerHost.startsWith('http') ? obj.referrerHost : `https://${obj.referrerHost}`) || undefined
            : undefined,
        fingerprint: parseClientFingerprint(obj.fingerprint),
        sections,
        clicks,
    };
}
async function recordEngagementBeacon(req, rawBody) {
    const payload = parseBeaconPayload(rawBody);
    if (!payload) {
        return false;
    }
    try {
        const { analyticsVisits, analyticsSectionReads, analyticsClicks, analyticsEvents } = (0, database_1.getCollections)();
        const nowIso = new Date().toISOString();
        const ua = req.get('user-agent') ?? '';
        const acceptLanguage = req.get('accept-language') ?? '';
        const secChUa = req.get('sec-ch-ua') ?? '';
        const parsedUa = parseUserAgent(ua);
        const countryCode = resolveCountryCode(req, payload.timezone);
        const referrerHost = payload.referrerHost || extractReferrerHost(req.get('referer'));
        const utmSource = payload.utmSource || '';
        const platform = detectPlatform(referrerHost, utmSource, ua);
        const ipHash = hashVisitorIp(req);
        const fp = payload.fingerprint;
        const fingerprintHash = fp?.fingerprintHash || computeServerFingerprintHash(ipHash, ua, acceptLanguage, secChUa);
        const botEval = evaluateBotSignals(req, parsedUa, ipHash, fp, {
            durationMs: payload.durationMs,
            maxScrollPct: payload.maxScrollPct,
        });
        const existingVisit = await analyticsVisits.findOne({ visitId: payload.visitId }, { projection: { _id: 0 } });
        if (!existingVisit) {
            const visitDoc = {
                visitId: payload.visitId,
                sessionId: payload.sessionId,
                fingerprintHash,
                ipHash,
                path: payload.path,
                locale: payload.locale,
                platform,
                deviceClass: parsedUa.deviceClass,
                browser: parsedUa.browser,
                browserVersion: parsedUa.browserVersion,
                os: parsedUa.os,
                osVersion: parsedUa.osVersion,
                countryCode,
                referrerHost,
                utmSource,
                screenRes: fp?.screenRes ?? '',
                viewportRes: fp?.viewportRes ?? '',
                colorDepth: fp?.colorDepth ?? null,
                pixelRatio: fp?.pixelRatio ?? 1,
                cpuCores: fp?.cpuCores ?? null,
                deviceMemoryGb: fp?.deviceMemoryGb ?? null,
                touchPoints: fp?.touchPoints ?? null,
                language: fp?.language ?? '',
                languages: fp?.languages ?? '',
                platformHint: fp?.platformHint ?? '',
                colorScheme: fp?.colorScheme ?? '',
                reducedMotion: fp?.reducedMotion ?? false,
                cookiesEnabled: fp?.cookiesEnabled ?? true,
                doNotTrack: fp?.doNotTrack ?? '',
                connectionType: fp?.connectionType ?? '',
                timezone: payload.timezone ?? '',
                webglRenderer: fp?.webglRenderer ?? '',
                canvasHash: fp?.canvasHash ?? '',
                webdriver: fp?.webdriver ?? false,
                outerWidthZero: fp?.outerWidthZero ?? false,
                interactionCount: fp?.interactionCount ?? 0,
                isBot: botEval.isBot,
                botScore: botEval.botScore,
                botCategory: botEval.botCategory,
                botSignals: botEval.botSignals,
                userAgent: ua.slice(0, 320),
                durationMs: payload.durationMs,
                maxScrollPct: payload.maxScrollPct,
                createdAt: nowIso,
                updatedAt: nowIso,
            };
            await analyticsVisits.updateOne({ visitId: payload.visitId }, { $setOnInsert: visitDoc }, { upsert: true });
        }
        else {
            const mergedSignals = Array.from(new Set([...(existingVisit.botSignals || []), ...botEval.botSignals]));
            const bestBotScore = Math.max(existingVisit.botScore || 0, botEval.botScore);
            const isBot = existingVisit.isBot || botEval.isBot || bestBotScore >= 50;
            const botCategory = existingVisit.botCategory === 'verified_crawler' || existingVisit.botCategory === 'ai_crawler'
                ? existingVisit.botCategory
                : botEval.botCategory !== 'human'
                    ? botEval.botCategory
                    : isBot
                        ? 'suspected_bot'
                        : 'human';
            const setFields = {
                updatedAt: nowIso,
                isBot,
                botScore: bestBotScore,
                botCategory,
                botSignals: mergedSignals,
            };
            if (!existingVisit.countryCode && countryCode)
                setFields.countryCode = countryCode;
            if (!existingVisit.utmSource && utmSource)
                setFields.utmSource = utmSource;
            if (!existingVisit.referrerHost && referrerHost)
                setFields.referrerHost = referrerHost;
            if (existingVisit.platform === 'Direct' && platform !== 'Direct')
                setFields.platform = platform;
            if (fp?.fingerprintHash && fp.fingerprintHash !== existingVisit.fingerprintHash) {
                setFields.fingerprintHash = fp.fingerprintHash;
            }
            if (!existingVisit.screenRes && fp?.screenRes)
                setFields.screenRes = fp.screenRes;
            if (fp?.viewportRes)
                setFields.viewportRes = fp.viewportRes;
            if (!existingVisit.webglRenderer && fp?.webglRenderer) {
                setFields.webglRenderer = fp.webglRenderer;
            }
            if (!existingVisit.canvasHash && fp?.canvasHash)
                setFields.canvasHash = fp.canvasHash;
            await analyticsVisits.updateOne({ visitId: payload.visitId }, {
                $set: setFields,
                $max: {
                    durationMs: payload.durationMs,
                    maxScrollPct: payload.maxScrollPct,
                    interactionCount: fp?.interactionCount ?? 0,
                },
            });
        }
        // Propagate client-side fingerprint & bot detection back to the matching recent pageview event
        if (fp?.fingerprintHash || botEval.isBot) {
            const fiveMinAgo = new Date(Date.now() - 5 * 60_000).toISOString();
            const recentEvent = await analyticsEvents.findOne({
                eventType: 'pageview',
                path: payload.path,
                ipHash,
                createdAt: { $gte: fiveMinAgo },
            }, { sort: { createdAt: -1 } });
            if (recentEvent) {
                const mergedBotScore = Math.max(recentEvent.botScore || 0, botEval.botScore);
                const mergedIsBot = recentEvent.isBot || botEval.isBot || mergedBotScore >= 50;
                const mergedCategory = recentEvent.botCategory === 'verified_crawler' || recentEvent.botCategory === 'ai_crawler'
                    ? recentEvent.botCategory
                    : botEval.botCategory !== 'human'
                        ? botEval.botCategory
                        : mergedIsBot
                            ? 'suspected_bot'
                            : 'human';
                const mergedSignals = Array.from(new Set([...(recentEvent.botSignals || []), ...botEval.botSignals]));
                await analyticsEvents.updateOne({ _id: recentEvent._id }, {
                    $set: {
                        fingerprintHash,
                        isBot: mergedIsBot,
                        botScore: mergedBotScore,
                        botCategory: mergedCategory,
                        botSignals: mergedSignals,
                        ...(countryCode && !recentEvent.countryCode ? { countryCode } : {}),
                    },
                });
            }
        }
        if (payload.sections && payload.sections.length > 0) {
            await Promise.all(payload.sections.map((sec) => analyticsSectionReads.updateOne({ visitId: payload.visitId, sectionKey: sec.key }, {
                $setOnInsert: {
                    visitId: payload.visitId,
                    path: payload.path,
                    sectionKey: sec.key,
                    locale: payload.locale,
                    createdAt: nowIso,
                },
                $set: {
                    sectionLabel: sec.label,
                    updatedAt: nowIso,
                },
                $max: {
                    dwellMs: sec.dwellMs,
                },
            }, { upsert: true })));
        }
        if (payload.clicks && payload.clicks.length > 0) {
            const clickDocs = payload.clicks.map((clk) => ({
                visitId: payload.visitId,
                path: payload.path,
                locale: payload.locale,
                targetHref: clk.href,
                label: clk.label,
                createdAt: nowIso,
            }));
            await analyticsClicks.insertMany(clickDocs);
        }
        return true;
    }
    catch (err) {
        console.error('[analytics] Failed to record engagement beacon:', err);
        return false;
    }
}
function pct(part, total) {
    return total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0;
}
function deltaPct(current, previous) {
    if (previous <= 0)
        return current > 0 ? 100 : null;
    return Number((((current - previous) / previous) * 100).toFixed(1));
}
const WEEKDAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
async function getAnalyticsSummary(daysInput = 30) {
    const days = Math.min(365, Math.max(1, Math.floor(daysInput)));
    const nowMs = Date.now();
    const sinceIso = new Date(nowMs - days * 86_400_000).toISOString();
    const prevSinceIso = new Date(nowMs - days * 2 * 86_400_000).toISOString();
    const { analyticsEvents, analyticsVisits, analyticsSectionReads, analyticsClicks, contactLeads, } = (0, database_1.getCollections)();
    const [eventTotalsAgg, visitTotalsAgg, bouncedAgg, routeEngAgg, topPagesAgg, dailyAgg, sectionAgg, visitCountryAgg, eventCountryAgg, deviceAgg, platformAgg, browserAgg, osAgg, botCategoryAgg, botAgentAgg, refAgg, clickAgg, recentVisitDocs, recentEventDocs, prevEventTotalsAgg, prevVisitTotalsAgg, engagedVisitsAgg, dailyVisitScrollAgg, clickStatsAgg, spamBlockedCount,] = await Promise.all([
        // 1. Pageviews, Conversions, Locale, Bot Split, Event-level Unique Fingerprints
        analyticsEvents
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: null,
                    pageviews: { $sum: { $cond: [{ $eq: ['$eventType', 'pageview'] }, 1, 0] } },
                    conversions: { $sum: { $cond: [{ $eq: ['$eventType', 'conversion'] }, 1, 0] } },
                    enViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $eq: ['$locale', 'en'] }] },
                                1,
                                0,
                            ],
                        },
                    },
                    arViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $eq: ['$locale', 'ar'] }] },
                                1,
                                0,
                            ],
                        },
                    },
                    humanViews: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$eventType', 'pageview'] },
                                        { $ne: ['$isBot', true] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    suspectedBots: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$eventType', 'pageview'] },
                                        { $eq: ['$botCategory', 'suspected_bot'] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    verifiedCrawlers: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$eventType', 'pageview'] },
                                        { $eq: ['$botCategory', 'verified_crawler'] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    aiCrawlers: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$eventType', 'pageview'] },
                                        { $eq: ['$botCategory', 'ai_crawler'] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    eventFingerprints: {
                        $addToSet: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$eventType', 'pageview'] },
                                        { $ne: ['$fingerprintHash', ''] },
                                    ],
                                },
                                '$fingerprintHash',
                                '$$REMOVE',
                            ],
                        },
                    },
                },
            },
        ])
            .toArray(),
        // 2. Visit-level Engagement Totals
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: null,
                    trackedVisits: { $sum: 1 },
                    sessions: { $addToSet: '$sessionId' },
                    fingerprints: {
                        $addToSet: {
                            $cond: [{ $ne: ['$fingerprintHash', ''] }, '$fingerprintHash', '$$REMOVE'],
                        },
                    },
                    avgDurationMs: {
                        $avg: { $cond: [{ $gt: ['$durationMs', 0] }, '$durationMs', null] },
                    },
                    avgScrollPct: { $avg: '$maxScrollPct' },
                },
            },
        ])
            .toArray(),
        // 3. Bounced Sessions
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: '$sessionId',
                    visitCount: { $sum: 1 },
                    maxDur: { $max: '$durationMs' },
                },
            },
            { $match: { visitCount: 1, maxDur: { $lt: 10_000 } } },
            { $count: 'bouncedSessions' },
        ])
            .toArray(),
        // 4. Route-level Engagement Averages
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: '$path',
                    avgDurationMs: {
                        $avg: { $cond: [{ $gt: ['$durationMs', 0] }, '$durationMs', null] },
                    },
                    avgScrollPct: { $avg: '$maxScrollPct' },
                },
            },
        ])
            .toArray(),
        // 5. Top Pages
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: '$path',
                    views: { $sum: 1 },
                    enViews: { $sum: { $cond: [{ $eq: ['$locale', 'en'] }, 1, 0] } },
                    arViews: { $sum: { $cond: [{ $eq: ['$locale', 'ar'] }, 1, 0] } },
                },
            },
            { $sort: { views: -1, _id: 1 } },
            { $limit: 10 },
        ])
            .toArray(),
        // 6. Daily Time Series
        analyticsEvents
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: { $substrBytes: ['$createdAt', 0, 10] },
                    pageviews: { $sum: { $cond: [{ $eq: ['$eventType', 'pageview'] }, 1, 0] } },
                    conversions: { $sum: { $cond: [{ $eq: ['$eventType', 'conversion'] }, 1, 0] } },
                    enViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $eq: ['$locale', 'en'] }] },
                                1,
                                0,
                            ],
                        },
                    },
                    arViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $eq: ['$locale', 'ar'] }] },
                                1,
                                0,
                            ],
                        },
                    },
                    botViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $eq: ['$isBot', true] }] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
            { $sort: { _id: 1 } },
        ])
            .toArray(),
        // 7. Most Read Sections
        analyticsSectionReads
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: { path: '$path', sectionKey: '$sectionKey' },
                    sectionLabel: { $max: '$sectionLabel' },
                    reads: { $sum: 1 },
                    avgDwellMs: { $avg: '$dwellMs' },
                },
            },
            { $sort: { reads: -1, avgDwellMs: -1 } },
            { $limit: 10 },
        ])
            .toArray(),
        // 8a. Visit-level Countries
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso }, countryCode: { $ne: '' } } },
            { $group: { _id: '$countryCode', visits: { $sum: 1 } } },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 8b. Event-level Countries fallback
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso }, countryCode: { $ne: '' } } },
            { $group: { _id: '$countryCode', visits: { $sum: 1 } } },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 9. Device Breakdown
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            { $group: { _id: '$deviceClass', visits: { $sum: 1 } } },
            { $sort: { visits: -1 } },
        ])
            .toArray(),
        // 10. Top Platforms
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: {
                        $cond: [{ $and: [{ $ne: ['$platform', ''] }, { $ne: ['$platform', null] }] }, '$platform', 'Direct'],
                    },
                    visits: { $sum: 1 },
                },
            },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 10 },
        ])
            .toArray(),
        // 11. Top Browsers
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: {
                        $cond: [{ $and: [{ $ne: ['$browser', ''] }, { $ne: ['$browser', null] }] }, '$browser', 'Unknown'],
                    },
                    visits: { $sum: 1 },
                },
            },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 12. Top Operating Systems
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: {
                        $cond: [{ $and: [{ $ne: ['$os', ''] }, { $ne: ['$os', null] }] }, '$os', 'Unknown'],
                    },
                    visits: { $sum: 1 },
                },
            },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 13. Bot Breakdown by Category
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: { $ifNull: ['$botCategory', 'human'] },
                    visits: { $sum: 1 },
                },
            },
            { $sort: { visits: -1 } },
        ])
            .toArray(),
        // 14. Top Bot Agents
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', isBot: true, createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: {
                        agent: { $ifNull: ['$browser', 'Unknown Bot'] },
                        category: { $ifNull: ['$botCategory', 'suspected_bot'] },
                    },
                    visits: { $sum: 1 },
                    avgScore: { $avg: '$botScore' },
                },
            },
            { $sort: { visits: -1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 15. Top Referrers / UTM
        analyticsEvents
            .aggregate([
            { $match: { eventType: 'pageview', createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: {
                        $switch: {
                            branches: [
                                {
                                    case: { $and: [{ $ne: ['$utmSource', ''] }, { $ne: ['$utmSource', null] }] },
                                    then: { $concat: ['utm:', '$utmSource'] },
                                },
                                {
                                    case: { $and: [{ $ne: ['$referrerHost', ''] }, { $ne: ['$referrerHost', null] }] },
                                    then: '$referrerHost',
                                },
                            ],
                            default: 'Direct',
                        },
                    },
                    visits: { $sum: 1 },
                },
            },
            { $sort: { visits: -1, _id: 1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 16. Top CTA Clicks
        analyticsClicks
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: { path: '$path', targetHref: '$targetHref', label: '$label' },
                    clicks: { $sum: 1 },
                },
            },
            { $sort: { clicks: -1 } },
            { $limit: 8 },
        ])
            .toArray(),
        // 17a. Recent Client Fingerprints (Visits)
        analyticsVisits
            .find({ createdAt: { $gte: sinceIso } }, { projection: { _id: 0 } })
            .sort({ updatedAt: -1 })
            .limit(20)
            .toArray(),
        // 17b. Recent Server-Only Events (e.g. crawlers/CLI bots without JS beacons)
        analyticsEvents
            .find({ eventType: 'pageview', createdAt: { $gte: sinceIso } }, { projection: { _id: 0 } })
            .sort({ createdAt: -1 })
            .limit(25)
            .toArray(),
        // 18. Previous Period Event Totals (for real period-over-period deltas)
        analyticsEvents
            .aggregate([
            { $match: { createdAt: { $gte: prevSinceIso, $lt: sinceIso } } },
            {
                $group: {
                    _id: null,
                    pageviews: { $sum: { $cond: [{ $eq: ['$eventType', 'pageview'] }, 1, 0] } },
                    conversions: { $sum: { $cond: [{ $eq: ['$eventType', 'conversion'] }, 1, 0] } },
                    humanViews: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$eventType', 'pageview'] }, { $ne: ['$isBot', true] }] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
        ])
            .toArray(),
        // 19. Previous Period Visit Totals
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: prevSinceIso, $lt: sinceIso } } },
            {
                $group: {
                    _id: null,
                    sessions: { $addToSet: '$sessionId' },
                    avgScrollPct: { $avg: '$maxScrollPct' },
                },
            },
        ])
            .toArray(),
        // 20. Engaged Human Visits (duration >= 10s OR scroll >= 35%) for Visitor Funnel
        analyticsVisits
            .aggregate([
            {
                $match: {
                    createdAt: { $gte: sinceIso },
                    isBot: { $ne: true },
                    $or: [{ durationMs: { $gte: 10_000 } }, { maxScrollPct: { $gte: 35 } }],
                },
            },
            { $count: 'engagedVisits' },
        ])
            .toArray(),
        // 21. Daily Avg Scroll Depth (for Stepped Trend card)
        analyticsVisits
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: { $substrBytes: ['$createdAt', 0, 10] },
                    avgScrollPct: { $avg: '$maxScrollPct' },
                    sessions: { $addToSet: '$sessionId' },
                },
            },
        ])
            .toArray(),
        // 22. Total CTA Click Interactions (distinct visiting sessions + raw clicks) for Visitor Funnel
        analyticsClicks
            .aggregate([
            { $match: { createdAt: { $gte: sinceIso } } },
            {
                $group: {
                    _id: null,
                    totalClicks: { $sum: 1 },
                    distinctVisits: { $addToSet: '$visitId' },
                },
            },
        ])
            .toArray(),
        // 23. Quarantined Spam Leads in Window (for Live Insights)
        contactLeads.countDocuments({
            createdAt: { $gte: sinceIso },
            $or: [{ status: 'Spam' }, { isSpam: true }],
        }),
    ]);
    const evTotals = eventTotalsAgg[0];
    const pageviews = evTotals?.pageviews ?? 0;
    const conversions = evTotals?.conversions ?? 0;
    const enViews = evTotals?.enViews ?? 0;
    const arViews = evTotals?.arViews ?? 0;
    const humanViews = evTotals?.humanViews ?? 0;
    const suspectedBots = evTotals?.suspectedBots ?? 0;
    const verifiedCrawlers = evTotals?.verifiedCrawlers ?? 0;
    const aiCrawlers = evTotals?.aiCrawlers ?? 0;
    const totalBots = suspectedBots + verifiedCrawlers + aiCrawlers;
    const visitTotals = visitTotalsAgg[0];
    const trackedVisits = visitTotals?.trackedVisits ?? 0;
    const uniqueSessions = visitTotals?.sessions?.length ?? 0;
    const uniqueFingerprintSet = new Set([
        ...(visitTotals?.fingerprints ?? []),
        ...(evTotals?.eventFingerprints ?? []),
    ]);
    const uniqueFingerprints = uniqueFingerprintSet.size;
    const avgVisitSec = Math.round((visitTotals?.avgDurationMs ?? 0) / 1000);
    const avgScrollPct = Math.round(visitTotals?.avgScrollPct ?? 0);
    const pagesPerSession = uniqueSessions > 0 ? Number((trackedVisits / uniqueSessions).toFixed(1)) : 0;
    const bouncedSessions = bouncedAgg[0]?.bouncedSessions ?? 0;
    const bounceRatePct = pct(bouncedSessions, uniqueSessions);
    const conversionRate = pageviews > 0 ? Number(((conversions / pageviews) * 100).toFixed(2)) : 0;
    const enPct = pct(enViews, pageviews);
    const arPct = pct(arViews, pageviews);
    const botRatePct = pct(totalBots, pageviews);
    const engagementByPath = new Map();
    for (const r of routeEngAgg) {
        engagementByPath.set(r._id || '/', {
            avgSec: Math.round((r.avgDurationMs ?? 0) / 1000),
            avgScroll: Math.round(r.avgScrollPct ?? 0),
        });
    }
    const topPages = topPagesAgg.map((row) => {
        const eng = engagementByPath.get(row._id || '/');
        return {
            path: row._id || '/',
            views: row.views,
            enViews: row.enViews,
            arViews: row.arViews,
            avgDurationSec: eng?.avgSec ?? 0,
            avgScrollPct: eng?.avgScroll ?? 0,
        };
    });
    const scrollByDate = new Map();
    for (const row of dailyVisitScrollAgg) {
        scrollByDate.set(row._id, {
            avgScrollPct: Math.round(row.avgScrollPct ?? 0),
            sessionCount: row.sessions?.length ?? 0,
        });
    }
    const dailySeries = dailyAgg.map((row) => {
        const humanForDay = Math.max(0, row.pageviews - row.botViews);
        return {
            date: row._id,
            pageviews: row.pageviews,
            conversions: row.conversions,
            enViews: row.enViews,
            arViews: row.arViews,
            botViews: row.botViews,
            humanViews: humanForDay,
            avgScrollPct: scrollByDate.get(row._id)?.avgScrollPct ?? 0,
        };
    });
    const topSections = sectionAgg.map((row) => ({
        sectionKey: row._id.sectionKey,
        sectionLabel: row.sectionLabel,
        path: row._id.path || '/',
        reads: row.reads,
        avgDwellSec: Math.max(1, Math.round((row.avgDwellMs ?? 0) / 1000)),
    }));
    const countrySource = visitCountryAgg.length > 0 ? visitCountryAgg : eventCountryAgg;
    const totalCountryVisits = countrySource.reduce((acc, r) => acc + r.visits, 0);
    const topCountries = countrySource.map((row) => {
        const code = (row._id || '').toUpperCase();
        return {
            countryCode: code,
            countryName: getCountryName(code),
            visits: row.visits,
            sharePct: pct(row.visits, totalCountryVisits),
        };
    });
    const totalDeviceVisits = deviceAgg.reduce((acc, r) => acc + r.visits, 0);
    const deviceBreakdown = deviceAgg.map((row) => {
        const device = row._id === 'mobile' || row._id === 'tablet' || row._id === 'bot' ? row._id : 'desktop';
        return {
            device,
            visits: row.visits,
            sharePct: pct(row.visits, totalDeviceVisits),
        };
    });
    const totalPlatformVisits = platformAgg.reduce((acc, r) => acc + r.visits, 0);
    const topPlatforms = platformAgg.map((row) => ({
        platform: row._id || 'Direct',
        visits: row.visits,
        sharePct: pct(row.visits, totalPlatformVisits),
    }));
    const totalBrowserVisits = browserAgg.reduce((acc, r) => acc + r.visits, 0);
    const topBrowsers = browserAgg.map((row) => ({
        browser: row._id || 'Unknown',
        visits: row.visits,
        sharePct: pct(row.visits, totalBrowserVisits),
    }));
    const totalOsVisits = osAgg.reduce((acc, r) => acc + r.visits, 0);
    const topOperatingSystems = osAgg.map((row) => ({
        os: row._id || 'Unknown',
        visits: row.visits,
        sharePct: pct(row.visits, totalOsVisits),
    }));
    const totalBotCatVisits = botCategoryAgg.reduce((acc, r) => acc + r.visits, 0);
    const botBreakdown = botCategoryAgg.map((row) => {
        const cat = row._id === 'verified_crawler' ||
            row._id === 'ai_crawler' ||
            row._id === 'suspected_bot'
            ? row._id
            : 'human';
        return {
            category: cat,
            label: BOT_CATEGORY_LABELS[cat],
            visits: row.visits,
            sharePct: pct(row.visits, totalBotCatVisits),
        };
    });
    const topBotAgents = botAgentAgg.map((row) => {
        const cat = row._id.category === 'verified_crawler' ||
            row._id.category === 'ai_crawler' ||
            row._id.category === 'suspected_bot'
            ? row._id.category
            : 'suspected_bot';
        return {
            agent: row._id.agent || 'Unknown Bot',
            category: cat,
            visits: row.visits,
            avgScore: Math.round(row.avgScore ?? 0),
        };
    });
    const totalRefVisits = refAgg.reduce((acc, r) => acc + r.visits, 0);
    const topReferrers = refAgg.map((row) => ({
        source: row._id || 'Direct',
        visits: row.visits,
        sharePct: pct(row.visits, totalRefVisits),
    }));
    const topClicks = clickAgg.map((row) => ({
        label: row._id.label,
        targetHref: row._id.targetHref,
        path: row._id.path || '/',
        clicks: row.clicks,
    }));
    // Build Recent Visitor Fingerprints ledger: rich client visits + non-JS / bot server events
    const recentFingerprints = recentVisitDocs.map((v) => ({
        visitId: v.visitId,
        fingerprintHash: v.fingerprintHash || '—',
        path: v.path || '/',
        locale: v.locale,
        platform: v.platform || 'Direct',
        countryCode: v.countryCode || '',
        countryName: v.countryCode ? getCountryName(v.countryCode) : 'Unknown',
        deviceClass: v.deviceClass || 'desktop',
        browser: v.browser || 'Unknown',
        browserVersion: v.browserVersion || '',
        os: v.os || 'Unknown',
        osVersion: v.osVersion || '',
        screenRes: v.screenRes || '—',
        viewportRes: v.viewportRes || '—',
        pixelRatio: v.pixelRatio || 1,
        cpuCores: v.cpuCores ?? null,
        deviceMemoryGb: v.deviceMemoryGb ?? null,
        touchPoints: v.touchPoints ?? null,
        colorScheme: v.colorScheme || '',
        timezone: v.timezone || '',
        language: v.language || '',
        connectionType: v.connectionType || '',
        webglRenderer: v.webglRenderer || '',
        isBot: Boolean(v.isBot),
        botScore: v.botScore ?? 0,
        botCategory: v.botCategory || 'human',
        botSignals: Array.isArray(v.botSignals) ? v.botSignals : [],
        durationSec: Math.round((v.durationMs || 0) / 1000),
        maxScrollPct: v.maxScrollPct || 0,
        userAgent: v.userAgent || '',
        createdAt: v.updatedAt || v.createdAt,
    }));
    const seenFpPaths = new Set(recentFingerprints.map((r) => `${r.fingerprintHash}|${r.path}`));
    for (const ev of recentEventDocs) {
        if (recentFingerprints.length >= 25)
            break;
        const key = `${ev.fingerprintHash}|${ev.path}`;
        if (seenFpPaths.has(key))
            continue;
        seenFpPaths.add(key);
        recentFingerprints.push({
            visitId: `srv-${ev.fingerprintHash.slice(0, 8)}`,
            fingerprintHash: ev.fingerprintHash || '—',
            path: ev.path || '/',
            locale: ev.locale,
            platform: ev.platform || 'Direct',
            countryCode: ev.countryCode || '',
            countryName: ev.countryCode ? getCountryName(ev.countryCode) : 'Unknown',
            deviceClass: ev.deviceClass || 'desktop',
            browser: ev.browser || 'Unknown',
            browserVersion: ev.browserVersion || '',
            os: ev.os || 'Unknown',
            osVersion: ev.osVersion || '',
            screenRes: '—',
            viewportRes: '—',
            pixelRatio: 1,
            cpuCores: null,
            deviceMemoryGb: null,
            touchPoints: null,
            colorScheme: '',
            timezone: '',
            language: ev.acceptLanguage.split(',')[0] || '',
            connectionType: '',
            webglRenderer: '',
            isBot: Boolean(ev.isBot),
            botScore: ev.botScore ?? 0,
            botCategory: ev.botCategory || 'human',
            botSignals: Array.isArray(ev.botSignals) ? ev.botSignals : [],
            durationSec: 0,
            maxScrollPct: 0,
            userAgent: ev.userAgent || '',
            createdAt: ev.createdAt,
        });
    }
    recentFingerprints.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // Period-over-period comparison
    const prevEv = prevEventTotalsAgg[0];
    const prevVis = prevVisitTotalsAgg[0];
    const prevPageviews = prevEv?.pageviews ?? 0;
    const prevHumanViews = prevEv?.humanViews ?? 0;
    const prevConversions = prevEv?.conversions ?? 0;
    const prevUniqueSessions = prevVis?.sessions?.length ?? 0;
    const prevAvgScrollPct = Math.round(prevVis?.avgScrollPct ?? 0);
    const comparison = {
        days,
        prevPageviews,
        pageviewsDelta: pageviews - prevPageviews,
        pageviewsDeltaPct: deltaPct(pageviews, prevPageviews),
        prevHumanViews,
        humanViewsDelta: humanViews - prevHumanViews,
        humanViewsDeltaPct: deltaPct(humanViews, prevHumanViews),
        prevUniqueSessions,
        uniqueSessionsDelta: uniqueSessions - prevUniqueSessions,
        uniqueSessionsDeltaPct: deltaPct(uniqueSessions, prevUniqueSessions),
        prevConversions,
        conversionsDelta: conversions - prevConversions,
        conversionsDeltaPct: deltaPct(conversions, prevConversions),
        prevAvgScrollPct,
        avgScrollDelta: avgScrollPct - prevAvgScrollPct,
    };
    // 5-Stage Visitor-to-Lead Funnel
    const rawEngaged = engagedVisitsAgg[0]?.engagedVisits ?? 0;
    const rawCtaVisitors = clickStatsAgg[0]?.distinctVisits?.length ?? 0;
    const rawTotalClicks = clickStatsAgg[0]?.totalClicks ?? 0;
    const ctaStageCount = Math.max(rawCtaVisitors, Math.min(rawTotalClicks, Math.max(rawEngaged, humanViews)));
    const engagedStageCount = Math.min(humanViews, Math.max(rawEngaged, ctaStageCount, conversions));
    const funnelRaw = [
        { key: 'total_views', label: 'Total Visits', count: pageviews },
        { key: 'human_views', label: 'Human Visits', count: humanViews },
        { key: 'engaged', label: 'Engaged Readers', count: engagedStageCount },
        { key: 'cta_clicks', label: 'CTA Interactions', count: Math.min(engagedStageCount || humanViews, ctaStageCount) },
        { key: 'qualified_leads', label: 'Qualified Leads', count: conversions },
    ];
    const funnel = funnelRaw.map((stage, idx) => {
        const prevCount = idx === 0 ? stage.count : funnelRaw[idx - 1].count;
        const convPct = idx === 0
            ? stage.count > 0
                ? 100
                : 0
            : prevCount > 0
                ? Number(Math.min(100, (stage.count / prevCount) * 100).toFixed(1))
                : 0;
        const dropPct = idx === 0 ? 0 : prevCount > 0 ? Number(Math.max(0, 100 - convPct).toFixed(1)) : 0;
        return {
            key: stage.key,
            label: stage.label,
            count: stage.count,
            conversionFromPrevPct: convPct,
            dropOffPct: dropPct,
            shareOfTotalPct: pct(stage.count, pageviews),
        };
    });
    // Weekday distribution (Mon..Sun) for Dot-Matrix Sparklines
    const weekdayMap = new Map();
    for (const d of WEEKDAY_ORDER) {
        weekdayMap.set(d, { views: 0, sessions: 0, conversions: 0 });
    }
    const JS_DAY_TO_LABEL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (const pt of dailySeries) {
        const dt = new Date(`${pt.date}T12:00:00Z`);
        if (Number.isNaN(dt.getTime()))
            continue;
        const label = JS_DAY_TO_LABEL[dt.getUTCDay()] ?? 'Mon';
        const bucket = weekdayMap.get(label);
        if (!bucket)
            continue;
        bucket.views += pt.pageviews;
        bucket.sessions += scrollByDate.get(pt.date)?.sessionCount ?? 0;
        bucket.conversions += pt.conversions;
    }
    const weekdayDistribution = WEEKDAY_ORDER.map((day) => {
        const b = weekdayMap.get(day);
        return { day, views: b.views, sessions: b.sessions, conversions: b.conversions };
    });
    let peakViewsDay = '—';
    let bestViews = 0;
    let peakConversionsDay = '—';
    let bestConversions = 0;
    for (const w of weekdayDistribution) {
        if (w.views > bestViews) {
            bestViews = w.views;
            peakViewsDay = w.day;
        }
        if (w.conversions > bestConversions) {
            bestConversions = w.conversions;
            peakConversionsDay = w.day;
        }
    }
    // Live Computed Insights for the atmospheric Spotlight Card
    const humanSharePct = pct(humanViews, pageviews);
    const topCountry = topCountries[0];
    const topPlatform = topPlatforms[0];
    const topPage = topPages[0];
    const insights = [];
    insights.push({
        badge: 'Traffic quality',
        metric: `${humanSharePct}%`,
        headline: pageviews > 0
            ? `${humanSharePct}% of site traffic passed automated bot checks`
            : 'Traffic quality monitor is live and ready',
        body: pageviews > 0
            ? `${humanViews.toLocaleString('en-US')} human visits out of ${pageviews.toLocaleString('en-US')} total views in the last ${days} days${comparison.humanViewsDeltaPct !== null && comparison.prevHumanViews > 0
                ? ` (${comparison.humanViewsDeltaPct >= 0 ? '+' : ''}${comparison.humanViewsDeltaPct}% vs prior ${days}d).`
                : '.'}`
            : 'Real-time visitor fingerprinting, bot scoring, and period deltas populate automatically as visitors arrive.',
        tone: humanSharePct >= 70 || pageviews === 0 ? 'positive' : 'attention',
    });
    if (spamBlockedCount > 0 || conversions > 0) {
        insights.push({
            badge: 'Lead hygiene',
            metric: spamBlockedCount > 0
                ? `${spamBlockedCount} blocked`
                : `${conversionRate}%`,
            headline: spamBlockedCount > 0
                ? `Quarantined ${spamBlockedCount} spam / ad ${spamBlockedCount === 1 ? 'pitch' : 'pitches'} before Google Sheets`
                : `${conversions} qualified ${conversions === 1 ? 'lead' : 'leads'} captured at ${conversionRate}% conversion`,
            body: spamBlockedCount > 0
                ? `${conversions} clean ${conversions === 1 ? 'inquiry' : 'inquiries'} reached your inbox while automated SEO/marketing ads stayed out of your spreadsheet.`
                : `Average visitor spent ${avgVisitSec}s on page with ${avgScrollPct}% scroll depth across ${uniqueSessions} unique sessions.`,
            tone: 'positive',
        });
    }
    if (topCountry || topPlatform) {
        insights.push({
            badge: 'Audience reach',
            metric: topCountry ? `${topCountry.sharePct}%` : `${topPlatform?.sharePct ?? 0}%`,
            headline: topCountry
                ? `${topCountry.countryName} leads regional visits (${topCountry.visits.toLocaleString('en-US')})`
                : `${topPlatform?.platform ?? 'Direct'} drives top referral traffic`,
            body: `Bilingual split is ${enPct}% English / ${arPct}% Arabic${topPlatform ? `, led by ${topPlatform.platform} (${topPlatform.sharePct}% share)` : ''}${topPage ? ` with ${topPage.path} as the #1 landing route.` : '.'}`,
            tone: 'neutral',
        });
    }
    if (insights.length < 3) {
        insights.push({
            badge: 'Engagement',
            metric: `${avgScrollPct}%`,
            headline: avgScrollPct > 0
                ? `Visitors read through ${avgScrollPct}% of page content on average`
                : 'Deep scroll & section-read telemetry active',
            body: topPage
                ? `Top route ${topPage.path} drew ${topPage.views.toLocaleString('en-US')} views with ${pagesPerSession} pages per session.`
                : 'Track section dwell times, CTA clicks, and regional interest across EN & AR pages.',
            tone: 'neutral',
        });
    }
    return {
        totals: {
            pageviews,
            conversions,
            conversionRate,
            enViews,
            arViews,
            uniqueSessions,
            uniqueFingerprints,
            avgVisitSec,
            avgScrollPct,
            pagesPerSession,
            bounceRatePct,
            humanViews,
            suspectedBots,
            verifiedCrawlers,
            aiCrawlers,
            botRatePct,
        },
        localeSplit: {
            enPct,
            arPct,
        },
        comparison,
        funnel,
        weekdayDistribution,
        peakViewsDay,
        peakConversionsDay,
        insights,
        topPages,
        dailySeries,
        topSections,
        topCountries,
        deviceBreakdown,
        topPlatforms,
        topBrowsers,
        topOperatingSystems,
        botBreakdown,
        topBotAgents,
        recentFingerprints: recentFingerprints.slice(0, 25),
        topReferrers,
        topClicks,
    };
}
function escapeTrafficRegex(input) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function resolveTrafficDateRange(range, from, to) {
    const out = {};
    const fromClean = (from || '').trim();
    const toClean = (to || '').trim();
    if (fromClean && /^\d{4}-\d{2}-\d{2}$/.test(fromClean)) {
        out.$gte = `${fromClean}T00:00:00.000Z`;
    }
    if (toClean && /^\d{4}-\d{2}-\d{2}$/.test(toClean)) {
        out.$lte = `${toClean}T23:59:59.999Z`;
    }
    if (out.$gte || out.$lte)
        return out;
    const r = (range || '30d').trim().toLowerCase();
    const now = Date.now();
    if (r === 'all')
        return null;
    if (r === 'today') {
        const d = new Date();
        d.setUTCHours(0, 0, 0, 0);
        return { $gte: d.toISOString() };
    }
    if (r === '24h')
        return { $gte: new Date(now - 86_400_000).toISOString() };
    if (r === '7d')
        return { $gte: new Date(now - 7 * 86_400_000).toISOString() };
    if (r === '90d')
        return { $gte: new Date(now - 90 * 86_400_000).toISOString() };
    return { $gte: new Date(now - 30 * 86_400_000).toISOString() };
}
function mapVisitToTrafficRecord(v) {
    const code = (v.countryCode || '').trim().toUpperCase();
    return {
        visitId: v.visitId,
        sessionId: v.sessionId || '',
        fingerprintHash: v.fingerprintHash || '—',
        ipHash: v.ipHash || '',
        path: v.path || '/',
        locale: v.locale === 'ar' ? 'ar' : 'en',
        platform: v.platform || 'Direct',
        referrerHost: v.referrerHost || '',
        utmSource: v.utmSource || '',
        deviceClass: v.deviceClass || 'desktop',
        browser: v.browser || 'Unknown',
        browserVersion: v.browserVersion || '',
        os: v.os || 'Unknown',
        osVersion: v.osVersion || '',
        countryCode: code,
        countryName: code ? getCountryName(code) : 'Unknown',
        timezone: v.timezone || '',
        screenRes: v.screenRes || '',
        viewportRes: v.viewportRes || '',
        pixelRatio: v.pixelRatio || 1,
        cpuCores: v.cpuCores ?? null,
        deviceMemoryGb: v.deviceMemoryGb ?? null,
        touchPoints: v.touchPoints ?? null,
        languages: v.languages || v.language || '',
        webglRenderer: v.webglRenderer || '',
        canvasHash: v.canvasHash || '',
        webdriver: Boolean(v.webdriver),
        interactionCount: Number.isFinite(v.interactionCount) ? v.interactionCount : 0,
        jsVerified: true,
        isBot: Boolean(v.isBot),
        botScore: v.botScore ?? 0,
        botCategory: v.botCategory || 'human',
        botSignals: Array.isArray(v.botSignals) ? v.botSignals : [],
        userAgent: v.userAgent || '',
        durationSec: Math.round((v.durationMs || 0) / 1000),
        maxScrollPct: v.maxScrollPct || 0,
        createdAt: v.createdAt,
        lastSeenAt: v.updatedAt || v.createdAt,
    };
}
function mapEventToTrafficRecord(ev, idx) {
    const code = (ev.countryCode || '').trim().toUpperCase();
    const fp = ev.fingerprintHash || '—';
    return {
        visitId: `srv-${fp.slice(0, 8)}-${idx}`,
        sessionId: '',
        fingerprintHash: fp,
        ipHash: ev.ipHash || '',
        path: ev.path || '/',
        locale: ev.locale === 'ar' ? 'ar' : 'en',
        platform: ev.platform || 'Direct',
        referrerHost: ev.referrerHost || '',
        utmSource: ev.utmSource || '',
        deviceClass: ev.deviceClass || 'desktop',
        browser: ev.browser || 'Unknown',
        browserVersion: ev.browserVersion || '',
        os: ev.os || 'Unknown',
        osVersion: ev.osVersion || '',
        countryCode: code,
        countryName: code ? getCountryName(code) : 'Unknown',
        timezone: '',
        screenRes: '',
        viewportRes: '',
        pixelRatio: 1,
        cpuCores: null,
        deviceMemoryGb: null,
        touchPoints: null,
        languages: ev.acceptLanguage || '',
        webglRenderer: '',
        canvasHash: '',
        webdriver: false,
        interactionCount: 0,
        jsVerified: false,
        isBot: Boolean(ev.isBot),
        botScore: ev.botScore ?? 0,
        botCategory: ev.botCategory || 'human',
        botSignals: Array.isArray(ev.botSignals) ? ev.botSignals : [],
        userAgent: ev.userAgent || '',
        durationSec: 0,
        maxScrollPct: 0,
        createdAt: ev.createdAt,
        lastSeenAt: ev.createdAt,
    };
}
async function queryTrafficInspector(query = {}) {
    const { analyticsVisits, analyticsEvents } = (0, database_1.getCollections)();
    const limit = Math.min(100, Math.max(10, Number(query.limit) || 25));
    const page = Math.max(1, Number(query.page) || 1);
    const dateFilter = resolveTrafficDateRange(query.range, query.from, query.to);
    const visitBaseFilter = {};
    const eventBaseFilter = { eventType: 'pageview' };
    if (dateFilter) {
        visitBaseFilter.createdAt = dateFilter;
        eventBaseFilter.createdAt = dateFilter;
    }
    const visitFilter = { ...visitBaseFilter };
    const eventFilter = { ...eventBaseFilter };
    if (query.country && query.country.trim()) {
        const c = query.country.trim().toUpperCase();
        if (c === 'UNKNOWN') {
            visitFilter.countryCode = '';
            eventFilter.countryCode = '';
        }
        else if (/^[A-Z]{2}$/.test(c)) {
            visitFilter.countryCode = c;
            eventFilter.countryCode = c;
        }
    }
    if (query.botCategory) {
        visitFilter.botCategory = query.botCategory;
        eventFilter.botCategory = query.botCategory;
    }
    if (query.device) {
        visitFilter.deviceClass = query.device;
        eventFilter.deviceClass = query.device;
    }
    if (query.platform && query.platform.trim()) {
        visitFilter.platform = query.platform.trim();
        eventFilter.platform = query.platform.trim();
    }
    if (query.locale === 'en' || query.locale === 'ar') {
        visitFilter.locale = query.locale;
        eventFilter.locale = query.locale;
    }
    if (query.browser && query.browser.trim()) {
        visitFilter.browser = query.browser.trim();
        eventFilter.browser = query.browser.trim();
    }
    if (query.os && query.os.trim()) {
        visitFilter.os = query.os.trim();
        eventFilter.os = query.os.trim();
    }
    if (query.q && query.q.trim()) {
        const rx = new RegExp(escapeTrafficRegex(query.q.trim()), 'i');
        visitFilter.$or = [
            { fingerprintHash: rx },
            { path: rx },
            { referrerHost: rx },
            { platform: rx },
            { browser: rx },
            { os: rx },
            { timezone: rx },
            { webglRenderer: rx },
            { userAgent: rx },
            { utmSource: rx },
        ];
        eventFilter.$or = [
            { fingerprintHash: rx },
            { path: rx },
            { referrerHost: rx },
            { platform: rx },
            { browser: rx },
            { os: rx },
            { userAgent: rx },
            { utmSource: rx },
        ];
    }
    const fetchVisits = query.js !== 'no_js';
    const fetchEvents = query.js !== 'verified' && query.js !== 'engaged';
    const [visitDocs, eventDocs, countryFacetV, countryFacetE, platformFacet, browserFacet, osFacet] = await Promise.all([
        fetchVisits
            ? analyticsVisits
                .find(visitFilter, { projection: { _id: 0 } })
                .sort({ createdAt: -1 })
                .limit(800)
                .toArray()
            : Promise.resolve([]),
        fetchEvents
            ? analyticsEvents
                .find(eventFilter, { projection: { _id: 0 } })
                .sort({ createdAt: -1 })
                .limit(800)
                .toArray()
            : Promise.resolve([]),
        analyticsVisits
            .aggregate([
            { $match: visitBaseFilter },
            { $group: { _id: { $ifNull: ['$countryCode', ''] }, count: { $sum: 1 } } },
        ])
            .toArray(),
        analyticsEvents
            .aggregate([
            { $match: eventBaseFilter },
            { $group: { _id: { $ifNull: ['$countryCode', ''] }, count: { $sum: 1 } } },
        ])
            .toArray(),
        analyticsEvents.distinct('platform', eventBaseFilter),
        analyticsEvents.distinct('browser', eventBaseFilter),
        analyticsEvents.distinct('os', eventBaseFilter),
    ]);
    const records = visitDocs.map(mapVisitToTrafficRecord);
    // Deduplicate server pageview events already upgraded into JS-verified visits
    const visitKeyTimestamps = new Map();
    for (const r of records) {
        const k = `${r.fingerprintHash}|${r.path}`;
        const ts = Date.parse(r.createdAt) || 0;
        const arr = visitKeyTimestamps.get(k);
        if (arr)
            arr.push(ts);
        else
            visitKeyTimestamps.set(k, [ts]);
    }
    let srvIdx = 0;
    for (const ev of eventDocs) {
        const k = `${ev.fingerprintHash || '—'}|${ev.path || '/'}`;
        const evTs = Date.parse(ev.createdAt) || 0;
        const existingTs = visitKeyTimestamps.get(k);
        if (existingTs && existingTs.some((t) => Math.abs(t - evTs) <= 180_000)) {
            continue;
        }
        records.push(mapEventToTrafficRecord(ev, srvIdx++));
    }
    let filtered = records;
    if (query.js === 'verified') {
        filtered = filtered.filter((r) => r.jsVerified);
    }
    else if (query.js === 'no_js') {
        filtered = filtered.filter((r) => !r.jsVerified);
    }
    else if (query.js === 'engaged') {
        filtered = filtered.filter((r) => r.jsVerified && (r.durationSec >= 10 || r.maxScrollPct >= 25));
    }
    const sortMode = query.sort || 'newest';
    filtered.sort((a, b) => {
        if (sortMode === 'risk_desc') {
            if (b.botScore !== a.botScore)
                return b.botScore - a.botScore;
        }
        else if (sortMode === 'duration_desc') {
            if (b.durationSec !== a.durationSec)
                return b.durationSec - a.durationSec;
        }
        else if (sortMode === 'scroll_desc') {
            if (b.maxScrollPct !== a.maxScrollPct)
                return b.maxScrollPct - a.maxScrollPct;
        }
        return b.lastSeenAt.localeCompare(a.lastSeenAt);
    });
    // Compute live filtered stats
    const total = filtered.length;
    const uniqueFpSet = new Set();
    let humanVisits = 0;
    let botVisits = 0;
    let jsVerifiedCount = 0;
    let durSum = 0;
    let durCount = 0;
    let scrollSum = 0;
    let scrollCount = 0;
    for (const r of filtered) {
        if (r.fingerprintHash && r.fingerprintHash !== '—')
            uniqueFpSet.add(r.fingerprintHash);
        if (r.botCategory === 'human' && !r.isBot)
            humanVisits += 1;
        else
            botVisits += 1;
        if (r.jsVerified) {
            jsVerifiedCount += 1;
            durSum += r.durationSec;
            durCount += 1;
            scrollSum += r.maxScrollPct;
            scrollCount += 1;
        }
    }
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const pagedVisits = filtered.slice((safePage - 1) * limit, safePage * limit);
    // Merge country facets
    const countryMap = new Map();
    for (const row of [...countryFacetV, ...countryFacetE]) {
        const code = (row._id || '').trim().toUpperCase();
        if (!code || !/^[A-Z]{2}$/.test(code))
            continue;
        countryMap.set(code, Math.max(countryMap.get(code) ?? 0, row.count));
    }
    const countries = Array.from(countryMap.entries())
        .map(([code, count]) => ({ code, name: getCountryName(code), count }))
        .sort((a, b) => b.count - a.count);
    const cleanFacet = (arr) => Array.from(new Set(arr
        .filter((x) => typeof x === 'string' && x.trim().length > 0)
        .map((x) => x.trim()))).sort((a, b) => a.localeCompare(b));
    return {
        visits: pagedVisits,
        total,
        page: safePage,
        limit,
        totalPages,
        stats: {
            totalVisits: total,
            uniqueFingerprints: uniqueFpSet.size,
            humanVisits,
            humanPct: total > 0 ? Math.round((humanVisits / total) * 100) : 0,
            botVisits,
            jsVerifiedPct: total > 0 ? Math.round((jsVerifiedCount / total) * 100) : 0,
            avgDurationSec: durCount > 0 ? Math.round(durSum / durCount) : 0,
            avgScrollPct: scrollCount > 0 ? Math.round(scrollSum / scrollCount) : 0,
        },
        facets: {
            countries,
            platforms: cleanFacet(platformFacet),
            browsers: cleanFacet(browserFacet),
            operatingSystems: cleanFacet(osFacet),
        },
    };
}
function escapeCsvCellSafe(raw) {
    if (raw === null || raw === undefined)
        return '""';
    let str = typeof raw === 'number' ? String(raw) : String(raw);
    if (/^[\t\r ]*[=+\-@]|^[\t\r]/.test(str)) {
        str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
}
async function exportTrafficInspectorCsv(query = {}) {
    const result = await queryTrafficInspector({ ...query, page: 1, limit: 1000 });
    const headers = [
        'Timestamp',
        'Fingerprint',
        'Locale',
        'Route',
        'Platform',
        'Referrer',
        'Country Code',
        'Country Name',
        'Timezone',
        'Device',
        'Browser',
        'OS',
        'JS Verified',
        'Screen',
        'Dwell (sec)',
        'Scroll (%)',
        'Verdict',
        'Bot Score',
        'Bot Signals',
        'User Agent',
    ];
    const rows = [headers.map((h) => escapeCsvCellSafe(h)).join(',')];
    for (const v of result.visits) {
        rows.push([
            v.lastSeenAt,
            v.fingerprintHash,
            v.locale.toUpperCase(),
            v.path,
            v.platform,
            v.referrerHost,
            v.countryCode,
            v.countryName,
            v.timezone,
            v.deviceClass,
            `${v.browser}${v.browserVersion ? ` ${v.browserVersion}` : ''}`,
            `${v.os}${v.osVersion ? ` ${v.osVersion}` : ''}`,
            v.jsVerified ? 'Yes' : 'No',
            v.screenRes,
            v.durationSec,
            v.maxScrollPct,
            v.botCategory,
            v.botScore,
            v.botSignals.join('; '),
            v.userAgent,
        ]
            .map((c) => escapeCsvCellSafe(c))
            .join(','));
    }
    return `\uFEFF${rows.join('\r\n')}\r\n`;
}
//# sourceMappingURL=analyticsService.js.map