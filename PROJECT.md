# Project: Insource Bilingual (EN/AR RTL), Blog, Motion Graphics & Admin Platform Upgrade

> Preserves all completed work from prior milestones (Four Pillars shelf carousel, Scroll-Stacking Lead Gen Engine with 7 pastel stages, Trust Metrics Staircase, Minimalist Split-Ledger Quality SLA, and dual `insource-dark` / `winter` themes with `#95eb4b` as the sole brand accent).

## Architecture
- **Runtime**: Node.js `v26.10.0` (built-in `node:sqlite` `DatabaseSync`, `node:crypto`, `fetch`), TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Express `5.3.0`, EJS `7.0.2`. Zero new external npm dependencies required.
- **Persistence**: SQLite (`<DATA_DIR>/insource.sqlite`, default `<repo>/data/insource.sqlite`, WAL mode, `busy_timeout = 5000`) + uploaded media in `<UPLOADS_DIR>` (default `<repo>/public/uploads/`, served at `/uploads/*`). Supports env overrides `PORT`, `HOST`, `DATA_DIR`, `UPLOADS_DIR`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`.
- **Bilingual EN/AR & SEO**:
  - English (`lang="en"`, `dir="ltr"`) served at unprefixed canonical paths (`/`, `/services`, `/services/:slug`, `/industries`, `/industries/:slug`, `/pricing`, `/contact`, `/blog`, `/blog/:slug`).
  - Arabic (`lang="ar"`, `dir="rtl"`) served at `/ar` and `/ar/...` equivalents, plus `/lang/:locale` switcher setting `insource_lang` cookie and redirecting safely to the localized counterpart.
  - Every public page emits `hreflang="en"`, `hreflang="ar"`, `hreflang="x-default"`, localized `<link rel="canonical">`, `og:locale` (`en_US` / `ar_EG`), and dynamic `/sitemap.xml` includes EN + AR routes and published blog posts.
- **Styling & Dual Themes**: Tailwind CSS v4 + daisyUI 5 (`src/styles/input.css` → `public/css/style.css?v=22`).
  - `insource-dark` (`default: true`, `#0b110e` base) and `winter` (`#fbfcfb` base).
  - `#95eb4b` is strictly the ONLY brand accent color (no `#2563eb` or multi-color icon leaks; use `text-[#233927] dark:text-[#95eb4b]` for small light-mode accent text).
  - Fonts: `InsourceLogo` (`.brand-wordmark`), `Manrope` + `Source Serif 4` for EN, and `IBM Plex Sans Arabic` + `Noto Naskh Arabic` (with clean RTL rules: `text-transform: none`, `letter-spacing: 0`, `line-height >= 1.28`) for AR.
- **Motion Graphics (`public/js/animations.js?v=13`)**:
  - Local vendored libraries under `/js/vendor/` (`anime.min.js`, `gsap.min.js`, `ScrollTrigger.min.js`, `lenis.min.js`) so zero external CDN network failures occur.
  - Strictly GPU-composited properties (`transform`, `opacity`, SVG `stroke-dashoffset`), coarse-pointer `Lenis` bypass, mobile `<768px` blur removal, full RTL mirroring, and strict `prefers-reduced-motion: reduce` compliance.
- **Verification**: Headless Chromium via CDP (`tests/e2e/cdp.ts`, `scripts/run-e2e-tests.ts`) supporting managed isolated child-server mode (`PORT=0`/ephemeral, temp `DATA_DIR` & `UPLOADS_DIR`, `restartServer()`, local `127.0.0.1:0` mock HTTP webhook) plus `--external` mode.

---

## Feature Inventory

Every requirement from `ORIGINAL_REQUEST.md` (`## 2026-11-30T11:06:57Z`) and the 3 Survey reports is assigned to a milestone below:

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| F1 | SQLite Persistence & Config | `node:sqlite` (`DatabaseSync`) schema (`admin_sessions`, `site_settings`, `cms_overrides`, `media_assets`, `blog_posts`, `contact_leads`, `analytics_events`) with `DATA_DIR`, `UPLOADS_DIR`, `PORT`, and admin env config; survives server restarts. | M1 | Survey 1, R4 |
| F2 | Admin Auth, Sessions & Security | `/admin/login`, `/admin/logout`, `scrypt`+`timingSafeEqual`, SQLite-backed `HttpOnly` sessions + CSRF tokens, login rate-limiting, `302` redirect on HTML `/admin*`, `401`/`403` JSON on `/api/admin/*`, `robots.txt` disallowing `/admin` & `/api/admin`, documented credentials. | M1 | Survey 1, R4 |
| F3 | Bilingual Routing, i18n & SEO | EN (`/...`) & AR (`/ar/...`) routing, `/lang/:locale` switcher, complete `i18n-ar.ts` + unified EN dictionaries (including inline EJS sections), `hreflang`, `canonical`, `og:locale`, dynamic `/sitemap.xml`. | M1, M2 | Survey 1 & 2, R3 |
| F4 | Blog Backend & Seeded Articles | Seeded bilingual EN/AR B2B operational articles (anti-AI-slop), `/blog`, `/blog/:slug`, `/ar/blog`, `/ar/blog/:slug`, safe HTML-escaping Markdown renderer, `BlogPosting` JSON-LD, `/api/admin/posts` CRUD. | M1 | Survey 1 & 2, R1 |
| F5 | CMS Overrides & Media Upload | `cmsService` deep-merging SQLite `cms_overrides` over base EN/AR content; magic-byte validated PNG/JPEG/WebP/GIF uploads (`<=5MB`, zero SVG/HTML XSS) stored in `UPLOADS_DIR` (`/uploads/*`) + `/api/admin/content` & `/api/admin/media`. | M1 | Survey 1, R4 |
| F6 | Contact Inbox & Webhook Sync | Persistent `contact_leads` (`New`/`Replied`/`Archived`, notes, filters), formula-escaped UTF-8 BOM CSV export, configurable `http://`/`https://` webhook URL, inline 3s-bounded `fetch` sync recording `synced`/`failed`/status/error, manual retry & test webhook endpoint. | M1 | Survey 1, R4, R5 |
| F7 | Privacy Analytics & Tag Injection | Built-in `analytics_events` tracking pageviews, EN/AR split, top pages, and contact conversions (`/api/admin/analytics`); optional Umami & GA4 IDs injected onto public pages only. | M1, M2 | Survey 1, R4 |
| F8 | Public Bilingual & RTL Views | `head.ejs` (`lang`, `dir`, `hreflang`, Arabic fonts, optional Umami/GA4), `navbar.ejs` & `footer.ejs` (Blog link, EN/AR toggle, logical classes, unified accents), all public pages & partials localized + RTL mirrored, `#2563eb` purged, `winter` contrast fixed, zero overflow across 375/768/1024/1440px. | M2 | Survey 2, R1, R3 |
| F9 | Editorial Blog Views | `views/pages/blog.ejs` & `views/pages/blog-detail.ejs`: anti-AI-slop editorial layout matching `home.ejs`, dual themes, category filter, featured dispatch, `<68ch` measure, sticky `scaleX` reading progress bar, related posts. | M2 | Survey 2, R1 |
| F10 | Peak Mobile Motion & RTL CSS/JS | Vendor local motion libs (`/js/vendor/*`); GPU-composited motion across Hero, Metrics Staircase, Four Pillars, SLA-to-Lead-Gen (S-curve draw-in + `scaleY`), Roadmap (`scaleX`), Company Cards, Blog; mobile 60fps (no mobile blur/Lenis on touch); RTL JS/CSS mirroring; strict `prefers-reduced-motion: reduce`. | M3 | Survey 2 & 3, R2, R3 |
| F11 | Non-Technical `/admin` Dashboard UI | Sleek daisyUI 5 `/admin/login` & `/admin` (`Overview & Analytics`, `Site Copy & Media EN/AR`, `Blog Manager EN/AR`, `Contact Inbox & Sheet Sync`) with zero raw code/JSON exposure. | M4 | Survey 2, R4 |
| F12 | Managed E2E Harness & CDP Upgrades | Upgrade `tests/e2e/cdp.ts` (console/page/network error capture, form/upload/session helpers) + `tests/e2e/httpClient.ts` + managed child-server/temp-`DATA_DIR`/`restartServer()` in `scripts/run-e2e-tests.ts`. | E2E-Track | Survey 3, R5 |
| F13 | Automated E2E Tiers 6–11 | `tier6-blog.ts` (Blog + restart), `tier7-bilingual-rtl.ts` (EN/AR + 16-state overflow matrix), `tier8-motion-graphics.ts` (GPU motion + reduced motion + 0 errors), `tier9-admin-cms.ts` (auth + copy/image persistence across restart), `tier10-contact-webhook.ts` (Inbox + CSV + local `127.0.0.1:0` mock webhook sync/fail/retry), `tier11-analytics.ts` (metrics + Umami/GA4). | E2E-Track | Survey 3, R1–R5 |
| F14 | Final Build, Full E2E & Tier 5 Hardening | `npm run build` exits 0; `npx tsx scripts/run-e2e-tests.ts` passes Tiers 1–11 (0 failures); Tier 5 adversarial coverage hardening & independent visual verification at 375px & 1440px in dark/light & EN/AR. | Final | Acceptance Criteria |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Backend Persistence, Auth, i18n, Blog, CMS, Inbox/Webhook & Analytics APIs | Implement `src/db/`, `src/types/`, `src/middleware/`, `src/services/`, `src/data/`, `src/routes/`, `src/utils/dataParser.ts`, `src/server.ts`, `.env.example`, `.gitignore`, and `public/robots.txt`. | none | **DONE** (Iter 2 Gate PASS: 2x Reviewer APPROVE, 2x Challenger APPROVE, Forensic Auditor CLEAN, `npm run build` exit 0, 109/109 Tiers 1–5) |
| M2 | Public Bilingual EN/AR RTL Views, Editorial Blog & Visual Contrast Purity | Update `views/partials/*`, all public `views/pages/*`, `src/utils/industryCards.ts`, and create `views/pages/blog.ejs` & `views/pages/blog-detail.ejs`. | M1 (DONE) | IN_PROGRESS |
| M3 | Peak Mobile-Friendly Motion Graphics, Vendored Libs & RTL CSS/JS | Vendor `/js/vendor/*`, update `src/styles/input.css` & `public/js/animations.js` for GPU motion, RTL mirroring, mobile 60fps, and `prefers-reduced-motion`. | M1 (DONE) | IN_PROGRESS |
| M4 | Non-Technical `/admin` Dashboard UI & Client Controller | Create `views/pages/admin-login.ejs`, `views/pages/admin.ejs`, `views/partials/admin-*.ejs`, and `public/js/admin.js`. | M1 (DONE) | PLANNED |
| E2E-Track | Managed E2E Harness, CDP Upgrades & Automated Tiers 6–11 | Upgrade `tests/e2e/cdp.ts`, `scripts/run-e2e-tests.ts`, `package.json`, add `tests/e2e/httpClient.ts` & `tests/e2e/tier6..11*.ts`. | none (uses locked Interface Contracts) | PLANNED |
| Final | Phase 1: Full E2E Suite Pass (Tiers 1–11) + Phase 2: Adversarial Hardening | Verify `npm run build` exits 0, `npx tsx scripts/run-e2e-tests.ts` passes 100%, run Tier 5 adversarial hardening + visual verification across EN/AR & dark/light at 375/1440px. | M1, M2, M3, M4, E2E-Track | PLANNED |

---

## Interface Contracts

### 1. Environment & Managed Server Contract (`src/server.ts` & `src/db/database.ts`)
- `PORT` (default `3000`, supports `0`), `HOST` (default `0.0.0.0`)
- `DATA_DIR` (default `path.resolve(process.cwd(), 'data')`) -> stores `insource.sqlite` and `.session-secret`
- `UPLOADS_DIR` (default `path.resolve(process.cwd(), 'public/uploads')`) -> served via `app.use('/uploads', express.static(UPLOADS_DIR))`
- `ADMIN_USERNAME` (default `'admin'`), `ADMIN_PASSWORD` (dev default `'insource-admin-2026'`), `ADMIN_PASSWORD_HASH` (optional scrypt hash; fail-closed if malformed), `SESSION_SECRET` (optional; persisted to `<DATA_DIR>/.session-secret` if unset)
- `GET /health` -> `200 { ok: true }`

### 2. Locale, SEO & Template Locals Contract (`res.locals`)
Every public render receives:
- `locale`: `'en' | 'ar'`
- `dir`: `'ltr' | 'rtl'`
- `isRtl`: `boolean`
- `currentPath`: unprefixed canonical path (e.g. `'/'`, `'/blog'`, `'/contact'`)
- `localizedPath`: actual localized path (e.g. `'/'` or `'/ar'`, `'/blog'` or `'/ar/blog'`)
- `localePrefix`: `''` (for `en`) or `'/ar'` (for `ar`)
- `switchLocaleUrl`: `'/lang/ar?redirect=...'` or `'/lang/en?redirect=...'`
- `enUrl` / `arUrl`: full URLs or paths for `hreflang` alternates
- `seo`: `{ title, description, canonical, ogTitle, ogDescription, ogImage, twitterImage, ogLocale, ogLocaleAlternate, enCanonical, arCanonical, jsonLd }`
- `safeJson`: `(value: unknown) => string` (HTML-script-safe JSON serializer escaping `<`, `>`, `&`, `\u2028`, `\u2029`; M2 MUST use `<%- safeJson(schemaObj) %>` in `views/partials/head.ejs`)
- `navLinks`: `NavLink[]` (header links, localized for `locale`, including Blog `/blog` or `/ar/blog`)
- `footerLinks`: `NavLink[]` (footer links, localized for `locale`)
- `footerData`: localized footer copy, CTA button, contact info, address
- `ui`: localized UI dictionary (`navbar`, `megaMenu`, `hero`, `metrics`, `pillars`, `industries`, `sla`, `leadGen`, `roadmap`, `company`, `services`, `pricing`, `contact`, `blog`, `detail`, `error404`, `footer`, `head`) merged with SQLite `cms_overrides` and `media.slots`
- `analyticsConfig`: `{ umamiWebsiteId: string, umamiScriptUrl: string, ga4MeasurementId: string }` (populated on public pages only; forced empty on `/admin*`; injected in `views/partials/head.ejs` ONLY on public pages when non-empty)
- `adminUser` / `csrfToken`: provided on `/admin` routes

### 3. Public & Blog Routes
- `GET /`, `/ar` -> `views/pages/home` (also passes `latestPosts`: up to 3 published posts)
- `GET /services`, `/ar/services` -> `views/pages/services-hub`
- `GET /services/:slug`, `/ar/services/:slug` -> `views/pages/detail` (or `404`)
- `GET /industries`, `/ar/industries` -> `views/pages/industries-hub`
- `GET /industries/:slug`, `/ar/industries/:slug` -> `views/pages/detail` (or `404`)
- `GET /pricing`, `/ar/pricing` -> `views/pages/pricing` (M2 MUST use stable slug IDs `starter`/`growth`/`enterprise` rather than `tier.name.toLowerCase()` for `#tier-*` anchors)
- `GET /contact`, `/ar/contact` -> `views/pages/contact`
- `POST /contact`, `POST /ar/contact` -> validates `{ fullName, email, company, phone, focusArea, monthlyVolume?, message?, locale? }`, saves to `contact_leads`, records `conversion` in `analytics_events`, awaits webhook sync with `3000ms` timeout (allows `http://` & `https://`), returns HTTP `200` `{ ok: true, message, submission: { referenceId, fullName, webhookStatus } }` (or renders `contact` page if HTML form submit)
- `GET /blog`, `/ar/blog` -> `views/pages/blog` (supports `?category=` & `?q=`)
- `GET /blog/:slug`, `/ar/blog/:slug` -> `views/pages/blog-detail` (or `404`)
- `GET /lang/:locale` -> sets `insource_lang` cookie (`en` | `ar`) and `302` redirects safely to `?redirect=` (relative-path open-redirect guarded)
- `GET /sitemap.xml` -> dynamic XML with EN + AR public routes + published blog posts
- `GET /robots.txt` -> allows `/`, disallows `/admin`, `/api/admin`, `/dashboard`

### 4. Protected `/admin` & `/api/admin/*` Contract
- Unauthenticated HTML `/admin` (except `/admin/login`) -> `302` redirect to `/admin/login`
- Unauthenticated `/api/admin/*` -> `401 { ok: false, error: 'Unauthorized' }` (NEVER `302`)
- Write endpoints (`POST`, `PUT`, `PATCH`, `DELETE` under `/api/admin/*`) verify session cookie AND `x-csrf-token` header (or `_csrf` body field) -> `403 { ok: false, error: 'Invalid CSRF token' }` on mismatch.
- `GET /admin/login`, `POST /admin/login` (rate-limited, verifies credentials, sets `HttpOnly`, `SameSite=Lax` cookie, `302` to `/admin` for form or `200 { ok: true }` for JSON), `POST /admin/logout`
- `GET /admin` -> renders `views/pages/admin.ejs`
- `GET /api/admin/session` -> `{ ok: true, user: { username }, csrfToken }`
- `GET /api/admin/content` -> `{ ok: true, sections: [...] }` (EN + AR structured sections)
- `PUT /api/admin/content/:sectionKey` -> body `{ en: Record<string, unknown>, ar: Record<string, unknown> }` -> saves overrides to `cms_overrides`
- `DELETE /api/admin/content/:sectionKey` -> resets overrides
- `GET /api/admin/media`, `POST /api/admin/media` (accepts `multipart/form-data` field `file` + optional `altEn`/`altAr` OR JSON `{ filename, mimeType, dataBase64, altEn, altAr }`; validates PNG/JPEG/WebP/GIF magic bytes <= 5MB; returns `201 { ok: true, asset }`), `DELETE /api/admin/media/:id`
- `GET /api/admin/posts`, `POST /api/admin/posts`, `PUT /api/admin/posts/:id`, `DELETE /api/admin/posts/:id` -> post fields `{ slug, status, categoryEn, categoryAr, titleEn, titleAr, excerptEn, excerptAr, bodyEn, bodyAr, featuredImage, featuredImageAltEn, featuredImageAltAr, authorName, readingTimeMin, seoTitleEn, seoTitleAr, seoDescEn, seoDescAr }`
- `GET /api/admin/leads` (`?status=&locale=&webhookStatus=&q=`), `PATCH /api/admin/leads/:id` (`{ status, adminNotes }`), `POST /api/admin/leads/:id/retry-sync`, `GET /api/admin/leads/export.csv` (UTF-8 BOM, RFC-4180, formula-injection-escaped)
- `GET /api/admin/analytics` -> `{ ok: true, totals: { pageviews, conversions, conversionRate, enViews, arViews }, localeSplit: { enPct, arPct }, topPages: [...], dailySeries: [...] }`
- `GET /api/admin/settings`, `PUT /api/admin/settings` (`{ webhookUrl, webhookSecret, umamiWebsiteId, umamiScriptUrl, ga4MeasurementId }`), `POST /api/admin/settings/test-webhook`

### 5. Protected DOM IDs, Motion & Vendor Contract (Preserving Tiers 1–5 + Enabling Tiers 6–11)
- **Existing Tier 1–5 Contracts (MUST PRESERVE)**:
  - `<link rel="stylesheet" href="/css/style.css?v=22">` & `<script src="/js/animations.js?v=13" defer></script>` in `views/partials/head.ejs`
  - `#trust-metrics-bar` (4 `.stat-counter` staircase cards), `#pillars-auto-drawer` (`#left-card-frame`, `#right-card-frame`, `#steps-container`, `.step-row[data-index]`, `#pillars-progress-bar` updating `style.width` cleanly, `#pillars-btn-prev`, `#pillars-btn-next`, `#pillars-slide-counter`), `#industries-marquee-container`, `.industries-marquee-track`, `#industries-mobile-container`, `#industries-toggle-btn`, `#leadgen-workflow-stage`, `#stage-01`..`#stage-07`, `#insource-navbar-bar`, `#implementation-roadmap`, `#company-cards-stack`.
  - Default `/` (EN) retains `'TAILORED FRAMEWORKS'` / `'HIGH-GROWTH SECTORS'` / `'INDUSTRIES'` text for Tier 3 lookup.
- **Vendored Local Motion Libraries (`public/js/vendor/`)**:
  - `/js/vendor/anime.min.js`
  - `/js/vendor/gsap.min.js`
  - `/js/vendor/ScrollTrigger.min.js`
  - `/js/vendor/lenis.min.js`
- **New DOM Selectors for Tiers 6–11**:
  - Navbar language toggle: `#insource-lang-toggle` (desktop) & `#insource-lang-toggle-mobile` (mobile)
  - Blog: `#blog-category-filter`, `.blog-dispatch-card`, `#blog-reading-progress` (on `/blog/:slug`, uses `transform: scaleX(...)`)
  - Motion hooks: `.hero-h1`, `#trust-metrics-bar`, `#pillars-auto-drawer`, `#sla-connector-svg`, `.sla-connector-path`, `.pipeline-progress-line` (`scaleY`), `.roadmap-progress-line` (`scaleX`), `#company-cards-stack`, `.blog-dispatch-card`
  - Contact form hooks: `#insource-contact-form` (`action="<%= localePrefix %>/contact"`, `data-locale="<%= locale %>"`, localized `data-confirm-*` attributes if needed)
  - Admin UI selectors: `#admin-login-form`, `#admin-login-error`, `#admin-nav`, `[data-admin-tab]`, `#admin-tab-analytics`, `#admin-tab-content`, `#admin-tab-blog`, `#admin-tab-inbox`, `#admin-toast`, `#admin-logout-form`, `[data-cms-section]`, `[data-cms-field]`, `#admin-media-file-input`, `#admin-save-content-btn`, `#admin-new-post-btn`, `#admin-blog-form`, `#admin-save-post-btn`, `[data-post-id]`, `#inbox-search-input`, `#inbox-status-filter`, `#inbox-locale-filter`, `#export-csv-btn`, `[data-lead-id]`, `[data-lead-status-select]`, `[data-lead-retry-btn]`, `#webhook-url-input`, `#webhook-secret-input`, `#save-settings-btn`, `#test-webhook-btn`, `#umami-id-input`, `#umami-url-input`, `#ga4-id-input`, `#save-tracking-btn`

---

## Code Layout & Write Boundaries

- **M1 (Backend)**: `src/db/*`, `src/types/*`, `src/middleware/*`, `src/services/*`, `src/data/i18n-en.ts`, `src/data/i18n-ar.ts`, `src/data/blog-seed.ts`, `src/routes/*`, `src/utils/dataParser.ts`, `src/server.ts`, `.env.example`, `.gitignore`, `public/robots.txt`
- **M2 (Public Views & Blog)**: `views/partials/*` (excluding `admin-*.ejs`), `views/pages/home.ejs`, `views/pages/services-hub.ejs`, `views/pages/industries-hub.ejs`, `views/pages/pricing.ejs`, `views/pages/contact.ejs`, `views/pages/detail.ejs`, `views/pages/404.ejs`, `views/pages/blog.ejs`, `views/pages/blog-detail.ejs`, `src/utils/industryCards.ts`
- **M3 (Motion Graphics & RTL CSS/JS)**: `public/js/vendor/*`, `src/styles/input.css`, `public/js/animations.js`
- **M4 (Admin UI)**: `views/pages/admin-login.ejs`, `views/pages/admin.ejs`, `views/partials/admin-*.ejs`, `public/js/admin.js`
- **E2E-Track**: `tests/e2e/cdp.ts`, `tests/e2e/httpClient.ts`, `tests/e2e/types.ts`, `tests/e2e/tier6-blog.ts`, `tests/e2e/tier7-bilingual-rtl.ts`, `tests/e2e/tier8-motion-graphics.ts`, `tests/e2e/tier9-admin-cms.ts`, `tests/e2e/tier10-contact-webhook.ts`, `tests/e2e/tier11-analytics.ts`, `scripts/run-e2e-tests.ts`, `package.json` (`test:e2e` script)
