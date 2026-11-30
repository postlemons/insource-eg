# Insource E2E Test Infrastructure & Test Harness Specification

## 1. Overview & Architecture

The Insource B2B marketing platform end-to-end (E2E) testing suite provides deterministic, zero-bloat verification across all 11 functional, bilingual, motion, CMS, webhook, analytics, and accessibility tiers defined in `ORIGINAL_REQUEST.md` and `PROJECT.md`.

### Core Architectural Principles

1. **Managed Isolated Server Mode (Default)**:
   - `scripts/run-e2e-tests.ts` runs `npm run build`, allocates an ephemeral loopback port on `127.0.0.1`, creates temporary `DATA_DIR` (SQLite `insource.sqlite`) and `UPLOADS_DIR` directories under `os.tmpdir()`, and spawns an isolated `node dist/server.js` child process.
   - It exposes `restartServer()` and `resetData()` on `SuiteContext` so Tiers 6 and 9 deterministically verify real SQLite and `/uploads/*` persistence across full server restarts without touching any external dev server running on port `3000`.
   - All child processes and temporary directories are cleaned up in a guaranteed `finally` block.
2. **External Server Mode (`--external` or `BASE_URL=...`)**:
   - Non-restart tiers (`1`–`5`, `7`, `8`, `10`, `11`) can optionally run against an already-running server via `--external` or `BASE_URL=http://localhost:3000`. Requesting restart-dependent tiers (`6` or `9`) in external mode fails fast with an explicit message.
3. **Strict Loopback Network Isolation (Requirement R5)**:
   - Tier 10 binds a local Node `http.createServer` strictly to `127.0.0.1:0` (`http://127.0.0.1:<port>/hook`) to test automated lead webhook delivery, HTTP `500` failure surfacing, and manual retry—never sending test traffic to external third-party URLs.
   - All motion libraries (`anime.min.js`, `gsap.min.js`, `ScrollTrigger.min.js`, `lenis.min.js`) and Arabic webfonts (`.woff2`) are served locally from `public/`.
   - Tier 11 verifies optional Umami and GA4 `<script>` tag injection onto public pages (and exclusion from `/admin`) via raw HTML inspection (`HttpClient`) without firing outbound Chromium requests to third-party analytics domains.
4. **Native CDP v2 & Cookie-Jar `HttpClient`**:
   - `tests/e2e/cdp.ts` drives headless Chromium over native WebSockets, enabling `Runtime`, `Log`, `Page`, `Network`, and `DOM` to capture uncaught runtime exceptions, `console.error`, failed network requests, and same-origin `5xx`/asset `404` responses alongside form/file helpers (`waitForLoad`, `waitForSelector`, `fill`, `select`, `uploadFile`, `clearSession`).
   - `tests/e2e/httpClient.ts` provides a zero-dependency `node:http`/`node:https` client with cookie jar, non-redirecting `302` inspection, JSON helpers, and `multipart/form-data` upload support.

---

## 2. Admin Environment Setup & Credentials

- **Default Development Credentials** (configurable via `.env` or environment variables):
  - `ADMIN_USERNAME=admin`
  - `ADMIN_PASSWORD=insource-admin-2026` (or `ADMIN_PASSWORD_HASH` scrypt hash)
  - `SESSION_SECRET=<32+ byte secret>` (auto-generated into `<DATA_DIR>/.session-secret` in dev if omitted)
  - `DATA_DIR=./data` (SQLite `insource.sqlite`)
  - `UPLOADS_DIR=./public/uploads`

---

## 3. Test Suite Execution & CLI Commands

### Run Full E2E Test Suite (All Tiers 1–11, Managed Isolated Server)
```bash
npm run test:e2e
# or directly:
npx tsx scripts/run-e2e-tests.ts
```

### Run Specific Tiers or Verbose Mode
```bash
# Run specific tier(s)
npx tsx scripts/run-e2e-tests.ts --tier=6,7,8,9,10,11

# Verbose details per test case
npx tsx scripts/run-e2e-tests.ts --verbose

# Run non-restart tiers against an external server
npx tsx scripts/run-e2e-tests.ts --external --tier=1,2,3,4,5
```

---

## 4. Eleven-Tier Coverage Breakdown

- **Tier 1 (`tier1-routes.ts`)**: `npm run build` verification, HTTP `200` across all 26 extracted public routes, canonical/JSON-LD/`og:image` checks, and static/image/font asset integrity.
- **Tier 2 (`tier2-pillars.ts`)**: Four Pillars dual-image staggered showcase, interactive tabs, progress bar animation, hover pause, and `375px` mobile responsiveness.
- **Tier 3 (`tier3-industries.ts`)**: Distinct sector SVGs, `#95eb4b` sole accent discipline, desktop marquee pause-on-hover, and `375px` mobile 3-card + "Show more" toggle.
- **Tier 4 (`tier4-overflow-reduced-motion.ts`)**: 8-state EN viewport × theme overflow checks, `prefers-reduced-motion: reduce` auto-advance halt, and `insource-dark` ↔ `winter` token switching.
- **Tier 5 (`tier5-lead-gen-workflow.ts`)**: 7-stage Lead-Gen sticky scroll-stacking, pastel luminance `> 0.65`, navbar clearance, 8-state overflow, and reduced-motion `transform: none`.
- **Tier 6 (`tier6-blog.ts`)**: `/blog`, `/ar/blog`, and all 4 seeded `/blog/:slug` & `/ar/blog/:slug` articles (`BlogPosting` JSON-LD, category/search filter, dual themes, zero overflow), creating & publishing a bilingual post via `/admin`, `restartServer()` persistence verification, and draft/unpublish 404 gating.
- **Tier 7 (`tier7-bilingual-rtl.ts`)**: Desktop (`#insource-lang-toggle`) & mobile (`#insource-lang-toggle-mobile`) EN ↔ AR switching, open-redirect guard (`/lang/ar?redirect=//evil...`), Arabic RTL navigation/headings/pricing/contact form labels & placeholders, `hreflang`/`og:locale`/`/sitemap.xml`, and the **16-state overflow matrix** (`375/768/1024/1440` × `en/ar` × `insource-dark/winter`).
- **Tier 8 (`tier8-motion-graphics.ts`)**: Local vendored motion stack (`0` errors, `0` external CDNs), `1440px` GPU choreography across Hero, Metrics Staircase, Four Pillars, SLA S-curve + `scaleY` spine, Roadmap `scaleX`, Company Stack, and Blog `#blog-reading-progress` (`scaleX` + RTL origin), `375px` mobile coarse-pointer guardrails (no `Lenis`, no `blur()`), and `prefers-reduced-motion: reduce` visibility.
- **Tier 9 (`tier9-admin-cms.ts`)**: Unauthenticated `302`/`401` and CSRF `403` enforcement, invalid/valid `#admin-login-form` flows, editing EN & AR `home.hero` copy + valid PNG upload (`#admin-media-file-input`) + `homeHeroImage` assignment, public `/` & `/ar` verification, `restartServer()` persistence, and clean override reset.
- **Tier 10 (`tier10-contact-webhook.ts`)**: Local `127.0.0.1:0` mock HTTP webhook server, `/contact` (EN) & `/ar/contact` (AR) browser submissions, `/admin` Inbox locale/timestamp/status/`Synced` verification, `Replied`/`Archived` status persistence, status & Arabic search filters, UTF-8 BOM CSV export, and mock HTTP `500` `Failed` surfacing + manual `[data-lead-retry-btn]` recovery.
- **Tier 11 (`tier11-analytics.ts`)**: Real EN/AR pageview + `/contact` conversion delta verification in `#admin-tab-analytics` (total views, EN/AR split %, top pages, conversions), optional Umami & GA4 tag injection on public HTML (and exclusion from `/admin`), and clean tag removal when cleared.

---

## 5. Directory Layout

```
tests/e2e/
├── cdp.ts                            # Headless Chromium CDP v2 client & error/form/upload helpers
├── httpClient.ts                     # Zero-dep HTTP client (cookie jar, 302 inspection, multipart)
├── types.ts                          # SuiteContext, CapturedBrowserError & result types
├── tier1-routes.ts                   # Tier 1: Build, 26 Extracted Routes, SEO & Assets
├── tier2-pillars.ts                  # Tier 2: Four Pillars Showcase
├── tier3-industries.ts               # Tier 3: Industries SVGs & Marquee/Mobile Toggle
├── tier4-overflow-reduced-motion.ts  # Tier 4: EN Overflow, Reduced Motion & Themes
├── tier5-lead-gen-workflow.ts        # Tier 5: 7-Stage Lead Gen Sticky Scroll-Stacking
├── tier6-blog.ts                     # Tier 6: Bilingual Blog & Restart Persistence
├── tier7-bilingual-rtl.ts            # Tier 7: EN/AR RTL Switching & 16-State Overflow Matrix
├── tier8-motion-graphics.ts          # Tier 8: GPU Motion Choreography & Mobile/Reduced Motion
├── tier9-admin-cms.ts                # Tier 9: Protected /admin CMS, Media Upload & Restart Persistence
├── tier10-contact-webhook.ts         # Tier 10: Contact Inbox, CSV Export & Local Mock Webhook Sync
└── tier11-analytics.ts               # Tier 11: Built-In Analytics & Umami/GA4 Tag Injection

scripts/
└── run-e2e-tests.ts                  # Managed isolated server & 11-tier E2E CLI runner
```
