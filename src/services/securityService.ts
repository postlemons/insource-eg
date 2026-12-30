import crypto from 'node:crypto';
import type { Request } from 'express';
import type { Filter } from 'mongodb';
import { getCollections } from '../db/database';
import type { BlockedIpDoc, SecurityAlertDoc } from '../db/database';
import { AppError, SECURITY_ALERT_TYPES } from '../types/cms';
import type {
  BlockedIpRecord,
  ClientFingerprintPayload,
  ContactLead,
  DeviceClass,
  SecurityAlertRecord,
  SecurityAlertsFilterQuery,
  SecurityAlertsPageResult,
  SecurityAlertSeverity,
  SecurityAlertType,
  WebhookEventType,
} from '../types/cms';
import {
  computeServerFingerprintHash,
  getCountryName,
  hashVisitorIp,
  parseUserAgent,
  resolveCountryCode,
} from './analyticsService';
import { getSiteSettings } from './settingsService';
import { dispatchSecurityAlertToWebhooks } from './webhookProviderService';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeClientIp(rawIp: string | undefined): string {
  const trimmed = (rawIp || '').trim();
  if (!trimmed) return 'unknown';
  const first = trimmed.split(',')[0]?.trim() || trimmed;
  if (first.startsWith('::ffff:')) {
    return first.slice(7);
  }
  return first.slice(0, 64);
}

export function getRequestClientIp(req: Request): string {
  const cfIp = req.get('cf-connecting-ip');
  if (cfIp && cfIp.trim()) return normalizeClientIp(cfIp);
  return normalizeClientIp(req.ip || req.socket.remoteAddress || 'unknown');
}

export function parseClientFingerprintPayload(raw: unknown): ClientFingerprintPayload | undefined {
  if (!raw) return undefined;
  let obj: Record<string, unknown> | null = null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 2048) return undefined;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        obj = parsed as Record<string, unknown>;
      }
    } catch {
      return undefined;
    }
  } else if (typeof raw === 'object' && !Array.isArray(raw)) {
    obj = raw as Record<string, unknown>;
  }
  if (!obj) return undefined;

  const str = (k: string, maxLen: number): string | undefined => {
    const v = obj?.[k];
    return typeof v === 'string' && v.trim() ? v.trim().slice(0, maxLen) : undefined;
  };
  const num = (k: string): number | undefined => {
    const v = obj?.[k];
    return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
  };

  return {
    tz: str('tz', 64),
    lang: str('lang', 32),
    screen: str('screen', 32),
    viewport: str('viewport', 32),
    cores: num('cores'),
    mem: num('mem'),
    platform: str('platform', 64),
    webgl: str('webgl', 140),
    canvasHash: str('canvasHash', 48),
    webdriver: typeof obj.webdriver === 'boolean' ? obj.webdriver : undefined,
  };
}

export interface RequestSecurityContext {
  ip: string;
  ipHash: string;
  fingerprintHash: string;
  countryCode: string;
  timezone: string;
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  deviceClass: DeviceClass;
  screenRes: string;
  webglRenderer: string;
  userAgent: string;
}

export function extractRequestSecurityContext(
  req: Request,
  rawClientFp?: unknown
): RequestSecurityContext {
  const ip = getRequestClientIp(req);
  const ipHash = hashVisitorIp(req);
  const ua = (req.get('user-agent') ?? '').trim().slice(0, 320);
  const acceptLang = (req.get('accept-language') ?? '').trim().slice(0, 96);
  const secChUa = (req.get('sec-ch-ua') ?? '').trim().slice(0, 160);
  const parsedUa = parseUserAgent(ua);
  const fp = parseClientFingerprintPayload(rawClientFp);
  const timezone = fp?.tz || '';
  const countryCode = resolveCountryCode(req, timezone);
  const serverHash = computeServerFingerprintHash(ipHash, ua, acceptLang, secChUa);

  let fingerprintHash = serverHash;
  if (fp && (fp.canvasHash || fp.screen || fp.webgl || fp.tz)) {
    fingerprintHash = crypto
      .createHash('sha256')
      .update(
        `${serverHash}|${fp.canvasHash || ''}|${fp.screen || ''}|${fp.webgl || ''}|${fp.tz || ''}|${fp.platform || ''}`
      )
      .digest('hex')
      .slice(0, 16);
  }

  return {
    ip,
    ipHash,
    fingerprintHash,
    countryCode,
    timezone,
    browser: parsedUa.browser,
    browserVersion: parsedUa.browserVersion,
    os: parsedUa.os,
    osVersion: parsedUa.osVersion,
    deviceClass: parsedUa.deviceClass,
    screenRes: fp?.screen || '',
    webglRenderer: fp?.webgl || '',
    userAgent: ua,
  };
}

function mapAlertDoc(doc: SecurityAlertDoc): SecurityAlertRecord {
  const code = (doc.countryCode || '').trim().toUpperCase();
  return {
    id: doc.id,
    eventType: doc.eventType,
    severity: doc.severity,
    title: doc.title,
    summary: doc.summary,
    actor: doc.actor || '',
    targetPath: doc.targetPath || '/',
    ip: doc.ip || 'unknown',
    ipHash: doc.ipHash || '',
    fingerprintHash: doc.fingerprintHash || '',
    countryCode: code,
    countryName: code ? getCountryName(code) : 'Unknown',
    timezone: doc.timezone || '',
    browser: doc.browser || 'Unknown',
    browserVersion: doc.browserVersion || '',
    os: doc.os || 'Unknown',
    osVersion: doc.osVersion || '',
    deviceClass: doc.deviceClass || 'desktop',
    screenRes: doc.screenRes || '',
    webglRenderer: doc.webglRenderer || '',
    userAgent: doc.userAgent || '',
    riskScore: Number.isFinite(doc.riskScore) ? doc.riskScore : 0,
    reasons: Array.isArray(doc.reasons) ? doc.reasons : [],
    metadata: doc.metadata && typeof doc.metadata === 'object' ? doc.metadata : {},
    webhookNotified: Boolean(doc.webhookNotified),
    createdAt: doc.createdAt,
  };
}

function mapBlockedIpDoc(doc: BlockedIpDoc, nowMs: number): BlockedIpRecord {
  const code = (doc.countryCode || '').trim().toUpperCase();
  let remainingSec: number | null = null;
  if (doc.blockedUntil) {
    const untilMs = Date.parse(doc.blockedUntil);
    if (Number.isFinite(untilMs)) {
      remainingSec = Math.max(0, Math.ceil((untilMs - nowMs) / 1000));
    }
  }
  return {
    ip: doc.ip,
    reason: doc.reason,
    source: doc.source,
    failedAttempts: Number.isFinite(doc.failedAttempts) ? doc.failedAttempts : 0,
    fingerprintHash: doc.fingerprintHash || '',
    countryCode: code,
    countryName: code ? getCountryName(code) : 'Unknown',
    browser: doc.browser || 'Unknown',
    os: doc.os || 'Unknown',
    blockedAt: doc.blockedAt,
    blockedUntil: doc.blockedUntil ?? null,
    blockedBy: doc.blockedBy || 'system',
    active: Boolean(doc.active),
    remainingSec,
  };
}

export async function checkIpBlockStatus(rawIp: string): Promise<{
  blocked: boolean;
  retryAfterSec: number;
  blockedUntil: string | null;
  reason: string;
}> {
  const ip = normalizeClientIp(rawIp);
  if (!ip || ip === 'unknown') {
    return { blocked: false, retryAfterSec: 0, blockedUntil: null, reason: '' };
  }
  const { blockedIps } = getCollections();
  const doc = await blockedIps.findOne({ ip, active: true }, { projection: { _id: 0 } });
  if (!doc) {
    return { blocked: false, retryAfterSec: 0, blockedUntil: null, reason: '' };
  }

  const nowMs = Date.now();
  if (doc.blockedUntil) {
    const untilMs = Date.parse(doc.blockedUntil);
    if (Number.isFinite(untilMs) && untilMs <= nowMs) {
      await blockedIps.updateOne(
        { ip },
        { $set: { active: false, unblockedAt: new Date(nowMs).toISOString() } }
      );
      return { blocked: false, retryAfterSec: 0, blockedUntil: null, reason: '' };
    }
    const retryAfterSec = Number.isFinite(untilMs)
      ? Math.max(1, Math.ceil((untilMs - nowMs) / 1000))
      : 1800;
    return {
      blocked: true,
      retryAfterSec,
      blockedUntil: doc.blockedUntil,
      reason: doc.reason || 'Too many failed login attempts',
    };
  }

  // Permanent manual block
  return {
    blocked: true,
    retryAfterSec: 86400,
    blockedUntil: null,
    reason: doc.reason || 'IP manually blocked by administrator',
  };
}

async function insertAndNotifyAlert(params: {
  eventType: SecurityAlertType;
  webhookEvent?: WebhookEventType | undefined;
  severity: SecurityAlertSeverity;
  title: string;
  summary: string;
  actor: string;
  targetPath: string;
  ctx: RequestSecurityContext;
  riskScore: number;
  reasons: string[];
  metadata?: Record<string, string | number | boolean | null>;
}): Promise<SecurityAlertRecord> {
  const { securityAlerts } = getCollections();
  const nowIso = new Date().toISOString();
  const doc: SecurityAlertDoc = {
    id: crypto.randomUUID(),
    eventType: params.eventType,
    severity: params.severity,
    title: params.title,
    summary: params.summary,
    actor: params.actor.slice(0, 140),
    targetPath: params.targetPath.slice(0, 160),
    ip: params.ctx.ip,
    ipHash: params.ctx.ipHash,
    fingerprintHash: params.ctx.fingerprintHash,
    countryCode: params.ctx.countryCode,
    timezone: params.ctx.timezone,
    browser: params.ctx.browser,
    browserVersion: params.ctx.browserVersion,
    os: params.ctx.os,
    osVersion: params.ctx.osVersion,
    deviceClass: params.ctx.deviceClass,
    screenRes: params.ctx.screenRes,
    webglRenderer: params.ctx.webglRenderer,
    userAgent: params.ctx.userAgent,
    riskScore: Math.min(100, Math.max(0, Math.round(params.riskScore))),
    reasons: params.reasons.slice(0, 8),
    metadata: params.metadata ?? {},
    webhookNotified: false,
    createdAt: nowIso,
  };

  await securityAlerts.insertOne(doc);
  const record = mapAlertDoc(doc);

  if (params.webhookEvent) {
    try {
      const settings = await getSiteSettings();
      const notified = await dispatchSecurityAlertToWebhooks(record, params.webhookEvent, settings);
      if (notified) {
        record.webhookNotified = true;
        await securityAlerts.updateOne({ id: doc.id }, { $set: { webhookNotified: true } });
      }
    } catch {
      // Never block request flow if webhook fails
    }
  }

  return record;
}

export async function recordLoginFailureAndMaybeBlock(
  req: Request,
  attemptedUsername: string,
  rawClientFp?: unknown
): Promise<{
  blocked: boolean;
  attemptCount: number;
  maxAttempts: number;
  retryAfterSec: number;
  blockedUntil: string | null;
}> {
  const ctx = extractRequestSecurityContext(req, rawClientFp);
  const settings = await getSiteSettings();
  const maxAttempts = settings.loginMaxAttempts;
  const windowMs = settings.loginWindowMinutes * 60_000;
  const blockMs = settings.loginBlockMinutes * 60_000;

  const { securityAlerts, blockedIps } = getCollections();
  const nowMs = Date.now();
  const windowStartIso = new Date(nowMs - windowMs).toISOString();

  // Reset counting window after the latest login_success or ip_unblocked for this IP
  const lastReset = await securityAlerts.findOne(
    {
      ip: ctx.ip,
      eventType: { $in: ['login_success', 'ip_unblocked'] },
      createdAt: { $gte: windowStartIso },
    },
    { sort: { createdAt: -1 }, projection: { createdAt: 1 } }
  );
  const effectiveSince = lastReset?.createdAt && lastReset.createdAt > windowStartIso
    ? lastReset.createdAt
    : windowStartIso;

  const priorFailures = await securityAlerts.countDocuments({
    ip: ctx.ip,
    eventType: 'login_failed',
    createdAt: { $gte: effectiveSince },
  });
  const attemptCount = priorFailures + 1;
  const willBlock = attemptCount >= maxAttempts;

  await insertAndNotifyAlert({
    eventType: 'login_failed',
    webhookEvent: willBlock ? undefined : 'auth.login_failed',
    severity: attemptCount >= Math.max(3, maxAttempts - 1) ? 'critical' : 'warning',
    title: `Failed Admin Login (${attemptCount}/${maxAttempts})`,
    summary: `Invalid credentials submitted for "${attemptedUsername || '(empty)'}" from ${ctx.ip}.`,
    actor: attemptedUsername || '(empty)',
    targetPath: req.originalUrl || '/analytics/manage/login',
    ctx,
    riskScore: Math.min(100, Math.round((attemptCount / maxAttempts) * 90)),
    reasons: [
      `Failed login attempt ${attemptCount} of ${maxAttempts} within ${settings.loginWindowMinutes}m`,
      ctx.countryCode ? `Region: ${getCountryName(ctx.countryCode)}` : 'Region: Unknown',
    ],
    metadata: {
      attemptCount,
      maxAttempts,
      windowMinutes: settings.loginWindowMinutes,
    },
  });

  if (willBlock) {
    const blockedAt = new Date(nowMs).toISOString();
    const blockedUntil = new Date(nowMs + blockMs).toISOString();
    const retryAfterSec = Math.max(60, Math.ceil(blockMs / 1000));
    const reason = `Exceeded ${maxAttempts} failed login attempts in ${settings.loginWindowMinutes}m`;

    const blockDoc: BlockedIpDoc = {
      ip: ctx.ip,
      reason,
      source: 'auto_login_bruteforce',
      failedAttempts: attemptCount,
      fingerprintHash: ctx.fingerprintHash,
      countryCode: ctx.countryCode,
      browser: ctx.browser,
      os: ctx.os,
      blockedAt,
      blockedUntil,
      blockedBy: 'system',
      unblockedAt: null,
      active: true,
    };

    await blockedIps.updateOne({ ip: ctx.ip }, { $set: blockDoc }, { upsert: true });

    await insertAndNotifyAlert({
      eventType: 'ip_blocked',
      webhookEvent: 'auth.ip_blocked',
      severity: 'critical',
      title: `IP Blocked — Brute-Force Protection (${ctx.ip})`,
      summary: `Automatically blocked ${ctx.ip} for ${settings.loginBlockMinutes} minutes after ${attemptCount} failed admin login attempts.`,
      actor: attemptedUsername || '(empty)',
      targetPath: req.originalUrl || '/analytics/manage/login',
      ctx,
      riskScore: 100,
      reasons: [
        reason,
        `Locked for ${settings.loginBlockMinutes} minutes (until ${blockedUntil})`,
      ],
      metadata: {
        attemptCount,
        maxAttempts,
        blockMinutes: settings.loginBlockMinutes,
        blockedUntil,
      },
    });

    return {
      blocked: true,
      attemptCount,
      maxAttempts,
      retryAfterSec,
      blockedUntil,
    };
  }

  return {
    blocked: false,
    attemptCount,
    maxAttempts,
    retryAfterSec: 0,
    blockedUntil: null,
  };
}

export async function recordLoginSuccess(
  req: Request,
  username: string,
  rawClientFp?: unknown
): Promise<SecurityAlertRecord> {
  const ctx = extractRequestSecurityContext(req, rawClientFp);
  return insertAndNotifyAlert({
    eventType: 'login_success',
    webhookEvent: 'auth.login_success',
    severity: 'info',
    title: `Admin Sign-In — ${username}`,
    summary: `Successful login to Insource Operations Studio from ${ctx.ip} (${ctx.browser} on ${ctx.os}).`,
    actor: username,
    targetPath: req.originalUrl || '/analytics/manage/login',
    ctx,
    riskScore: 0,
    reasons: [
      `Authenticated session started for ${username}`,
      ctx.countryCode ? `Region: ${getCountryName(ctx.countryCode)}` : 'Region: Local / Unknown',
    ],
    metadata: {
      username,
    },
  });
}

export async function recordBlockedFormAlert(params: {
  lead: ContactLead;
  req?: Request | undefined;
  rawClientFp?: unknown;
  clientIp?: string | undefined;
  userAgent?: string | undefined;
}): Promise<SecurityAlertRecord> {
  let ctx: RequestSecurityContext;
  if (params.req) {
    ctx = extractRequestSecurityContext(params.req, params.rawClientFp);
  } else {
    const ip = normalizeClientIp(params.clientIp);
    const ua = (params.userAgent || '').trim().slice(0, 320);
    const parsedUa = parseUserAgent(ua);
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
    ctx = {
      ip,
      ipHash,
      fingerprintHash: computeServerFingerprintHash(ipHash, ua, '', ''),
      countryCode: '',
      timezone: '',
      browser: parsedUa.browser,
      browserVersion: parsedUa.browserVersion,
      os: parsedUa.os,
      osVersion: parsedUa.osVersion,
      deviceClass: parsedUa.deviceClass,
      screenRes: '',
      webglRenderer: '',
      userAgent: ua,
    };
  }

  return insertAndNotifyAlert({
    eventType: 'form_blocked',
    webhookEvent: 'form.blocked',
    severity: params.lead.spamScore >= 80 ? 'critical' : 'warning',
    title: `Blocked Spam / Bot Form (${params.lead.referenceId})`,
    summary: `Quarantined submission from ${params.lead.fullName} <${params.lead.email}> (score ${params.lead.spamScore}/100).`,
    actor: params.lead.email || params.lead.fullName || 'Unknown sender',
    targetPath: params.lead.sourcePage || '/contact',
    ctx,
    riskScore: params.lead.spamScore,
    reasons:
      params.lead.spamReasons.length > 0
        ? params.lead.spamReasons
        : ['Matched automated spam/bot filter'],
    metadata: {
      leadId: params.lead.id,
      referenceId: params.lead.referenceId,
      fullName: params.lead.fullName,
      email: params.lead.email,
      company: params.lead.company,
      locale: params.lead.locale,
      spamScore: params.lead.spamScore,
    },
  });
}

export async function blockIpManually(params: {
  ip: string;
  reason?: string | undefined;
  durationMinutes?: number | null | undefined;
  adminUsername: string;
  req?: Request | undefined;
}): Promise<BlockedIpRecord> {
  const cleanIp = normalizeClientIp(params.ip);
  if (!cleanIp || cleanIp === 'unknown' || cleanIp.length < 3 || !/^[0-9a-fA-F:.]+$/.test(cleanIp)) {
    throw new AppError(400, 'Please enter a valid IPv4 or IPv6 address.', 'INVALID_IP');
  }

  const { blockedIps, securityAlerts } = getCollections();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const durationMin =
    typeof params.durationMinutes === 'number' && Number.isFinite(params.durationMinutes) && params.durationMinutes > 0
      ? Math.min(43200, Math.round(params.durationMinutes))
      : null;
  const blockedUntil = durationMin ? new Date(nowMs + durationMin * 60_000).toISOString() : null;
  const reason = (params.reason || '').trim().slice(0, 200) || `Manually blocked by ${params.adminUsername}`;

  // Look up last known alert context for this IP if available
  const lastAlert = await securityAlerts.findOne(
    { ip: cleanIp },
    { sort: { createdAt: -1 }, projection: { _id: 0 } }
  );

  const doc: BlockedIpDoc = {
    ip: cleanIp,
    reason,
    source: 'manual',
    failedAttempts: lastAlert?.eventType === 'login_failed' ? 1 : 0,
    fingerprintHash: lastAlert?.fingerprintHash || '',
    countryCode: lastAlert?.countryCode || '',
    browser: lastAlert?.browser || 'Unknown',
    os: lastAlert?.os || 'Unknown',
    blockedAt: nowIso,
    blockedUntil,
    blockedBy: params.adminUsername,
    unblockedAt: null,
    active: true,
  };

  await blockedIps.updateOne({ ip: cleanIp }, { $set: doc }, { upsert: true });

  const ctx: RequestSecurityContext = {
    ip: cleanIp,
    ipHash: lastAlert?.ipHash || '',
    fingerprintHash: lastAlert?.fingerprintHash || '',
    countryCode: lastAlert?.countryCode || '',
    timezone: lastAlert?.timezone || '',
    browser: lastAlert?.browser || 'Unknown',
    browserVersion: lastAlert?.browserVersion || '',
    os: lastAlert?.os || 'Unknown',
    osVersion: lastAlert?.osVersion || '',
    deviceClass: lastAlert?.deviceClass || 'desktop',
    screenRes: lastAlert?.screenRes || '',
    webglRenderer: lastAlert?.webglRenderer || '',
    userAgent: lastAlert?.userAgent || '',
  };

  await insertAndNotifyAlert({
    eventType: 'ip_blocked',
    webhookEvent: 'auth.ip_blocked',
    severity: 'critical',
    title: `IP Manually Blocked (${cleanIp})`,
    summary: `${params.adminUsername} blocked ${cleanIp}${durationMin ? ` for ${durationMin}m` : ' permanently'}.`,
    actor: params.adminUsername,
    targetPath: '/analytics/manage',
    ctx,
    riskScore: 100,
    reasons: [reason],
    metadata: {
      blockedBy: params.adminUsername,
      blockedUntil,
    },
  });

  return mapBlockedIpDoc(doc, nowMs);
}

export async function unblockIp(rawIp: string, adminUsername: string): Promise<boolean> {
  const cleanIp = normalizeClientIp(rawIp);
  const { blockedIps } = getCollections();
  const existing = await blockedIps.findOne({ ip: cleanIp, active: true }, { projection: { _id: 0 } });
  const nowIso = new Date().toISOString();
  const res = await blockedIps.updateOne(
    { ip: cleanIp },
    { $set: { active: false, unblockedAt: nowIso } }
  );

  if (existing || res.modifiedCount > 0) {
    await insertAndNotifyAlert({
      eventType: 'ip_unblocked',
      severity: 'info',
      title: `IP Unblocked (${cleanIp})`,
      summary: `${adminUsername} lifted the IP block on ${cleanIp}.`,
      actor: adminUsername,
      targetPath: '/analytics/manage',
      ctx: {
        ip: cleanIp,
        ipHash: '',
        fingerprintHash: existing?.fingerprintHash || '',
        countryCode: existing?.countryCode || '',
        timezone: '',
        browser: existing?.browser || 'Unknown',
        browserVersion: '',
        os: existing?.os || 'Unknown',
        osVersion: '',
        deviceClass: 'desktop',
        screenRes: '',
        webglRenderer: '',
        userAgent: '',
      },
      riskScore: 0,
      reasons: [`Unblocked by ${adminUsername}`],
      metadata: { unblockedBy: adminUsername },
    });
    return true;
  }
  return false;
}

export async function listActiveBlockedIps(): Promise<BlockedIpRecord[]> {
  const { blockedIps } = getCollections();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  // Auto-expire past lockouts cleanly
  await blockedIps.updateMany(
    { active: true, blockedUntil: { $ne: null, $lte: nowIso } },
    { $set: { active: false, unblockedAt: nowIso } }
  );

  const docs = await blockedIps
    .find({ active: true }, { projection: { _id: 0 } })
    .sort({ blockedAt: -1 })
    .limit(100)
    .toArray();

  return docs.map((d) => mapBlockedIpDoc(d, nowMs));
}

function resolveDateRangeFilter(range?: string, from?: string, to?: string): { $gte?: string; $lte?: string } | null {
  const out: { $gte?: string; $lte?: string } = {};
  const fromClean = (from || '').trim();
  const toClean = (to || '').trim();

  if (fromClean && /^\d{4}-\d{2}-\d{2}$/.test(fromClean)) {
    out.$gte = `${fromClean}T00:00:00.000Z`;
  }
  if (toClean && /^\d{4}-\d{2}-\d{2}$/.test(toClean)) {
    out.$lte = `${toClean}T23:59:59.999Z`;
  }
  if (out.$gte || out.$lte) return out;

  const r = (range || '30d').trim().toLowerCase();
  const now = Date.now();
  if (r === 'all') return null;
  if (r === 'today') {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return { $gte: d.toISOString() };
  }
  if (r === '24h') return { $gte: new Date(now - 86_400_000).toISOString() };
  if (r === '7d') return { $gte: new Date(now - 7 * 86_400_000).toISOString() };
  if (r === '90d') return { $gte: new Date(now - 90 * 86_400_000).toISOString() };
  return { $gte: new Date(now - 30 * 86_400_000).toISOString() };
}

export async function querySecurityAlerts(
  query: SecurityAlertsFilterQuery = {}
): Promise<SecurityAlertsPageResult> {
  const { securityAlerts } = getCollections();
  const limit = Math.min(100, Math.max(10, Number(query.limit) || 25));
  const page = Math.max(1, Number(query.page) || 1);

  const dateFilter = resolveDateRangeFilter(query.range, query.from, query.to);
  const baseFilter: Filter<SecurityAlertDoc> = {};
  if (dateFilter) {
    baseFilter.createdAt = dateFilter;
  }

  const filter: Filter<SecurityAlertDoc> = { ...baseFilter };
  if (query.eventType && (SECURITY_ALERT_TYPES as readonly string[]).includes(query.eventType)) {
    filter.eventType = query.eventType;
  }
  if (query.country && query.country.trim()) {
    const c = query.country.trim().toUpperCase();
    if (c === 'UNKNOWN') {
      filter.countryCode = '';
    } else if (/^[A-Z]{2}$/.test(c)) {
      filter.countryCode = c;
    }
  }
  if (query.q && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [
      { ip: rx },
      { fingerprintHash: rx },
      { actor: rx },
      { title: rx },
      { summary: rx },
      { targetPath: rx },
      { browser: rx },
      { os: rx },
      { reasons: rx },
    ];
  }

  const [total, docs, blockedIps, typeGroups, countryGroups] = await Promise.all([
    securityAlerts.countDocuments(filter),
    securityAlerts
      .find(filter, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    listActiveBlockedIps(),
    securityAlerts
      .aggregate<{ _id: SecurityAlertType; count: number }>([
        { $match: baseFilter },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ])
      .toArray(),
    securityAlerts
      .aggregate<{ _id: string; count: number }>([
        { $match: baseFilter },
        { $group: { _id: { $ifNull: ['$countryCode', ''] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 50 },
      ])
      .toArray(),
  ]);

  const countMap = new Map<string, number>();
  for (const g of typeGroups) countMap.set(g._id, g.count);

  const formBlocked = countMap.get('form_blocked') ?? 0;
  const loginFailed = countMap.get('login_failed') ?? 0;
  const loginSuccess = countMap.get('login_success') ?? 0;
  const ipBlocked = countMap.get('ip_blocked') ?? 0;
  const totalAll = Array.from(countMap.values()).reduce((a, b) => a + b, 0);

  const countries = countryGroups
    .filter((c) => c._id && /^[A-Z]{2}$/.test(c._id))
    .map((c) => ({
      code: c._id,
      name: getCountryName(c._id),
      count: c.count,
    }));

  return {
    alerts: docs.map(mapAlertDoc),
    blockedIps,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    counts: {
      total: totalAll,
      formBlocked,
      loginFailed,
      loginSuccess,
      ipBlocked,
      activeIpBlocks: blockedIps.length,
    },
    facets: { countries },
  };
}
