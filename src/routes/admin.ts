import express, { Router } from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  adminSecurityHeaders,
  clearFailedLogins,
  createAdminSession,
  deleteSessionByTokenHash,
  loginRateLimitMiddleware,
  recordFailedLogin,
  requireAdminHtml,
  resolveSessionFromRequest,
  setSessionCookie,
  clearSessionCookie,
  verifyAdminCredentials,
} from '../middleware/auth';
import { getAnalyticsSummary } from '../services/analyticsService';
import { escapeHtml, listAllPosts, safeJsonForHtmlScript } from '../services/blogService';
import { getEditableSections } from '../services/cmsService';
import { listLeads } from '../services/leadService';
import { listBuiltinImages, listMediaAssets } from '../services/mediaService';
import { getSiteSettingsPublic } from '../services/settingsService';

function viewExists(relativeTemplate: string): boolean {
  const viewsRoot = path.resolve(process.cwd(), 'views');
  return fs.existsSync(path.join(viewsRoot, relativeTemplate));
}

function renderMinimalAdminLoginHtml(errorMessage: string | null): string {
  const errBanner = errorMessage
    ? `<p role="alert" style="color:#f87171;margin-bottom:1rem;">${escapeHtml(errorMessage)}</p>`
    : '';
  return `<!DOCTYPE html>
<html lang="en" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Insource Admin Login</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#0b110e;color:#f8fafc;display:grid;place-items:center;min-height:100vh;margin:0;">
  <main style="width:100%;max-width:400px;padding:2rem;border:1px solid rgba(255,255,255,0.15);border-radius:16px;background:#111914;">
    <h1>Insource Admin</h1>
    ${errBanner}
    <form id="admin-login-form" action="/admin/login" method="POST">
      <label style="display:block;margin-bottom:0.75rem;">
        Username
        <input type="text" name="username" required autocomplete="username" style="display:block;width:100%;padding:0.5rem;margin-top:0.25rem;" />
      </label>
      <label style="display:block;margin-bottom:1rem;">
        Password
        <input type="password" name="password" required autocomplete="current-password" style="display:block;width:100%;padding:0.5rem;margin-top:0.25rem;" />
      </label>
      <button type="submit" style="padding:0.6rem 1.25rem;background:#95eb4b;color:#0b120e;font-weight:700;border:0;border-radius:999px;cursor:pointer;">
        Sign In
      </button>
    </form>
  </main>
</body>
</html>`;
}

function renderMinimalAdminShellHtml(username: string, csrfToken: string): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="${escapeHtml(csrfToken)}">
  <title>Insource Admin Console</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#0b110e;color:#f8fafc;margin:0;padding:2rem;">
  <header id="admin-nav" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;">
    <h1>Insource Admin Console — ${escapeHtml(username)}</h1>
    <form action="/admin/logout" method="POST">
      <button type="submit">Logout</button>
    </form>
  </header>
  <main>
    <section id="admin-tab-analytics">Analytics</section>
    <section id="admin-tab-content">Content &amp; Media</section>
    <section id="admin-tab-blog">Blog Manager</section>
    <section id="admin-tab-inbox">Contact Inbox &amp; Webhook</section>
  </main>
  <script>window.__INSOURCE_CSRF__ = ${safeJsonForHtmlScript(csrfToken)};</script>
</body>
</html>`;
}

export const adminRouter: Router = express.Router();

adminRouter.use(adminSecurityHeaders);

adminRouter.get('/login', (req: Request, res: Response): void => {
  const existing = resolveSessionFromRequest(req);
  if (existing) {
    res.redirect(302, '/admin');
    return;
  }

  if (viewExists('pages/admin-login.ejs')) {
    res.render('pages/admin-login', {
      title: 'Admin Login | Insource',
      errorMessage: null,
    });
    return;
  }

  res.status(200).send(renderMinimalAdminLoginHtml(null));
});

adminRouter.post('/login', loginRateLimitMiddleware, (req: Request, res: Response): void => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const wantsJson = Boolean(
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
      req.is('application/json')
  );
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

  if (!verifyAdminCredentials(username, password)) {
    recordFailedLogin(clientIp);
    const errMsg = 'Invalid username or password.';

    if (wantsJson) {
      res.status(401).json({ ok: false, error: errMsg, code: 'INVALID_CREDENTIALS' });
      return;
    }

    if (viewExists('pages/admin-login.ejs')) {
      res.status(401).render('pages/admin-login', {
        title: 'Admin Login | Insource',
        errorMessage: errMsg,
      });
      return;
    }

    res.status(401).send(renderMinimalAdminLoginHtml(errMsg));
    return;
  }

  clearFailedLogins(clientIp);
  const session = createAdminSession(username);
  setSessionCookie(req, res, session.cookieValue);

  if (wantsJson) {
    res.status(200).json({
      ok: true,
      user: { username: session.username },
      csrfToken: session.csrfToken,
    });
    return;
  }

  res.redirect(302, '/admin');
});

adminRouter.post('/logout', (req: Request, res: Response): void => {
  const session = resolveSessionFromRequest(req);
  if (session) {
    deleteSessionByTokenHash(session.tokenHash);
  }
  clearSessionCookie(req, res);

  const wantsJson = Boolean(
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
      req.is('application/json')
  );
  if (wantsJson) {
    res.status(200).json({ ok: true });
    return;
  }

  res.redirect(302, '/admin/login');
});

adminRouter.get('/', requireAdminHtml, (req: Request, res: Response): void => {
  const username = req.adminUser?.username ?? 'admin';
  const csrfToken = req.adminSession?.csrfToken ?? '';

  if (viewExists('pages/admin.ejs')) {
    res.render('pages/admin', {
      title: 'Admin Dashboard | Insource',
      adminUser: { username },
      csrfToken,
      sections: getEditableSections(),
      mediaAssets: listMediaAssets(),
      builtinImages: listBuiltinImages(),
      posts: listAllPosts(),
      leads: listLeads(),
      analytics: getAnalyticsSummary(30),
      settings: getSiteSettingsPublic(),
    });
    return;
  }

  res.status(200).send(renderMinimalAdminShellHtml(username, csrfToken));
});
