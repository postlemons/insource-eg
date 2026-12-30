"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_TTL_MS = exports.ADMIN_COOKIE_NAME = exports.ADMIN_LOGIN_PATH = exports.ADMIN_BASE_PATH = void 0;
exports.getExpectedAdminUsername = getExpectedAdminUsername;
exports.verifyAdminCredentials = verifyAdminCredentials;
exports.getSessionSecret = getSessionSecret;
exports.createAdminSession = createAdminSession;
exports.setSessionCookie = setSessionCookie;
exports.clearSessionCookie = clearSessionCookie;
exports.resolveSessionFromRequest = resolveSessionFromRequest;
exports.deleteSessionByTokenHash = deleteSessionByTokenHash;
exports.extractCsrfCandidate = extractCsrfCandidate;
exports.verifyCsrfToken = verifyCsrfToken;
exports.requireAdminCsrf = requireAdminCsrf;
exports.checkLoginRateLimit = checkLoginRateLimit;
exports.recordFailedLogin = recordFailedLogin;
exports.clearFailedLogins = clearFailedLogins;
exports.loginRateLimitMiddleware = loginRateLimitMiddleware;
exports.adminSecurityHeaders = adminSecurityHeaders;
exports.requireAdminHtml = requireAdminHtml;
exports.requireAdminApi = requireAdminApi;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const securityService_1 = require("../services/securityService");
const cookies_1 = require("./cookies");
exports.ADMIN_BASE_PATH = '/analytics/manage';
exports.ADMIN_LOGIN_PATH = `${exports.ADMIN_BASE_PATH}/login`;
exports.ADMIN_COOKIE_NAME = 'insource_admin_session';
exports.SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const DEV_DEFAULT_PASSWORD = 'insource-admin-2026';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 25;
const MAX_TRACKED_LOGIN_IPS = 1000;
const failedAttemptsByIp = new Map();
let cachedPasswordCredential = null;
let warnedDefaultPassword = false;
function sha256Hex(value) {
    return node_crypto_1.default.createHash('sha256').update(value, 'utf8').digest('hex');
}
function timingSafeEqualUtf8(a, b) {
    const hashA = node_crypto_1.default.createHash('sha256').update(a, 'utf8').digest();
    const hashB = node_crypto_1.default.createHash('sha256').update(b, 'utf8').digest();
    return node_crypto_1.default.timingSafeEqual(hashA, hashB);
}
function getExpectedAdminUsername() {
    const val = process.env.ADMIN_USERNAME;
    return val && val.trim().length > 0 ? val.trim() : 'admin';
}
function getPasswordCredential() {
    const envHash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? '';
    const envPass = process.env.ADMIN_PASSWORD ?? '';
    const sourceKey = envHash
        ? `hash:${envHash}`
        : `pass:${envPass.length > 0 ? envPass : DEV_DEFAULT_PASSWORD}`;
    if (cachedPasswordCredential && cachedPasswordCredential.sourceKey === sourceKey) {
        return cachedPasswordCredential;
    }
    if (envHash) {
        let salt = '';
        let hexHash = '';
        if (envHash.startsWith('scrypt$') || envHash.startsWith('scrypt:')) {
            const sep = envHash.startsWith('scrypt$') ? '$' : ':';
            const parts = envHash.split(sep);
            if (parts.length === 3) {
                salt = parts[1] ?? '';
                hexHash = parts[2] ?? '';
            }
        }
        else if (envHash.includes(':')) {
            const parts = envHash.split(':');
            if (parts.length === 2) {
                salt = parts[0] ?? '';
                hexHash = parts[1] ?? '';
            }
        }
        if (salt.length > 0 && /^(?:[0-9a-fA-F]{2}){32,64}$/.test(hexHash)) {
            const hashBuffer = Buffer.from(hexHash, 'hex');
            cachedPasswordCredential = { sourceKey, salt, hashBuffer };
            return cachedPasswordCredential;
        }
        throw new Error('Invalid ADMIN_PASSWORD_HASH format. Expected "scrypt$<salt>$<hex>", "scrypt:<salt>:<hex>", or "<salt>:<hex>" with 64-128 even hex characters.');
    }
    const plainPassword = envPass.length > 0 ? envPass : DEV_DEFAULT_PASSWORD;
    if (plainPassword === DEV_DEFAULT_PASSWORD &&
        process.env.NODE_ENV === 'production' &&
        !warnedDefaultPassword) {
        warnedDefaultPassword = true;
        console.warn('[security] Using default dev ADMIN_PASSWORD in production. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH.');
    }
    const salt = node_crypto_1.default.randomBytes(16).toString('hex');
    const hashBuffer = node_crypto_1.default.scryptSync(plainPassword, salt, 64);
    cachedPasswordCredential = { sourceKey, salt, hashBuffer };
    return cachedPasswordCredential;
}
function verifyAdminCredentials(username, password) {
    if (!username || !password) {
        return false;
    }
    const expectedUsername = getExpectedAdminUsername();
    const userMatch = timingSafeEqualUtf8(username.trim(), expectedUsername);
    const cred = getPasswordCredential();
    const derived = node_crypto_1.default.scryptSync(password, cred.salt, cred.hashBuffer.length);
    const passMatch = derived.length === cred.hashBuffer.length && node_crypto_1.default.timingSafeEqual(derived, cred.hashBuffer);
    return userMatch && passMatch;
}
function getSessionSecret() {
    return (0, database_1.getPersistedSessionSecret)();
}
function signSessionToken(rawToken) {
    return node_crypto_1.default.createHmac('sha256', getSessionSecret()).update(rawToken, 'utf8').digest('hex');
}
async function createAdminSession(username) {
    const { adminSessions } = (0, database_1.getCollections)();
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const expiresAtDate = new Date(now + exports.SESSION_TTL_MS);
    const expiresAt = expiresAtDate.toISOString();
    await adminSessions.deleteMany({ expiresAt: { $lte: nowIso } });
    const rawToken = node_crypto_1.default.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    const csrfToken = node_crypto_1.default.randomBytes(32).toString('hex');
    const doc = {
        tokenHash,
        username,
        csrfToken,
        createdAt: nowIso,
        expiresAt,
        expiresAtDate,
    };
    await adminSessions.insertOne(doc);
    const sig = signSessionToken(rawToken);
    return {
        tokenHash,
        username,
        csrfToken,
        createdAt: nowIso,
        expiresAt,
        cookieValue: `${rawToken}.${sig}`,
    };
}
function isSecureRequest(req) {
    if (req.secure) {
        return true;
    }
    const xfProto = req.get('x-forwarded-proto');
    return typeof xfProto === 'string' && xfProto.split(',')[0]?.trim().toLowerCase() === 'https';
}
function setSessionCookie(req, res, cookieValue) {
    res.cookie(exports.ADMIN_COOKIE_NAME, cookieValue, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: exports.SESSION_TTL_MS,
        secure: isSecureRequest(req),
    });
}
function clearSessionCookie(req, res) {
    res.clearCookie(exports.ADMIN_COOKIE_NAME, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: isSecureRequest(req),
    });
}
function mapSessionDoc(doc) {
    return {
        tokenHash: doc.tokenHash,
        username: doc.username,
        csrfToken: doc.csrfToken,
        createdAt: doc.createdAt,
        expiresAt: doc.expiresAt,
    };
}
async function resolveSessionFromRequest(req) {
    const cookies = req.cookies ?? (0, cookies_1.parseCookies)(req.headers.cookie);
    const rawCookie = cookies[exports.ADMIN_COOKIE_NAME];
    if (!rawCookie) {
        return null;
    }
    const dotIdx = rawCookie.indexOf('.');
    if (dotIdx <= 0) {
        return null;
    }
    const rawToken = rawCookie.slice(0, dotIdx);
    const providedSig = rawCookie.slice(dotIdx + 1);
    if (!rawToken || !providedSig) {
        return null;
    }
    const expectedSig = signSessionToken(rawToken);
    if (!timingSafeEqualUtf8(providedSig, expectedSig)) {
        return null;
    }
    const { adminSessions } = (0, database_1.getCollections)();
    const tokenHash = sha256Hex(rawToken);
    const doc = await adminSessions.findOne({ tokenHash }, { projection: { _id: 0 } });
    if (!doc) {
        return null;
    }
    const session = mapSessionDoc(doc);
    if (!session.tokenHash || session.expiresAt <= new Date().toISOString()) {
        await adminSessions.deleteOne({ tokenHash });
        return null;
    }
    return session;
}
async function deleteSessionByTokenHash(tokenHash) {
    if (typeof tokenHash !== 'string' || !tokenHash) {
        return;
    }
    const { adminSessions } = (0, database_1.getCollections)();
    await adminSessions.deleteOne({ tokenHash });
}
function extractCsrfCandidate(req) {
    const headerToken = req.get('x-csrf-token');
    if (typeof headerToken === 'string' && headerToken.trim().length > 0) {
        return headerToken.trim();
    }
    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        const bodyObj = req.body;
        if (typeof bodyObj._csrf === 'string' && bodyObj._csrf.trim().length > 0) {
            return bodyObj._csrf.trim();
        }
    }
    return undefined;
}
function verifyCsrfToken(session, candidate) {
    if (!candidate || candidate.length === 0) {
        return false;
    }
    return timingSafeEqualUtf8(candidate, session.csrfToken);
}
function requireAdminCsrf(req, res, next) {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
        next();
        return;
    }
    const session = req.adminSession;
    const candidate = extractCsrfCandidate(req);
    if (!session || !verifyCsrfToken(session, candidate)) {
        res.status(403).json({ ok: false, error: 'Invalid CSRF token', code: 'INVALID_CSRF' });
        return;
    }
    next();
}
function getClientIp(req) {
    return req.ip || req.socket.remoteAddress || 'unknown';
}
function pruneStaleFailedAttempts(cutoff) {
    if (failedAttemptsByIp.size <= MAX_TRACKED_LOGIN_IPS) {
        return;
    }
    for (const [key, timestamps] of failedAttemptsByIp.entries()) {
        const recent = timestamps.filter((ts) => ts > cutoff);
        if (recent.length === 0) {
            failedAttemptsByIp.delete(key);
        }
        else if (recent.length !== timestamps.length) {
            failedAttemptsByIp.set(key, recent);
        }
    }
}
function checkLoginRateLimit(ip) {
    const now = Date.now();
    const cutoff = now - LOGIN_WINDOW_MS;
    pruneStaleFailedAttempts(cutoff);
    const existing = failedAttemptsByIp.get(ip) ?? [];
    const recent = existing.filter((ts) => ts > cutoff);
    if (recent.length === 0) {
        failedAttemptsByIp.delete(ip);
        return { allowed: true, retryAfterSec: 0 };
    }
    failedAttemptsByIp.set(ip, recent);
    if (recent.length >= MAX_FAILED_ATTEMPTS) {
        const oldest = recent[0] ?? now;
        const retryAfterSec = Math.max(1, Math.ceil((oldest + LOGIN_WINDOW_MS - now) / 1000));
        return { allowed: false, retryAfterSec };
    }
    return { allowed: true, retryAfterSec: 0 };
}
function recordFailedLogin(ip) {
    const now = Date.now();
    const cutoff = now - LOGIN_WINDOW_MS;
    const recent = (failedAttemptsByIp.get(ip) ?? []).filter((ts) => ts > cutoff);
    recent.push(now);
    failedAttemptsByIp.set(ip, recent);
    pruneStaleFailedAttempts(cutoff);
}
function clearFailedLogins(ip) {
    failedAttemptsByIp.delete(ip);
}
async function loginRateLimitMiddleware(req, res, next) {
    try {
        const ip = (0, securityService_1.getRequestClientIp)(req);
        const dbBlock = await (0, securityService_1.checkIpBlockStatus)(ip);
        const memCheck = checkLoginRateLimit(ip);
        if (dbBlock.blocked || !memCheck.allowed) {
            const retryAfterSec = dbBlock.blocked ? dbBlock.retryAfterSec : memCheck.retryAfterSec;
            const mins = Math.max(1, Math.ceil(retryAfterSec / 60));
            const msg = dbBlock.blocked
                ? dbBlock.blockedUntil
                    ? `This IP address (${ip}) is temporarily blocked after repeated failed login attempts. Try again in ~${mins} min.`
                    : `This IP address (${ip}) has been blocked by an administrator.`
                : 'Too many failed login attempts. Please wait and try again.';
            res.setHeader('Retry-After', String(retryAfterSec));
            if (req.headers.accept?.includes('application/json') || req.is('application/json')) {
                res.status(429).json({
                    ok: false,
                    error: msg,
                    code: dbBlock.blocked ? 'IP_BLOCKED' : 'RATE_LIMITED',
                    retryAfterSec,
                    blockedUntil: dbBlock.blockedUntil,
                });
                return;
            }
            res.status(429).render('pages/admin-login', {
                title: 'Analytics & Management Login | Insource',
                errorMessage: msg,
                adminBasePath: exports.ADMIN_BASE_PATH,
            });
            return;
        }
        next();
    }
    catch (err) {
        next(err);
    }
}
function adminSecurityHeaders(_req, res, next) {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
}
async function requireAdminHtml(req, res, next) {
    try {
        const session = await resolveSessionFromRequest(req);
        if (!session) {
            res.redirect(302, exports.ADMIN_LOGIN_PATH);
            return;
        }
        req.adminUser = { username: session.username };
        req.adminSession = session;
        res.locals.adminUser = req.adminUser;
        res.locals.csrfToken = session.csrfToken;
        next();
    }
    catch (err) {
        next(err);
    }
}
async function requireAdminApi(req, res, next) {
    try {
        const session = await resolveSessionFromRequest(req);
        if (!session) {
            res.status(401).json({ ok: false, error: 'Unauthorized', code: 'UNAUTHORIZED' });
            return;
        }
        req.adminUser = { username: session.username };
        req.adminSession = session;
        res.locals.adminUser = req.adminUser;
        res.locals.csrfToken = session.csrfToken;
        next();
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=auth.js.map