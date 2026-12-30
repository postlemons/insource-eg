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
const securityService_1 = require("../services/securityService");
const settingsService_1 = require("../services/settingsService");
const webhookProviderService_1 = require("../services/webhookProviderService");
const adminVisuals_1 = require("../utils/adminVisuals");
const builtinImages_1 = require("../utils/builtinImages");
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
  <title>Insource Analytics &amp; Operations Login</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#0b110e;color:#f8fafc;display:grid;place-items:center;min-height:100vh;margin:0;">
  <main style="width:100%;max-width:400px;padding:2rem;border:1px solid rgba(255,255,255,0.15);border-radius:16px;background:#111914;">
    <h1>Insource Operations</h1>
    ${errBanner}
    <form id="admin-login-form" action="${auth_1.ADMIN_LOGIN_PATH}" method="POST">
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
function renderMinimalAdminShellHtml(username, csrfToken, nonce) {
    return `<!DOCTYPE html>
<html lang="en" data-theme="insource-dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="${(0, blogService_1.escapeHtml)(csrfToken)}">
  <title>Insource Analytics &amp; Management Console</title>
</head>
<body style="font-family:system-ui,sans-serif;background:#0b110e;color:#f8fafc;margin:0;padding:2rem;">
  <header id="admin-nav" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;">
    <h1>Insource Analytics &amp; Management — ${(0, blogService_1.escapeHtml)(username)}</h1>
    <form action="${auth_1.ADMIN_BASE_PATH}/logout" method="POST">
      <button type="submit">Logout</button>
    </form>
  </header>
  <main>
    <section id="admin-tab-analytics">Analytics</section>
    <section id="admin-tab-traffic">Traffic</section>
    <section id="admin-tab-alerts">Alerts</section>
    <section id="admin-tab-content">Content</section>
    <section id="admin-tab-blog">Blog Manager</section>
    <section id="admin-tab-inbox">Contact Inbox &amp; Webhook</section>
    <section id="admin-tab-integrations">Integrations</section>
  </main>
  <script nonce="${(0, blogService_1.escapeHtml)(nonce)}">window.__INSOURCE_CSRF__ = ${(0, blogService_1.safeJsonForHtmlScript)(csrfToken)};</script>
</body>
</html>`;
}
exports.adminRouter = express_1.default.Router();
exports.adminRouter.use(auth_1.adminSecurityHeaders);
exports.adminRouter.get('/login', async (req, res) => {
    const existing = await (0, auth_1.resolveSessionFromRequest)(req);
    if (existing) {
        res.redirect(302, auth_1.ADMIN_BASE_PATH);
        return;
    }
    if (viewExists('pages/admin-login.ejs')) {
        res.render('pages/admin-login', {
            title: 'Analytics & Management Login | Insource',
            errorMessage: null,
            adminBasePath: auth_1.ADMIN_BASE_PATH,
        });
        return;
    }
    res.status(200).send(renderMinimalAdminLoginHtml(null));
});
exports.adminRouter.post('/login', auth_1.loginRateLimitMiddleware, async (req, res) => {
    const body = (req.body ?? {});
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawClientFp = body._clientFp;
    const wantsJson = Boolean((req.headers.accept && req.headers.accept.includes('application/json')) ||
        req.is('application/json'));
    const clientIp = (0, securityService_1.getRequestClientIp)(req);
    if (!(0, auth_1.verifyAdminCredentials)(username, password)) {
        (0, auth_1.recordFailedLogin)(clientIp);
        const failureOutcome = await (0, securityService_1.recordLoginFailureAndMaybeBlock)(req, username, rawClientFp);
        if (failureOutcome.blocked) {
            const mins = Math.max(1, Math.ceil(failureOutcome.retryAfterSec / 60));
            const lockMsg = `Too many failed login attempts (${failureOutcome.attemptCount}/${failureOutcome.maxAttempts}). IP ${clientIp} has been temporarily blocked for ~${mins} min.`;
            res.setHeader('Retry-After', String(failureOutcome.retryAfterSec));
            if (wantsJson) {
                res.status(429).json({
                    ok: false,
                    error: lockMsg,
                    code: 'IP_BLOCKED',
                    retryAfterSec: failureOutcome.retryAfterSec,
                    blockedUntil: failureOutcome.blockedUntil,
                });
                return;
            }
            if (viewExists('pages/admin-login.ejs')) {
                res.status(429).render('pages/admin-login', {
                    title: 'Analytics & Management Login | Insource',
                    errorMessage: lockMsg,
                    adminBasePath: auth_1.ADMIN_BASE_PATH,
                });
                return;
            }
            res.status(429).send(renderMinimalAdminLoginHtml(lockMsg));
            return;
        }
        const remaining = Math.max(0, failureOutcome.maxAttempts - failureOutcome.attemptCount);
        const errMsg = remaining <= 2 && remaining > 0
            ? `Invalid username or password (${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} left before temporary IP block).`
            : 'Invalid username or password.';
        if (wantsJson) {
            res.status(401).json({ ok: false, error: errMsg, code: 'INVALID_CREDENTIALS' });
            return;
        }
        if (viewExists('pages/admin-login.ejs')) {
            res.status(401).render('pages/admin-login', {
                title: 'Analytics & Management Login | Insource',
                errorMessage: errMsg,
                adminBasePath: auth_1.ADMIN_BASE_PATH,
            });
            return;
        }
        res.status(401).send(renderMinimalAdminLoginHtml(errMsg));
        return;
    }
    (0, auth_1.clearFailedLogins)(clientIp);
    await (0, securityService_1.recordLoginSuccess)(req, username, rawClientFp).catch((err) => {
        console.error('[security] Failed to record login success alert:', err);
    });
    const session = await (0, auth_1.createAdminSession)(username);
    (0, auth_1.setSessionCookie)(req, res, session.cookieValue);
    if (wantsJson) {
        res.status(200).json({
            ok: true,
            user: { username: session.username },
            csrfToken: session.csrfToken,
        });
        return;
    }
    res.redirect(302, auth_1.ADMIN_BASE_PATH);
});
exports.adminRouter.post('/logout', async (req, res) => {
    const session = await (0, auth_1.resolveSessionFromRequest)(req);
    if (session) {
        await (0, auth_1.deleteSessionByTokenHash)(session.tokenHash);
    }
    (0, auth_1.clearSessionCookie)(req, res);
    const wantsJson = Boolean((req.headers.accept && req.headers.accept.includes('application/json')) ||
        req.is('application/json'));
    if (wantsJson) {
        res.status(200).json({ ok: true });
        return;
    }
    res.redirect(302, auth_1.ADMIN_LOGIN_PATH);
});
exports.adminRouter.get('/', auth_1.requireAdminHtml, async (req, res) => {
    const username = req.adminUser?.username ?? 'admin';
    const csrfToken = req.adminSession?.csrfToken ?? '';
    if (viewExists('pages/admin.ejs')) {
        const [sections, posts, leads, analytics, settings, webhookChannels, securityAlerts, traffic] = await Promise.all([
            (0, cmsService_1.getEditableSections)(),
            (0, blogService_1.listAllPosts)(),
            (0, leadService_1.listLeads)(),
            (0, analyticsService_1.getAnalyticsSummary)(30),
            (0, settingsService_1.getSiteSettingsPublic)(),
            (0, webhookProviderService_1.listWebhookChannels)(),
            (0, securityService_1.querySecurityAlerts)({ range: '30d', page: 1, limit: 25 }),
            (0, analyticsService_1.queryTrafficInspector)({ range: '30d', page: 1, limit: 25 }),
        ]);
        res.render('pages/admin', {
            title: 'Analytics & Management Console | Insource',
            adminUser: { username },
            csrfToken,
            adminBasePath: auth_1.ADMIN_BASE_PATH,
            sections,
            builtinImages: (0, builtinImages_1.listBuiltinImages)(),
            posts,
            leads,
            analytics,
            settings,
            webhookChannels,
            securityAlerts,
            traffic,
            currentClientIp: (0, securityService_1.getRequestClientIp)(req),
            visuals: {
                countryFlag: adminVisuals_1.renderCountryFlagSvg,
                platformIcon: adminVisuals_1.renderPlatformIconSvg,
                browserIcon: adminVisuals_1.renderBrowserIconSvg,
                osIcon: adminVisuals_1.renderOsIconSvg,
                deviceIcon: adminVisuals_1.renderDeviceIconSvg,
                routeIcon: adminVisuals_1.renderRouteIconSvg,
                riskMeter: adminVisuals_1.renderRiskMeterHtml,
            },
        });
        return;
    }
    const nonce = typeof res.locals.cspNonce === 'string' ? res.locals.cspNonce : '';
    res.status(200).send(renderMinimalAdminShellHtml(username, csrfToken, nonce));
});
//# sourceMappingURL=admin.js.map