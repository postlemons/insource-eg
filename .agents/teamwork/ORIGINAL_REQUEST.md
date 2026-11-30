# Original User Request

## 2026-10-31T02:00:57Z

Upgrade two homepage sections of the existing Insource marketing site (Node/TypeScript, Express, EJS views, Tailwind CSS v4 + daisyUI 5, vanilla JS in `public/js/animations.js`): the auto-sliding "Four Pillars" service showcase and the Industries section. This is production work on a live client site, so polish and zero regressions matter.

Working directory: /home/postlemons/Documents/GitHub/insource-eg
Integrity mode: development

Context: the dev server runs on http://localhost:3000. CSS is compiled with `npm run build:css` (and `npm run build`). The stylesheet is cache-busted via the `?v=N` query in `views/partials/head.ejs`, so bump it when CSS changes. Two themes exist, `insource-dark` (default) and `winter` (light), toggled via `data-theme` on `<html>`. Tailwind `dark:` is bound to `[data-theme=insource-dark]`. The brand accent is `#95eb4b` and is the only accent colour allowed. The visual reference for the "shelf" look is the footer CTA in `views/partials/footer.ejs`: a centre panel with partial panels peeking in at the left and right edges, outer corners square and inner corners rounded.

## Requirements

### R1. Pillars showcase: shelf carousel with timer and manual navigation (≥768px)
On tablet/desktop, restyle the auto-advancing pillar slider (`#pillars-auto-drawer` in `views/pages/home.ejs`) as a shelf carousel. The active pillar slide sits in the centre and the previous and next slides peek in at the left and right edges, echoing the footer CTA shelf. Add a visible progress bar showing the time remaining before the next auto-advance, plus previous/next buttons. Existing behaviours stay: auto-advance, dots, the "0X / 04" counter, pause on hover and touch swipe.

### R2. Pillars showcase: phone layout unchanged (<768px)
Below the tablet breakpoint, the pillar section keeps its current design: single photo with vertical fade, 2-column stats, dots and auto-advance.

### R3. Industries section: industry-specific icons
On the homepage industry cards, replace the generic blue chain-link icon with an icon that matches each industry, for example a medical cross for healthcare, a signal tower for telecom, a cloud for SaaS and a truck for logistics. Each industry gets a distinct icon.

### R4. Industries section: continuous strip on desktop, 3 + "Show more" on phone
On tablet/desktop, the homepage Industries section keeps a short heading above a strip of the industry sector cards only. The strip scrolls horizontally and continuously across the full page width and never stops by itself. On phone, show 3 industry cards and a "Show more" button that reveals the remaining cards.

### R5. No regressions
Both themes stay legible and on-brand. All existing routes still render. Users with `prefers-reduced-motion: reduce` get no forced auto-motion. Nothing causes horizontal page overflow.

## Acceptance Criteria

### Build & routes
- [ ] `npm run build` exits 0
- [ ] With the dev server running, every route linked from the navbar/footer, plus every `/services/*` and `/industries/*` detail route, returns HTTP 200

### Pillars (R1, R2)
- [ ] At 1440px and 1024px, the active pillar slide is centred and parts of both neighbouring slides are visible at the edges
- [ ] At ≥768px, a progress indicator visibly fills over the auto-advance interval and restarts on every slide change, whether manual or automatic
- [ ] Prev/next buttons change the active slide, keep the dots and counter in sync, wrap from 04 to 01 and back, are reachable by keyboard and have accessible labels
- [ ] Hover pauses both the auto-advance and the progress bar, and leaving resumes them
- [ ] At 375px, the pillar section looks like the current design: no peeking neighbours, no layout breakage, and auto-advance and dots still work

### Industries (R3, R4)
- [ ] No chain-link SVG path remains in the homepage industry markup, and each rendered industry card has a distinct icon relevant to its sector
- [ ] At ≥768px, the strip animates continuously as a seamless loop with no visible jump or gap at the wrap point and pauses on hover
- [ ] At ≥768px, the section has a short heading and the strip contains only industry cards
- [ ] At 375px, exactly 3 industry cards are visible at first. Tapping "Show more" reveals all of them, and the button then hides or changes to "Show less"
- [ ] With `prefers-reduced-motion: reduce`, neither the strip nor the pillar slider auto-advances

### Visual verification (independent agent-as-judge)
- [ ] An independent reviewer checks screenshots of the homepage at 1440px and 375px in both `insource-dark` and `winter` themes. It confirms in writing, point by point:
  - `#95eb4b` is the only accent colour
  - no text is clipped or overlapping
  - `document.documentElement.scrollWidth <= window.innerWidth`, so there is no horizontal overflow
  - the pillar shelf visually echoes the footer CTA shelf
  - card spacing and radii match the neighbouring homepage sections

## 2026-11-05T22:31:02Z

Redesign the 4 trust/metrics cards under the hero section on the homepage so they start horizontally aligned and animate on scroll into an ascending left-to-right staircase formation, remove the full-width horizontal line beneath them, and redesign the Insource Quality SLA section across Home, Lead Gen, and Pricing into a creative, minimalist editorial split ledger adhering to Web Interface Guidelines.

Working directory: /home/postlemons/Documents/GitHub/insource-eg
Integrity mode: development

Reference material:
- Staircase scroll animation target state: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917472861.png`
- Staircase initial/transition state under hero: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917481680.png`
- Unwanted horizontal line under metrics cards to remove: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917535216.png`
- Original SLA section reference: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917560610.png`
- Web Interface Guidelines rules: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.system_generated/steps/1982/content.md`

## Requirements

### R1. Scroll-Driven Ascending Staircase Metrics Cards & Divider Line Removal
Restyle `#trust-metrics-bar` under the hero section into 4 separate, individually bordered rounded cards that contain only the existing metric number (`8+`, `200+`, `4`, `100%`) and its label. On desktop/tablet viewports, all 4 cards must start horizontally aligned on the same row and smoothly animate as the user scrolls down into a progressive left-to-right ascending staircase formation (Card 1 lowest on the left, stepping up sequentially to Card 4 highest on the right, matching the reference images). Remove the unwanted full-width horizontal border line immediately underneath the metrics section.

### R2. Minimalist Editorial Split-Ledger SLA Redesign Across All Pages
Redesign "The Insource Quality SLA" section across all pages where it appears (`/`, `/lead-gen`, and `/pricing`) into a creative, simple, minimalist editorial split ledger. Present a sleek side-by-side comparison between "What is not a lead to us" (with clean strikethrough treatment and subtle x-indicators) and "What an Insource opportunity looks like" (with crisp `#95eb4b` electric-lime verification accents), using subtle dividers, balanced typography, and zero clunky nested boxes or redundant tag badges.

### R3. Web Interface Guidelines, Dual-Theme & Accessibility Compliance
Ensure both redesigned sections comply with Web Interface Guidelines: use `tabular-nums` on numeric counters, respect `prefers-reduced-motion: reduce` (disabling scroll-driven vertical displacement when reduced motion is active), maintain high contrast and visual polish in both `insource-dark` and `winter` (light) themes, and introduce zero horizontal overflow across mobile (`375px`), tablet (`768px`, `1024px`), and desktop (`1440px`) viewports.

## Verification Resources

- Existing E2E test runner: `npx tsx scripts/run-e2e-tests.ts` (uses headless Chromium via CDP in `tests/e2e/cdp.ts` against `http://localhost:3000`).
- Build command: `npm run build` (runs Tailwind CSS compilation and TypeScript check).

## Acceptance Criteria

### Scroll-Driven Staircase Metrics Cards & Line Removal
- [ ] `#trust-metrics-bar` renders 4 separate rounded cards containing only each metric's number (`.stat-counter` with `tabular-nums`) and label.
- [ ] Programmatic CDP scroll verification at `1440px` confirms that at the initial scroll position all 4 cards share the same vertical top coordinate (within 2px), and after scrolling down through the section their `getBoundingClientRect().top` values form a strictly ascending staircase (`card[0].top > card[1].top > card[2].top > card[3].top`).
- [ ] The full-width horizontal border line underneath `#trust-metrics-bar` / at the top of `#pillars-auto-drawer` is removed.
- [ ] When `prefers-reduced-motion: reduce` is enabled, scroll-driven vertical displacement does not animate.

### Minimalist Editorial SLA Section
- [ ] The SLA section on `/`, `/lead-gen`, and `/pricing` renders the new minimalist editorial split-ledger design with all 4 negative items and 4 positive items intact and zero nested box clutter or redundant gate/tag badges.
- [ ] Both `insource-dark` and `winter` themes render the metrics cards and SLA ledger with legible contrast and clean borders.

### Build & Regression Suite
- [ ] `npm run build` exits with code 0.
- [ ] All 88 E2E tests in `npx tsx scripts/run-e2e-tests.ts` pass with 0 failures.

## 2026-11-06T05:55:12Z

Redesign the 7-stage Lead Gen Engine workflow section on both the Homepage (`/`) and the Lead Gen page (`/lead-gen`) into scroll-stacking workflow cards inspired by the provided workflow reference image, featuring alternating bespoke SVG outline illustrations for each stage and soft pastel gradient card backgrounds (with no dark card backgrounds) that respect the website theme and Web Interface Guidelines.
Working directory: /home/postlemons/Documents/GitHub/insource-eg
Integrity mode: development

Reference material:
- Workflow card & alternating SVG outline illustration style reference: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917844870.png`
- Current Lead Gen Engine section to replace: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917857253.png`
- Soft pastel gradient background palette reference (lavender, mint/sage, sky blue, warm sand, electric lime `#95eb4b` accents): `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917956645.png`
- Web Interface Guidelines rules: `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.system_generated/steps/1982/content.md`

## Requirements

### R1. Scroll-Stacking Workflow Cards with Bespoke Alternating SVG Outline Illustrations
Redesign the 7-stage Lead Gen Engine section across both `/` (`views/pages/home.ejs`) and `/lead-gen` (`views/pages/lead-gen.ejs`) into a vertical sequence of rounded workflow cards connected by a workflow spine that progressively stack on top of each other as the user scrolls down (`position: sticky` scroll-stacking with subtle scale/depth progression). Each of the 7 stages (`01` Market Intelligence through `07` Meeting Delivery) must feature its own unique, expressive SVG icon outline illustration (styled like the bullseye target, magnifying glass, node diagram, pencil, and eye in Reference Image 1) positioned on alternating left/right sides of the cards.

### R2. Soft Pastel Gradient Card Backgrounds & Zero Dark Card Surfaces
Strictly avoid dark backgrounds on the stage cards in any theme. Instead, style the 7 cards using soft, luminous pastel gradients matching the palette in Reference Image 3 (such as soft lavender `#dcd7f8`→`#e6e2fb`, mint/sage `#cce8de`→`#daf1e9`, sky blue `#d5e3f7`→`#e3eefc`, warm sand `#f2e2ce`→`#f8eee0`, and soft lime-tinted gradients with `#95eb4b` accents) paired with high-contrast dark ink typography (`#0b120e`) and clean light SVG badge surfaces so they look cohesive and vibrant in both `insource-dark` and `winter` (light) themes.

### R3. Web Interface Guidelines, Reduced Motion & Responsive Compliance
Preserve all 7 stage numbers, titles, and descriptions (plus `#stage-01` through `#stage-07` anchor IDs on `/lead-gen`). Respect `prefers-reduced-motion: reduce` (disabling scroll-driven scale/transform animations when active), maintain `tabular-nums` on stage numbers, and ensure zero horizontal overflow across mobile (`375px`), tablet (`768px`, `1024px`), and desktop (`1440px`) viewports (making sure overlapping SVG illustrations stay cleanly within viewport bounds on mobile).

## Verification Resources

- Existing E2E test runner: `npx tsx scripts/run-e2e-tests.ts` (uses headless Chromium via CDP in `tests/e2e/cdp.ts` against `http://localhost:3000`).
- Build command: `npm run build` (runs Tailwind CSS compilation and TypeScript check).

## Acceptance Criteria

### Stacking Workflow Cards & Bespoke SVG Illustrations
- [ ] Both `/` and `/lead-gen` render all 7 Lead Gen Engine stages as scroll-stacking workflow cards with a connecting vertical workflow spine.
- [ ] Each of the 7 stage cards contains a unique custom SVG outline illustration (`7` distinct SVGs total) alternating sides across stages `01`–`07`.
- [ ] Programmatic CDP scroll verification at `1440px` confirms the cards use `position: sticky` (or progressive stacking offsets) so subsequent stage cards stack over earlier stage cards as the user scrolls down through the section.

### Pastel Gradient Styling & No Dark Card Backgrounds
- [ ] Programmatic CDP computed-style check confirms all 7 stage cards on both `/` and `/lead-gen` use light/pastel gradient backgrounds (luminance > 0.65, zero dark card backgrounds) in both `insource-dark` and `winter` themes, with legible dark text contrast.

### Build, Viewport Overflow & Regression Suite
- [ ] Zero horizontal overflow (`documentElement.scrollWidth <= window.innerWidth`) at `375px`, `768px`, `1024px`, and `1440px` on both `/` and `/lead-gen`.
- [ ] `npm run build` exits with code 0.
- [ ] All 88 E2E tests in `npx tsx scripts/run-e2e-tests.ts` pass with 0 failures.

## 2026-11-30T11:06:57Z

Upgrade the Insource B2B website into a bilingual (English & Arabic RTL), motion-rich production platform by adding a matching Blog (`/blog` and `/blog/:slug`) alongside the existing Landing, Services, Industries, Pricing, and Contact pages, elevating sitewide animations to peak mobile-friendly motion graphics, and adding a sleek, protected `/admin` dashboard for a non-technical team to edit EN/AR page copy and images, publish blog posts, view built-in analytics, and manage a Contact Inbox synced to an external spreadsheet via configurable webhook.

Working directory: /home/postlemons/Documents/GitHub/insource-eg
Integrity mode: development

Reference material & workspace context:
- Existing homepage & editorial visual language: `/home/postlemons/Documents/GitHub/insource-eg/views/pages/home.ejs`
- Existing partials & dual themes (`insource-dark` and `winter`): `/home/postlemons/Documents/GitHub/insource-eg/views/partials/` and `/home/postlemons/Documents/GitHub/insource-eg/src/styles/input.css`
- Workspace quality & anti-slop skills: `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/no-ai-slop/SKILL.md`, `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/frontend-design/SKILL.md`, `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/web-design-guidelines/SKILL.md`

## Requirements

### R1. Cohesive Blog Experience (`/blog` & `/blog/:slug`) & Retained Public Pages
Add a Blog index page (`/blog`) and article detail pages (`/blog/:slug`) integrated into global navigation and footer while preserving the existing Landing (`/`), Services, Industries, Pricing, and Contact pages. Match the landing page's sharp, anti-AI-slop editorial style and dual-theme (`insource-dark` and `winter`) support, seeded with initial relevant B2B articles in both English and Arabic so the blog looks complete out of the box.

### R2. Peak, Mobile-Friendly Motion Graphics Across the Site
Elevate the website's motion design across the Landing Page, Blog, and inner pages so transitions, scroll choreography, SVG/diagram reveals, interactive hover/tap states, and section entrances feel like cohesive, high-craft motion graphics. Animations must remain smooth and responsive on mobile touch viewports (`375px`) as well as desktop (`1440px`), avoid layout shifts or text clipping, and cleanly honor `prefers-reduced-motion: reduce`.

### R3. Full Bilingual English (LTR) & Arabic (RTL) Support
Support seamless switching and localized routing/SEO (`hreflang`, canonicals, metadata) for both English (`dir="ltr"`) and Arabic (`dir="rtl"`) across all public pages (Landing, Blog, Services, Industries, Pricing, Contact), navigation, and forms. Properly mirror directional layouts, typography, spacing, and animated components in RTL without breaking visual polish or causing horizontal overflow.

### R4. Non-Technical `/admin` Dashboard, Contact Inbox, Sheet Sync & Analytics
Build a sleek, authenticated `/admin` web interface designed for non-technical teammates with persistent storage across server restarts, providing:
1. **Page Content & Media Editor (EN & AR):** Simple, structured editing of key landing/site copy and image uploads/replacements for both English and Arabic without exposing raw code or allowing layout breakage.
2. **Blog Manager (EN & AR):** Create, edit, save drafts, publish/unpublish, and manage bilingual blog posts and featured images.
3. **Contact Inbox & External Sheet Sync:** Store all `/contact` form submissions with locale, timestamp, and workflow status (`New`, `Replied`, `Archived`), search/filter, one-click CSV export, and automatic delivery to an admin-configurable Webhook / Google Apps Script URL (for Google Sheets sync) with per-lead sync status tracking and one-click retry.
4. **Built-In Privacy-First Analytics + Optional Script Integration:** Display traffic views, EN vs. AR split, top pages, and contact form conversions directly inside `/admin`, plus an optional setting for an external Umami or GA4 tracking ID injected onto public pages when configured.

### R5. Controlled External Network Access During Verification
External spreadsheet sync must use an admin-configurable HTTPS/HTTP webhook endpoint; automated tests and verification scripts must point this webhook strictly at a local mock HTTP server rather than sending test traffic to external third-party URLs.

## Verification Resources

- Build command: `npm run build` (compiles CSS and TypeScript with zero errors).
- Existing headless Chromium CDP E2E test harness: `npx tsx scripts/run-e2e-tests.ts` using `tests/e2e/cdp.ts` against `http://localhost:3000`.

## Acceptance Criteria

### Blog & Public Site Integrity
- [ ] `GET /blog` and seeded `GET /blog/:slug` routes return HTTP 200 in both English and Arabic, link cleanly from site navigation/footer, and render without generic AI-slop clutter in both `insource-dark` and `winter` themes.
- [ ] Creating and publishing a new bilingual post via `/admin` persists across a server restart and immediately renders on `/blog` and `/blog/:slug` in both English and Arabic.
- [ ] All existing public pages (`/`, `/services`, `/services/:slug`, `/industries`, `/industries/:slug`, `/pricing`, `/contact`) continue returning HTTP 200 with zero regressions.

### Peak Motion Graphics & Mobile Performance
- [ ] Programmatic headless Chromium (CDP) verification at `1440px` desktop and `375px` mobile confirms active scroll-driven and entrance motion choreography across Hero, Metrics Staircase, Four Pillars, SLA-to-Lead-Gen Engine, Roadmap, Company Cards, and Blog sections using GPU-friendly properties (`transform` / `opacity` / SVG stroke metrics) with zero uncaught console/page errors.
- [ ] Enabling `prefers-reduced-motion: reduce` via CDP disables non-essential scroll displacement and continuous motion while keeping all content fully visible and legible.
- [ ] Independent visual inspection across `375px` and `1440px` in both dark and light themes confirms crisp typography, smooth visual hierarchy, and zero clipped text, broken overlaps, or horizontal scrollbars.

### Bilingual English (LTR) & Arabic (RTL)
- [ ] Switching language via the navbar toggle switches between English (`lang="en"`, `dir="ltr"`) and Arabic (`lang="ar"`, `dir="rtl"`), rendering translated Arabic navigation, headings, body copy, and form labels/placeholders across public pages.
- [ ] Programmatic CDP overflow checks verify `document.documentElement.scrollWidth <= window.innerWidth` across `375px`, `768px`, `1024px`, and `1440px` in all 4 combinations of (`en`, `ar`) × (`insource-dark`, `winter`).

### Protected `/admin`, Content Editing, Contact Inbox, Sheet Webhook Sync & Analytics
- [ ] Unauthenticated requests to `/admin` and admin write/API routes redirect to login or return HTTP `401`/`403`; valid admin credentials grant access and document clear default/env setup instructions.
- [ ] Editing English and Arabic landing page copy and uploading an image in `/admin` updates the rendered public EN and AR pages and persists across server restart.
- [ ] Submitting `/contact` stores the lead in `/admin` Contact Inbox, supports status updates and valid CSV export download, and automatically POSTs the structured lead JSON to a configured local mock webhook server—recording sync success, surfacing failure state when the endpoint fails, and succeeding upon manual retry from `/admin`.
- [ ] Visiting public EN and AR pages and submitting `/contact` increments pageview, locale split, top-page, and conversion metrics displayed in `/admin` Analytics, and setting an optional Umami/GA4 ID in `/admin` renders the corresponding analytics tag in public page HTML.

### Build & End-to-End Test Suite
- [ ] `npm run build` exits with code 0.
- [ ] `npx tsx scripts/run-e2e-tests.ts` (including all existing Tiers 1–5 plus new automated E2E tiers covering Blog, EN/AR RTL, Motion Graphics, Admin CMS, Contact Inbox + Webhook Sync, and Analytics) passes 100% with `0` failures.
