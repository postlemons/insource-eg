"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
const express_1 = __importDefault(require("express"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const auth_1 = require("../middleware/auth");
const analyticsService_1 = require("../services/analyticsService");
const blogService_1 = require("../services/blogService");
const cmsService_1 = require("../services/cmsService");
const leadService_1 = require("../services/leadService");
const mediaService_1 = require("../services/mediaService");
const settingsService_1 = require("../services/settingsService");
function viewExists(relativeTemplate) {
    const viewsRoot = node_path_1.default.resolve(process.cwd(), 'views');
    return node_fs_1.default.existsSync(node_path_1.default.join(viewsRoot, relativeTemplate));
}
function renderMinimalAdminLoginHtml(errorMessage) {
    const errBanner = errorMessage
        ? `<p role="alert" style="color:#f87171;margin-bottom:1rem;">${(0, blogService_1.escapeHtml)(errorMessage)}</p>`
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
function renderMinimalAdminShellHtml(username, csrfToken) {
    return `<!DOCTYPE html>
<html lang="en" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="${(0, blogService_1.escapeHtml)(csrfToken)}">
  <title>Insource Admin Console</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#0b110e;color:#f8fafc;margin:0;padding:2rem;">
  <header id="admin-nav" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;">
    <h1>Insource Admin Console — ${(0, blogService_1.escapeHtml)(username)}</h1>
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
  <script>window.__INSOURCE_CSRF__ = ${(0, blogService_1.safeJsonForHtmlScript)(csrfToken)};</script>
</body>
</html>`;
}
exports.adminRouter = express_1.default.Router();
exports.adminRouter.use(auth_1.adminSecurityHeaders);
exports.adminRouter.get('/login', (req, res) => {
    const existing = (0, auth_1.resolveSessionFromRequest)(req);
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
exports.adminRouter.post('/login', auth_1.loginRateLimitMiddleware, (req, res) => {
    const body = (req.body ?? {});
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const wantsJson = Boolean((req.headers.accept && req.headers.accept.includes('application/json')) ||
        req.is('application/json'));
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!(0, auth_1.verifyAdminCredentials)(username, password)) {
        (0, auth_1.recordFailedLogin)(clientIp);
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
    (0, auth_1.clearFailedLogins)(clientIp);
    const session = (0, auth_1.createAdminSession)(username);
    (0, auth_1.setSessionCookie)(req, res, session.cookieValue);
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
exports.adminRouter.post('/logout', (req, res) => {
    const session = (0, auth_1.resolveSessionFromRequest)(req);
    if (session) {
        (0, auth_1.deleteSessionByTokenHash)(session.tokenHash);
    }
    (0, auth_1.clearSessionCookie)(req, res);
    const wantsJson = Boolean((req.headers.accept && req.headers.accept.includes('application/json')) ||
        req.is('application/json'));
    if (wantsJson) {
        res.status(200).json({ ok: true });
        return;
    }
    res.redirect(302, '/admin/login');
});
exports.adminRouter.get('/', auth_1.requireAdminHtml, (req, res) => {
    const username = req.adminUser?.username ?? 'admin';
    const csrfToken = req.adminSession?.csrfToken ?? '';
    if (viewExists('pages/admin.ejs')) {
        res.render('pages/admin', {
            title: 'Admin Dashboard | Insource',
            adminUser: { username },
            csrfToken,
            sections: (0, cmsService_1.getEditableSections)(),
            mediaAssets: (0, mediaService_1.listMediaAssets)(),
            builtinImages: (0, mediaService_1.listBuiltinImages)(),
            posts: (0, blogService_1.listAllPosts)(),
            leads: (0, leadService_1.listLeads)(),
            analytics: (0, analyticsService_1.getAnalyticsSummary)(30),
            settings: (0, settingsService_1.getSiteSettingsPublic)(),
        });
        return;
    }
    res.status(200).send(renderMinimalAdminShellHtml(username, csrfToken));
});
//# sourceMappingURL=admin.js.map