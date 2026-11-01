# Project: Insource Homepage Sections Upgrade

## Architecture
- **Framework**: Express with TypeScript (`src/server.ts`), compiled with `tsc`.
- **Templating**: EJS views (`views/pages/home.ejs`, `views/partials/footer.ejs`, `views/partials/head.ejs`).
- **Styling**: Tailwind CSS v4 + daisyUI 5 (`src/styles/input.css` compiled to `public/css/style.css` via `@tailwindcss/cli`).
  - Dark theme: `insource-dark` (default, `prefersdark: true`, background `#0b110e`).
  - Light theme: `winter` (`prefersdark: false`, background `#fbfcfb`).
  - Tailwind `dark:` variant bound to `[data-theme=insource-dark]`.
  - Brand Accent: `#95eb4b` is strictly the ONLY allowed accent color.
- **Client Scripts**: Vanilla JavaScript in `public/js/animations.js`.
- **Cache Busting**: Version query parameters in `views/partials/head.ejs` (`/css/style.css?v=N`, `/js/animations.js?v=N`).
- **Data Layer**: Sector definitions in `src/data/extracted-pages.json` parsed by `src/utils/dataParser.ts`.

---

## Feature Inventory

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| F1 | Pillars Shelf Layout (≥768px) | Centred active slide with previous and next slides peeking in at edges (echoing footer CTA shelf: outer corners square, inner corners rounded `rounded-[28px]`). | M1 | ORIGINAL_REQUEST §R1 |
| F2 | Pillars Progress Bar & Timer (≥768px) | Visible progress bar filling over auto-advance interval (4.5s), restarts on slide change (manual or auto), pauses on hover and resumes remaining time on leave. | M1 | ORIGINAL_REQUEST §R1 |
| F3 | Pillars Prev/Next Buttons | Accessible, keyboard-reachable prev/next buttons wrapping 01 ↔ 04 seamlessly, keeping dots and counter in sync. | M1 | ORIGINAL_REQUEST §R1 |
| F4 | Pillars Phone Unchanged (<768px) | At 375px / phone view, single photo with vertical fade, 2-column stats, dots, auto-advance, no peeking slides, identical to current baseline. | M1 | ORIGINAL_REQUEST §R2 |
| F5 | Industries Distinct Sector SVGs | Replace generic blue chain-link icon (`M10 13a5...` in `#2563eb`) with 12 distinct, professional SVGs matching each sector (medical cross, signal tower, cloud, truck, etc.) styled with `#95eb4b` accent. | M2 | ORIGINAL_REQUEST §R3 |
| F6 | Industries Data Availability | Ensure all 12 industry sectors (including Logistics) are passed from `dataParser.ts` to `views/pages/home.ejs`. | M2 | ORIGINAL_REQUEST §R3, Survey |
| F7 | Industries Continuous Desktop Strip (≥768px) | Short heading above continuous, seamless horizontal marquee loop across full width, no jump or gap at -50% wrap point, pauses on hover. | M2 | ORIGINAL_REQUEST §R4 |
| F8 | Industries Phone 3 + Show More (<768px) | Phone view displays initial 3 cards and an accessible "Show more" button toggling remaining cards (expanding/collapsing to "Show less"). | M2 | ORIGINAL_REQUEST §R4 |
| F9 | Reduced-Motion Compliance | If `prefers-reduced-motion: reduce`, neither the continuous marquee strip nor the pillar carousel auto-advances. | M1, M2 | ORIGINAL_REQUEST §R5 |
| F10 | Theme Legibility & Accent Discipline | Both `insource-dark` and `winter` themes remain legible, high-contrast, on-brand; `#95eb4b` is the sole accent color. | M1, M2, M4 | ORIGINAL_REQUEST §R5 |
| F11 | Horizontal Page Overflow Guard | `document.documentElement.scrollWidth <= window.innerWidth` strictly enforced across all viewports (1440px, 1024px, 768px, 375px). | M1, M2, M3 | ORIGINAL_REQUEST §R5 |
| F12 | Build & Route Integrity | `npm run build` exits 0; dev server runs at http://localhost:3000; all 28 routes return HTTP 200. | M3 | ORIGINAL_REQUEST §Acceptance |
| F13 | Independent Visual Verification | Screenshot evaluation at 1440px and 375px in both dark and light themes confirming accent, no text clipping, radii matching, shelf look. | M4 | ORIGINAL_REQUEST §Acceptance |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Pillars Showcase Upgrade (R1, R2, R5) | Implement shelf layout (≥768px), pausable rAF progress bar, prev/next buttons with 01-04 wrap, preserve mobile (<768px) layout, add reduced-motion guard in `public/js/animations.js`, update `views/pages/home.ejs`. | none | PLANNED |
| M2 | Industries Section Upgrade (R3, R4, R5) | Supply all 12 industries in `src/utils/dataParser.ts`, replace chain-link SVGs with 12 distinct icons, implement desktop continuous marquee strip with hover pause, implement mobile 3 + "Show more" toggle, add reduced-motion guard. | M1 | PLANNED |
| M3 | E2E Testing Track | Test harness & automated test runner for all 28 routes, viewport overflow checks, reduced motion checks, SVG audit, markup validation. Publishes `TEST_READY.md`. | none (parallel) | PLANNED |
| M4 | Final Milestone & Visual Verification | Pass 100% of E2E tests, execute independent agent-as-judge visual review of screenshots at 1440px & 375px in both themes, conduct forensic audit & adversarial coverage. | M1, M2, M3 | PLANNED |

---

## Interface Contracts & Shared State

### Cache-Busting Versioning
- `views/partials/head.ejs`:
  - Stylesheet: `/css/style.css?v=18` (bump from 17)
  - Animation script: `/js/animations.js?v=10` (bump from 9)

### Pillar Drawer Data Attributes & IDs
- Outer shelf container: `#pillars-auto-drawer`
- Previous shelf card: `#pillars-shelf-prev` (`hidden md:flex`, `rounded-r-[28px] rounded-l-none`)
- Center slide container: `#pillars-center-card` (`flex-1`, `rounded-[28px]`)
- Next shelf card: `#pillars-shelf-next` (`hidden md:flex`, `rounded-l-[28px] rounded-r-none`)
- Progress bar indicator: `#pillars-progress-bar` (`hidden md:block`)
- Navigation buttons: `#pillars-btn-prev`, `#pillars-btn-next`
- Dots: `[data-slide-index]`
- Counter: `#pillars-slide-counter`

### Industries Strip Data Attributes & Classes
- Desktop container: `.industries-marquee-container` (`hidden md:block overflow-hidden w-full`)
- Marquee track: `.industries-marquee-track` (contains Sequence 1 [12 cards] + Sequence 2 [12 cards])
- Mobile container: `.industries-mobile-container` (`block md:hidden`)
- Mobile toggle button: `#industries-toggle-btn` with `aria-expanded` and `industry-card-extra` hidden/visible toggling.

---

## Code Layout & Write Boundaries

- **Milestone 1 (Worker M1)**:
  - `views/pages/home.ejs` (Pillars auto-drawer section)
  - `public/js/animations.js` (`initServicePillarShowcase`)
  - `views/partials/head.ejs` (cache-busting query parameter update)
- **Milestone 2 (Worker M2)**:
  - `src/utils/dataParser.ts` (`featuredIndustries.items` data pipeline)
  - `views/pages/home.ejs` (Industries section)
  - `src/styles/input.css` (marquee hover pause & reduced motion utility if needed)
  - `public/js/animations.js` (mobile industries show-more toggle controller)
- **Milestone 3 (E2E Test Writer)**:
  - Tests exclusively written to `tests/e2e/` and test runner scripts (e.g. `scripts/run-e2e-tests.ts`). Test track does NOT modify application source templates.
- **Milestone 4 (Final Verification & Audit)**:
  - Read-only screenshot capture, audit scripts, visual review report.
