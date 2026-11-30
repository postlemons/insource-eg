import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { getDataDir, getDb, readString } from '../db/database';
import type { AdminSession, DatabaseRow } from '../types/cms';
import { parseCookies } from './cookies';

export const ADMIN_COOKIE_NAME = 'insource_admin_session';
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const DEV_DEFAULT_PASSWORD = 'insource-admin-2026';

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 25;
const MAX_TRACKED_LOGIN_IPS = 1000;
const failedAttemptsByIp = new Map<string, number[]>();

interface CachedPasswordCredential {
  sourceKey: string;
  salt: string;
  hashBuffer: Buffer;
}

let cachedPasswordCredential: CachedPasswordCredential | null = null;
let cachedSecretPath: string | null = null;
let cachedSecretValue: string | null = null;
let warnedDefaultPassword = false;

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function timingSafeEqualUtf8(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getExpectedAdminUsername(): string {
  const val = process.env.ADMIN_USERNAME;
  return val && val.trim().length > 0 ? val.trim() : 'admin';
}

function getPasswordCredential(): CachedPasswordCredential {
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
    } else if (envHash.includes(':')) {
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

    throw new Error(
      'Invalid ADMIN_PASSWORD_HASH format. Expected "scrypt$<salt>$<hex>", "scrypt:<salt>:<hex>", or "<salt>:<hex>" with 64-128 even hex characters.'
    );
  }

  const plainPassword = envPass.length > 0 ? envPass : DEV_DEFAULT_PASSWORD;
  if (
    plainPassword === DEV_DEFAULT_PASSWORD &&
    process.env.NODE_ENV === 'production' &&
    !warnedDefaultPassword
  ) {
    warnedDefaultPassword = true;
    console.warn(
      '[security] Using default dev ADMIN_PASSWORD in production. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH.'
    );
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hashBuffer = crypto.scryptSync(plainPassword, salt, 64);
  cachedPasswordCredential = { sourceKey, salt, hashBuffer };
  return cachedPasswordCredential;
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  if (!username || !password) {
    return false;
  }

  const expectedUsername = getExpectedAdminUsername();
  const userMatch = timingSafeEqualUtf8(username.trim(), expectedUsername);

  const cred = getPasswordCredential();
  const derived = crypto.scryptSync(password, cred.salt, cred.hashBuffer.length);
  const passMatch =
    derived.length === cred.hashBuffer.length && crypto.timingSafeEqual(derived, cred.hashBuffer);

  return userMatch && passMatch;
}

export function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  const dataDir = getDataDir();
  const secretPath = path.join(dataDir, '.session-secret');
  if (cachedSecretPath === secretPath && cachedSecretValue) {
    return cachedSecretValue;
  }

  fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(secretPath)) {
    const existing = fs.readFileSync(secretPath, 'utf8').trim();
    if (existing.length >= 32) {
      cachedSecretPath = secretPath;
      cachedSecretValue = existing;
      return existing;
    }
  }

  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    cachedSecretPath = secretPath;
    cachedSecretValue = generated;
    return generated;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'EEXIST') {
      const raced = fs.readFileSync(secretPath, 'utf8').trim();
      if (raced.length > 0) {
        cachedSecretPath = secretPath;
        cachedSecretValue = raced;
        return raced;
      }
    }
    throw err;
  }
}

function signSessionToken(rawToken: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(rawToken, 'utf8').digest('hex');
}

export function createAdminSession(username: string): AdminSession & { cookieValue: string } {
  const db = getDb();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();

  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowIso);

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256Hex(rawToken);
  const csrfToken = crypto.randomBytes(32).toString('hex');

  db.prepare(
    `INSERT INTO admin_sessions (token_hash, username, csrf_token, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(tokenHash, username, csrfToken, nowIso, expiresAt);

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

function isSecureRequest(req: Request): boolean {
  if (req.secure) {
    return true;
  }
  const xfProto = req.get('x-forwarded-proto');
  return typeof xfProto === 'string' && xfProto.split(',')[0]?.trim().toLowerCase() === 'https';
}

export function setSessionCookie(req: Request, res: Response, cookieValue: string): void {
  res.cookie(ADMIN_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
    secure: isSecureRequest(req),
  });
}

export function clearSessionCookie(req: Request, res: Response): void {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: isSecureRequest(req),
  });
}

function mapSessionRow(row: DatabaseRow): AdminSession {
  return {
    tokenHash: readString(row, 'token_hash'),
    username: readString(row, 'username'),
    csrfToken: readString(row, 'csrf_token'),
    createdAt: readString(row, 'created_at'),
    expiresAt: readString(row, 'expires_at'),
  };
}

export function resolveSessionFromRequest(req: Request): AdminSession | null {
  const cookies = req.cookies ?? parseCookies(req.headers.cookie);
  const rawCookie = cookies[ADMIN_COOKIE_NAME];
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

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare(
      'SELECT token_hash, username, csrf_token, created_at, expires_at FROM admin_sessions WHERE token_hash = ?'
    )
    .get(tokenHash) as DatabaseRow | undefined;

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

export function deleteSessionByTokenHash(tokenHash: string): void {
  const db = getDb();
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
}

export function extractCsrfCandidate(req: Request): string | undefined {
  const headerToken = req.get('x-csrf-token');
  if (typeof headerToken === 'string' && headerToken.trim().length > 0) {
    return headerToken.trim();
  }

  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const bodyObj = req.body as Record<string, unknown>;
    if (typeof bodyObj._csrf === 'string' && bodyObj._csrf.trim().length > 0) {
      return bodyObj._csrf.trim();
    }
  }

  return undefined;
}

export function verifyCsrfToken(session: AdminSession, candidate: string | undefined): boolean {
  if (!candidate || candidate.length === 0) {
    return false;
  }
  return timingSafeEqualUtf8(candidate, session.csrfToken);
}

export function requireAdminCsrf(req: Request, res: Response, next: NextFunction): void {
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

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function pruneStaleFailedAttempts(cutoff: number): void {
  if (failedAttemptsByIp.size <= MAX_TRACKED_LOGIN_IPS) {
    return;
  }
  for (const [key, timestamps] of failedAttemptsByIp.entries()) {
    const recent = timestamps.filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      failedAttemptsByIp.delete(key);
    } else if (recent.length !== timestamps.length) {
      failedAttemptsByIp.set(key, recent);
    }
  }
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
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

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const cutoff = now - LOGIN_WINDOW_MS;
  const recent = (failedAttemptsByIp.get(ip) ?? []).filter((ts) => ts > cutoff);
  recent.push(now);
  failedAttemptsByIp.set(ip, recent);
  pruneStaleFailedAttempts(cutoff);
}

export function clearFailedLogins(ip: string): void {
  failedAttemptsByIp.delete(ip);
}

export function loginRateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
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

export function adminSecurityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
}

export function requireAdminHtml(req: Request, res: Response, next: NextFunction): void {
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

export function requireAdminApi(req: Request, res: Response, next: NextFunction): void {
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
