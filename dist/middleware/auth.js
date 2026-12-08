"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_TTL_MS = exports.ADMIN_COOKIE_NAME = void 0;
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
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const database_1 = require("../db/database");
const cookies_1 = require("./cookies");
exports.ADMIN_COOKIE_NAME = 'insource_admin_session';
exports.SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const DEV_DEFAULT_PASSWORD = 'insource-admin-2026';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 25;
const MAX_TRACKED_LOGIN_IPS = 1000;
const failedAttemptsByIp = new Map();
let cachedPasswordCredential = null;
let cachedSecretPath = null;
let cachedSecretValue = null;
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
    const envSecret = process.env.SESSION_SECRET?.trim();
    if (envSecret && envSecret.length >= 16) {
        return envSecret;
    }
    const dataDir = (0, database_1.getDataDir)();
    const secretPath = node_path_1.default.join(dataDir, '.session-secret');
    if (cachedSecretPath === secretPath && cachedSecretValue) {
        return cachedSecretValue;
    }
    node_fs_1.default.mkdirSync(dataDir, { recursive: true });
    if (node_fs_1.default.existsSync(secretPath)) {
        const existing = node_fs_1.default.readFileSync(secretPath, 'utf8').trim();
        if (existing.length >= 32) {
            cachedSecretPath = secretPath;
            cachedSecretValue = existing;
            return existing;
        }
    }
    const generated = node_crypto_1.default.randomBytes(32).toString('hex');
    try {
        node_fs_1.default.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
        cachedSecretPath = secretPath;
        cachedSecretValue = generated;
        return generated;
    }
    catch (err) {
        const code = err.code;
        if (code === 'EEXIST') {
            const raced = node_fs_1.default.readFileSync(secretPath, 'utf8').trim();
            if (raced.length > 0) {
                cachedSecretPath = secretPath;
                cachedSecretValue = raced;
                return raced;
            }
        }
        throw err;
    }
}
function signSessionToken(rawToken) {
    return node_crypto_1.default.createHmac('sha256', getSessionSecret()).update(rawToken, 'utf8').digest('hex');
}
function createAdminSession(username) {
    const db = (0, database_1.getDb)();
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const expiresAt = new Date(now + exports.SESSION_TTL_MS).toISOString();
    db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowIso);
    const rawToken = node_crypto_1.default.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    const csrfToken = node_crypto_1.default.randomBytes(32).toString('hex');
    db.prepare(`INSERT INTO admin_sessions (token_hash, username, csrf_token, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?)`).run(tokenHash, username, csrfToken, nowIso, expiresAt);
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
function mapSessionRow(row) {
    return {
        tokenHash: (0, database_1.readString)(row, 'token_hash'),
        username: (0, database_1.readString)(row, 'username'),
        csrfToken: (0, database_1.readString)(row, 'csrf_token'),
        createdAt: (0, database_1.readString)(row, 'created_at'),
        expiresAt: (0, database_1.readString)(row, 'expires_at'),
    };
}
function resolveSessionFromRequest(req) {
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
    const db = (0, database_1.getDb)();
    const tokenHash = sha256Hex(rawToken);
    const row = db
        .prepare('SELECT token_hash, username, csrf_token, created_at, expires_at FROM admin_sessions WHERE token_hash = ?')
        .get(tokenHash);
    if (!row) {
        return null;
    }
    const session = mapSessionRow(row);
    if (!session.tokenHash || session.expiresAt <= new Date().toISOString()) {
        db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
        return null;
    }
    return session;
}
function deleteSessionByTokenHash(tokenHash) {
    const db = (0, database_1.getDb)();
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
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
function loginRateLimitMiddleware(req, res, next) {
    const ip = getClientIp(req);
    const check = checkLoginRateLimit(ip);
    if (!check.allowed) {
        res.setHeader('Retry-After', String(check.retryAfterSec));
        if (req.headers.accept?.includes('application/json') || req.is('application/json')) {
            res.status(429).json({
                ok: false,
                error: 'Too many failed login attempts. Please wait and try again.',
                code: 'RATE_LIMITED',
            });
            return;
        }
        res
            .status(429)
            .send('Too many failed login attempts. Please wait before trying again.');
        return;
    }
    next();
}
function adminSecurityHeaders(_req, res, next) {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
}
function requireAdminHtml(req, res, next) {
    const session = resolveSessionFromRequest(req);
    if (!session) {
        res.redirect(302, '/admin/login');
        return;
    }
    req.adminUser = { username: session.username };
    req.adminSession = session;
    res.locals.adminUser = req.adminUser;
    res.locals.csrfToken = session.csrfToken;
    next();
}
function requireAdminApi(req, res, next) {
    const session = resolveSessionFromRequest(req);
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
//# sourceMappingURL=auth.js.map