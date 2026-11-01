# Comprehensive Technical Survey: Infrastructure, Themes, Routes, and Styling
**Explorer 3 Survey Report**
**Target Application**: Insource Marketing Site (`insource-eg`)
**Timestamp**: 2026-10-31T02:08:00Z

---

## 1. Executive Summary

This report documents the architectural, infrastructure, routing, thematic, and verification findings for the Insource homepage upgrade.
All investigation was performed read-only against the active repository and live development environment (`http://localhost:3000`).

Key conclusions:
1. **Build & Tooling**: `npm run build` runs `npm run build:css && tsc` using Tailwind CSS v4.3.3 (`@tailwindcss/cli`) and daisyUI 5.7.50. The build completes cleanly in ~620ms and exits with code 0.
2. **Dev Server**: Express 5 is running via `tsx watch src/server.ts` listening on `http://localhost:3000`.
3. **Route Coverage**: Exactly 28 application HTML routes exist (7 hub/landing routes, 9 `/services/*` detail routes, 12 `/industries/*` detail routes). All 28 routes return HTTP 200 and pass automated SEO / canonical / JSON-LD verification via `scripts/verify-routes.ts`.
4. **Cache Busting**: `views/partials/head.ejs` line 93 links `/css/style.css?v=17` and line 117 links `/js/animations.js?v=9`. Any stylesheet modification requires bumping `?v=17` (e.g. to `?v=18`), and JS changes require bumping `?v=9` (e.g. to `?v=10`).
5. **Tailwind v4 & daisyUI 5 Theme Binding**: Tailwind CSS v4 is configured CSS-first in `src/styles/input.css`. The `dark:` variant is bound to `[data-theme=insource-dark]` via `@custom-variant dark`. Two daisyUI themes are defined: `insource-dark` (default) and `winter` (light). The brand accent `#95eb4b` is the sole allowed accent color in both themes.
6. **Overflow & Accessibility**: Verification via headless Chromium evaluated `document.documentElement.scrollWidth <= window.innerWidth` at 1440px (1425px <= 1440px) and 375px (375px <= 375px). Guardrails must be enforced on the new shelf carousel and continuous strip containers (`overflow-hidden` / `overflow-x-clip`) to prevent overflow. `prefers-reduced-motion: reduce` must be integrated into `initServicePillarShowcase()` and the new continuous strip to halt forced auto-motion.

---

## 2. Package.json, Build Scripts & Dev Server Inspection

### 2.1 Package Configuration (`package.json`)
The application is a Node.js / TypeScript CommonJS Express web application.

```json
{
  "name": "insource-eg",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "build:css": "tailwindcss -i ./src/styles/input.css -o ./public/css/style.css --minify",
    "watch:css": "tailwindcss -i ./src/styles/input.css -o ./public/css/style.css --watch",
    "dev:server": "tsx watch src/server.ts",
    "dev": "run-p watch:css dev:server",
    "build": "npm run build:css && tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "ejs": "^7.0.2",
    "express": "^5.3.0"
  },
  "devDependencies": {
    "@tailwindcss/cli": "^4.3.3",
    "@types/ejs": "^3.1.5",
    "@types/express": "^5.0.6",
    "@types/node": "^26.6.6",
    "autoprefixer": "^10.6.2",
    "daisyui": "^5.7.50",
    "npm-run-all": "^4.1.5",
    "postcss": "^8.5.32",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.23.15",
    "typescript": "^7.0.2"
  }
}
```

### 2.2 Execution Verification
- **Build execution test**:
  `npm run build` executed synchronously:
  - Invoked `tailwindcss -i ./src/styles/input.css -o ./public/css/style.css --minify`
  - Output: `tailwindcss v4.3.3`, `daisyUI 5.7.50`, compiled in ~618ms.
  - Invoked `tsc` (TypeScript compiler) to emit to `dist/`.
  - Exited code: `0`.
- **CSS build execution test**:
  `npm run build:css` executed synchronously, compiled in ~492ms, exited code: `0`.
- **Development Server**:
  Started via `tsx watch src/server.ts` on port 3000 (`http://localhost:3000`). Tested via `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/` returning `200`.

---

## 3. Comprehensive Application Route Enumeration

The application contains 28 HTML page routes backed by Express route handlers in `src/server.ts` and data definitions in `src/utils/dataParser.ts` (loaded from `src/data/extracted-pages.json`).

### 3.1 Route Catalog Table

| # | Route Path | Route Type | Express Handler (`src/server.ts`) | EJS View Template | Data Model Source |
|---|------------|------------|-----------------------------------|-------------------|-------------------|
| 1 | `/` | Hub / Landing | `app.get('/', ...)` (lines 87–94) | `views/pages/home.ejs` | `getHomePageData()` |
| 2 | `/services` | Hub | `app.get('/services', ...)` (lines 97–104) | `views/pages/services-hub.ejs` | `getServicesHubData()` |
| 3 | `/industries` | Hub | `app.get('/industries', ...)` (lines 129–136) | `views/pages/industries-hub.ejs` | `getIndustriesHubData()` |
| 4 | `/lead-gen` | Hub | `app.get('/lead-gen', ...)` (lines 161–168) | `views/pages/lead-gen.ejs` | `getLeadGenData()` |
| 5 | `/pricing` | Hub | `app.get('/pricing', ...)` (lines 171–178) | `views/pages/pricing.ejs` | `getPricingData()` |
| 6 | `/implementation` | Hub | `app.get('/implementation', ...)` (lines 181–188) | `views/pages/implementation.ejs` | `getImplementationData()` |
| 7 | `/contact` | Hub (GET/POST) | `app.get('/contact', ...)` (lines 191–200)<br>`app.post('/contact', ...)` (lines 202–232) | `views/pages/contact.ejs` | `getContactPageData()` |
| 8 | `/services/digital-cx` | Detail | `app.get('/services/:slug', ...)` (lines 107–126) | `views/pages/detail.ejs` | `getDetailPageData('/services/digital-cx')` |
| 9 | `/services/customer-care` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/customer-care')` |
| 10 | `/services/sales-growth` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/sales-growth')` |
| 11 | `/services/strategy-tech` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/strategy-tech')` |
| 12 | `/services/technical-support` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/technical-support')` |
| 13 | `/services/digital-sales` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/digital-sales')` |
| 14 | `/services/back-office-bpo` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/back-office-bpo')` |
| 15 | `/services/social-media-brand-care` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/social-media-brand-care')` |
| 16 | `/services/business-strategy-analytics` | Detail | `app.get('/services/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/services/business-strategy-analytics')` |
| 17 | `/industries/healthcare-medical-aesthetics` | Detail | `app.get('/industries/:slug', ...)` (lines 139–158) | `views/pages/detail.ejs` | `getDetailPageData('/industries/healthcare-medical-aesthetics')` |
| 18 | `/industries/medtech-digital-health` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/medtech-digital-health')` |
| 19 | `/industries/telecom-contact-centers` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/telecom-contact-centers')` |
| 20 | `/industries/b2b-tech-software` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/b2b-tech-software')` |
| 21 | `/industries/saas` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/saas')` |
| 22 | `/industries/erp-systems` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/erp-systems')` |
| 23 | `/industries/ai-cloud-services` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/ai-cloud-services')` |
| 24 | `/industries/cybersecurity-agencies` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/cybersecurity-agencies')` |
| 25 | `/industries/it-consulting` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/it-consulting')` |
| 26 | `/industries/fintech` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/fintech')` |
| 27 | `/industries/logistics-technology` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/logistics-technology')` |
| 28 | `/industries/software-development` | Detail | `app.get('/industries/:slug', ...)` | `views/pages/detail.ejs` | `getDetailPageData('/industries/software-development')` |

### 3.2 Navigation Routes Mapping
1. **Primary Desktop Navbar (`views/partials/navbar.ejs`, lines 19–24, 43–80)**:
   - Brand logo link: `/`
   - Services mega menu trigger: `/services` (megaId: `services`)
   - Industries mega menu trigger: `/industries` (megaId: `industries`)
   - Pricing mega menu trigger: `/pricing` (megaId: `pricing`)
   - Company mega menu trigger: `/implementation` (megaId: `implementation`)
   - Contact CTA button: `/contact`
2. **Mobile Drawer Navigation (`views/partials/navbar.ejs`, lines 194–208)**:
   - Links: `/`, `/services`, `/industries`, `/lead-gen`, `/pricing`, `/implementation`, `/contact`
3. **Mega-Menu Sub-links (`views/partials/navbar.ejs`, lines 260–755)**:
   - Services panel: all 9 `/services/*` detail URLs
   - Industries panel: all 12 `/industries/*` detail URLs + `/industries` hub link
   - Lead Gen panel: `/lead-gen#stage-01` through `/lead-gen#stage-07` and `/lead-gen`
   - Pricing panel: `/pricing`
4. **Footer Navigation (`views/partials/footer.ejs`)**:
   - Shelf CTA: `/contact#insource-contact-form` (line 41)
   - Reach Bar: `mailto:Bassant.Mohamed@insource-eg.com`, `tel:+201029644933` (lines 93, 103)
   - Minimal Navigation Links: `/`, `/services`, `/industries`, `/lead-gen`, `/pricing`, `/implementation`, `/contact` (lines 115–121)
   - Giant Brand Signature: `/` (line 132)

### 3.3 Dynamic SEO & Asset Routes (`src/server.ts`)
- `/opengraph-image`, `/twitter-image`
- `/services/:slug/opengraph-image`, `/services/:slug/twitter-image`
- `/industries/:slug/opengraph-image`, `/industries/:slug/twitter-image`
- `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/favicon.png`, `/favicon.ico`, `/apple-icon.png`, `/logo.png`, `/logo-small.png`

---

## 4. Stylesheet Cache-Busting Query (`views/partials/head.ejs`)

### 4.1 Implementation in `head.ejs`
In `views/partials/head.ejs`:
- Line 93:
  ```html
  <link rel="stylesheet" href="/css/style.css?v=17">
  ```
- Line 117:
  ```html
  <script src="/js/animations.js?v=9" defer></script>
  ```

### 4.2 Cache-Busting Policy & Procedure
- The query string `?v=N` forces browser and CDN caches to fetch fresh CSS without altering the static asset filename on disk (`public/css/style.css`).
- Whenever styles in `src/styles/input.css` or Tailwind classes in EJS templates are recompiled via `npm run build:css` / `npm run build`, line 93 in `views/partials/head.ejs` **must be incremented** from `?v=17` to `?v=18`.
- If client-side JavaScript in `public/js/animations.js` is modified (for example, adding shelf carousel timer controls or continuous strip logic), line 117 should likewise be incremented from `?v=9` to `?v=10`.

---

## 5. Tailwind CSS v4 & daisyUI 5 Configuration Analysis

### 5.1 Architecture & Setup
Tailwind CSS v4 is purely CSS-first. There is no `tailwind.config.js` or `postcss.config.js`. All configuration lives in `src/styles/input.css`.

- Line 1: `@import "tailwindcss";`
- Content sources (lines 298–299):
  ```css
  @source "../../views";
  @source "../";
  ```
  Tailwind automatically scans all EJS templates in `views/` and TypeScript files in `src/`.

### 5.2 Dark Mode Binding
- Line 2:
  ```css
  @custom-variant dark (&:where([data-theme=insource-dark], [data-theme=insource-dark] *));
  ```
- In Tailwind v4, `@custom-variant dark` binds the `dark:` utility variant strictly to elements matching `[data-theme=insource-dark]` or descendants thereof.
- Because `<html lang="en" data-theme="insource-dark">` is set at the document root, `dark:` classes are active by default.
- When the theme is switched to `winter`, `[data-theme=insource-dark]` is removed, and all `dark:` classes automatically deactivate.

### 5.3 daisyUI 5 Themes and Tokens
Defined via `@plugin "daisyui"` and `@plugin "daisyui/theme"` in `src/styles/input.css`:

1. **`insource-dark` (Default theme)**:
   - `name: "insource-dark"; default: true; prefersdark: true; color-scheme: dark;`
   - `--color-base-100: #0b110e` (Deep Forest Black)
   - `--color-base-200: #121c17` (Deep Forest Charcoal)
   - `--color-base-300: #1b2a22`
   - `--color-base-content: #f5f8f3` (Off-white / pale alabaster text)
   - `--color-primary: #95eb4b` (Brand Lime Green)
   - `--color-secondary: #95eb4b`
   - `--color-accent: #95eb4b`
   - `--color-neutral: #16241c`
   - `--color-info / --color-success: #95eb4b`

2. **`winter` (Light theme)**:
   - `name: "winter"; default: false; prefersdark: false; color-scheme: light;`
   - `--color-base-100: #fbfcfb` (Warm Alabaster White)
   - `--color-base-200: #f2f6f0` (Soft Pale Mint/Gray)
   - `--color-base-300: #e3ebe0`
   - `--color-base-content: #1b2620` (Deep Forest Green/Black text)
   - `--color-primary: #95eb4b` (Brand Lime Green)
   - `--color-secondary: #95eb4b`
   - `--color-accent: #95eb4b`
   - `--color-neutral: #233927`
   - `--color-info / --color-success: #95eb4b`

### 5.4 Brand Accent Constraint: `#95eb4b`
- **Strict Rule**: `#95eb4b` is the **only accent color allowed** across the entire site.
- In the existing homepage markup:
  - Several legacy items use blues (`#2563eb`, `#3b82f6`), amber (`#f59e0b`), pink (`#ec4899`), cyan (`#06b6d4`), and purple (`#8b5cf6`).
  - Specifically, `views/pages/home.ejs` lines 346–351 contains the generic blue chain-link icon with `#2563eb`:
    ```html
    <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-md border border-[#2563eb]/20 flex items-center justify-center text-[#2563eb] text-xs">
      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" ...>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    </div>
    ```
  - For R3, these blue chain links must be replaced with sector-specific SVGs, and all accent colors must adhere strictly to `#95eb4b` or theme-adaptive base colors.

### 5.5 Visual Reference for the "Shelf" Look
- Located in `views/partials/footer.ejs` (lines 21–55):
  ```html
  <div class="flex items-stretch gap-2.5 sm:gap-3.5 min-h-[320px] sm:min-h-[370px]">
    <!-- Left Architectural Green Shelf Panel (Flush Outer Left Corners) -->
    <div
      aria-hidden="true"
      class="hidden md:block md:w-[14%] lg:w-[16%] shrink-0 rounded-r-[24px] sm:rounded-r-[28px] rounded-l-none bg-[#95eb4b]"
    ></div>

    <!-- Center Main Green CTA Banner -->
    <div class="flex-1 rounded-none md:rounded-[24px] sm:md:rounded-[28px] bg-[#95eb4b] text-[#0b120e] ...">
      ...
    </div>

    <!-- Right Architectural Green Shelf Panel (Flush Outer Right Corners) -->
    <div
      aria-hidden="true"
      class="hidden md:block md:w-[14%] lg:w-[18%] shrink-0 rounded-l-[24px] sm:rounded-l-[28px] rounded-r-none bg-[#95eb4b]"
    ></div>
  </div>
  ```
- **Architectural characteristics of the shelf**:
  1. Center panel holds the main active content.
  2. Left and right panels peek in from the edges.
  3. Outer edges are flush / square (`rounded-l-none` on left, `rounded-r-none` on right).
  4. Inner corners are rounded (`rounded-r-[24px]` on left peek, `rounded-l-[24px]` on right peek, `rounded-[24px]` on center panel).
  5. The Four Pillars shelf carousel (R1) must visually echo this structure at `≥768px`.

---

## 6. Route Verification, Horizontal Overflow, Accessibility & Reduced Motion

### 6.1 Automated Route Verification
The project contains an automated verification suite in `scripts/verify-routes.ts`.
Running:
```bash
npx tsx scripts/verify-routes.ts
```
Verifies:
1. HTTP 200 on all 28 routes.
2. Complete SEO metadata: `<link rel="canonical">`, `<meta property="og:image">`, `<script type="application/ld+json">`.
3. Presence of official brand icon (`/logo-small.png`).
4. Absence of unsanitized Next.js image paths (`/_next/image`).
5. HTTP 200 for 14 `.webp` photography assets, brand assets, font files, compiled CSS, and `animations.js`.
All checks passed with code 0.

### 6.2 Horizontal Overflow Verification (`document.documentElement.scrollWidth <= window.innerWidth`)
- **Requirement**: `document.documentElement.scrollWidth <= window.innerWidth` at both 1440px and 375px in both `insource-dark` and `winter` themes.
- **Headless Chrome Verification**:
  Using the pre-installed Chrome for Testing binary at `/home/postlemons/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`:
  - 1440px Desktop (`insource-dark`): `scrollWidth = 1425px`, `innerWidth = 1440px` -> `overflow = false`.
  - 1440px Desktop (`winter`): `scrollWidth = 1425px`, `innerWidth = 1440px` -> `overflow = false`.
  - 375px Mobile (`insource-dark`): `scrollWidth = 375px`, `innerWidth = 375px` -> `overflow = false`.
  - 375px Mobile (`winter`): `scrollWidth = 375px`, `innerWidth = 375px` -> `overflow = false`.
- **Implementation Guardrails**:
  1. For R1 (Pillars shelf carousel): The container or section wrapper must have `overflow: hidden` (or `overflow-x: clip`) so that previous/next slide previews do not create a horizontal document scrollbar.
  2. For R4 (Industries continuous strip): The continuous marquee strip will span or exceed the viewport width. It must be wrapped inside a container with `overflow: hidden` or `overflow-x: clip` and `max-w-full` or full-bleed width. Do not rely solely on `body { overflow-x: hidden }`.

### 6.3 Accessibility & Reduced-Motion (`prefers-reduced-motion`)
- **Current State**:
  In `public/js/animations.js`, `prefers-reduced-motion: reduce` is currently only queried in `initSmoothScroll()` (line 29).
  The pillars carousel in `initServicePillarShowcase()` (lines 53–158) does NOT check `prefers-reduced-motion` and starts auto-advancing unconditionally at line 157 via `startAutoSlide()`.
- **Required Behavior for Upgrades**:
  1. **Pillars Carousel**:
     - Check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
     - When reduced motion is preferred, auto-advance must be suppressed (`startAutoSlide()` must not run), while manual buttons and dots still function.
     - Progress bar must remain static or hidden when auto-advance is disabled.
     - Prev/Next buttons must be keyboard accessible (`<button type="button">`, accessible `aria-label`, visible focus indicator).
  2. **Industries Continuous Strip**:
     - At `≥768px`, continuous auto-scrolling must be disabled or paused if `prefers-reduced-motion: reduce` is active.
     - Hovering over the strip must pause the animation.
  3. **Mobile Phone Layout (<768px)**:
     - 3 cards initially visible with a "Show more" button.
     - "Show more" button must use accessible attributes (e.g. `aria-expanded="false"`, switching to `"true"` on reveal).

---

## 7. Recommended Implementation Sequence & Technical Guardrails

1. **CSS Changes & Cache Busting**:
   - Add necessary shelf carousel and continuous strip styling in `src/styles/input.css` (leveraging existing `@utility marquee-track-left` or custom shelf grid/flex classes).
   - Run `npm run build:css`.
   - Bump cache-busting query parameter in `views/partials/head.ejs` line 93 to `?v=18`.
2. **Four Pillars Shelf Carousel (`views/pages/home.ejs` + `public/js/animations.js`)**:
   - Preserve phone markup (`<768px`) for single photo, 2-column stats, dots, and swipe.
   - At `≥768px`, arrange shelf with center active slide and peeking left/right neighbours with inner rounded and outer square corners.
   - Add timer progress bar indicator, Prev/Next buttons with `aria-label`s, and keyboard accessibility.
   - Update `initServicePillarShowcase()` in `public/js/animations.js` with timer progress bar reset, pause on hover, prev/next wrap (04 to 01 and back), and `prefers-reduced-motion` check.
   - Bump `animations.js?v=9` to `?v=10` in `views/partials/head.ejs`.
3. **Industries Section (`views/pages/home.ejs` + `public/js/animations.js`)**:
   - Replace the generic `#2563eb` blue chain-link SVG on every card with distinct sector-specific SVGs (e.g. cross for healthcare, signal tower for telecom, cloud for SaaS, truck for logistics, etc.).
   - Use `#95eb4b` as the sole accent color.
   - At `≥768px`: Render a continuous auto-scrolling horizontal strip that loops seamlessly without gaps, pauses on hover, and pauses under `prefers-reduced-motion`.
   - At `<768px`: Render 3 cards initially + "Show more" button that reveals remaining cards.
4. **Verification Step**:
   - Run `npm run build` (confirm exit 0).
   - Run `npx tsx scripts/verify-routes.ts` (confirm all 28 routes return HTTP 200).
   - Execute CDP / Chrome headless script to verify `scrollWidth <= innerWidth` and capture screenshots at 1440px and 375px across both themes.
