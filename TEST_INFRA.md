# Insource E2E Test Infrastructure & Test Harness Specification

## 1. Overview & Architecture

The Insource marketing site end-to-end (E2E) testing suite provides comprehensive, automated verification of all user requirements, acceptance criteria, layout guardrails, and accessibility standards specified in `ORIGINAL_REQUEST.md` and `PROJECT.md`.

The harness operates directly on top of the live Node.js/Express development server (`http://localhost:3000`) and drives a headless Chromium instance using the native Chrome DevTools Protocol (CDP) over WebSockets.

### Core Architectural Principles
1. **Zero External Test Framework Bloat**: No heavy external test runner dependencies (e.g. Jest, Cypress, Playwright CLI) are required in `package.json`. The suite runs natively in Node.js v26 using `tsx`, built-in WebSockets, and the local Chrome for Testing binary located at `/home/postlemons/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`.
2. **Deterministic CDP Device & Media Emulation**: Viewports (1440px, 1024px, 768px, 375px) and media preferences (`prefers-reduced-motion: reduce`) are emulated deterministically via CDP commands (`Emulation.setDeviceMetricsOverride` and `Emulation.setEmulatedMedia`), testing real browser rendering, layout calculations, and CSS keyframe animations.
3. **Four-Tier Modular Architecture**: Tests are categorized into 4 tiers, runnable as a full suite or selectively via CLI flags.

---

## 2. Test Suite Execution & CLI Commands

### Run Full E2E Test Suite (All Tiers 1–4)
```bash
npx tsx scripts/run-e2e-tests.ts
```

### Run Specific Tiers
```bash
# Run Tier 1 only (Build, Routes, Assets)
npx tsx scripts/run-e2e-tests.ts --tier=1

# Run Tier 2 only (Four Pillars Showcase)
npx tsx scripts/run-e2e-tests.ts --tier=2

# Run Tier 3 only (Industries Section & SVGs)
npx tsx scripts/run-e2e-tests.ts --tier=3

# Run Tier 4 only (Horizontal Overflow & Reduced Motion)
npx tsx scripts/run-e2e-tests.ts --tier=4

# Run multiple tiers (e.g., Tiers 1 and 2)
npx tsx scripts/run-e2e-tests.ts --tier=1,2
```

### Verbose Mode
```bash
npx tsx scripts/run-e2e-tests.ts --verbose
```

---

## 3. Four-Tier Coverage Breakdown

### Tier 1: Infrastructure, Build & Route Integrity
- **Build Verification**: Executes `npm run build` (`tailwindcss` + `tsc`) and asserts exit code `0`.
- **Route Validation (28 Routes)**: Sends HTTP requests to all 28 registered routes:
  - 7 Hub routes: `/`, `/services`, `/industries`, `/lead-gen`, `/pricing`, `/implementation`, `/contact`
  - 9 Service detail routes: `/services/digital-cx`, `/services/customer-care`, `/services/sales-growth`, `/services/strategy-tech`, `/services/technical-support`, `/services/digital-sales`, `/services/back-office-bpo`, `/services/social-media-brand-care`, `/services/business-strategy-analytics`
  - 12 Industry detail routes: `/industries/healthcare-medical-aesthetics`, `/industries/medtech-digital-health`, `/industries/telecom-contact-centers`, `/industries/b2b-tech-software`, `/industries/saas`, `/industries/erp-systems`, `/industries/ai-cloud-services`, `/industries/cybersecurity-agencies`, `/industries/it-consulting`, `/industries/fintech`, `/industries/logistics-technology`, `/industries/software-development`
- **SEO & Metadata**: Asserts `rel="canonical"`, JSON-LD `application/ld+json`, `og:image`, and `/logo-small.png` are present on all 28 routes, with 0 unsanitized `/_next/image` paths.
- **Asset Integrity**: Asserts HTTP 200 on all 14 official `.webp` photos, brand icons, favicons, manifests, fonts, compiled CSS (`/css/style.css`), and animations script (`/js/animations.js`).
- **Cache Busting**: Asserts cache-busting `?v=N` query strings on CSS and JS `<link>`/`<script>` tags.

### Tier 2: Four Pillars Showcase Shelf & Mobile (R1, R2, R5)
- **3-Panel Shelf Layout (≥768px, 1440px & 1024px)**:
  - Center active slide `#pillars-drawer-track` flanked by left shelf `#pillars-shelf-prev` and right shelf `#pillars-shelf-next`.
  - Visual geometry: Left shelf panel has rounded inner edge (`rounded-r-[28px]`) and flush square outer edge (`rounded-l-none`); right shelf panel has rounded inner edge (`rounded-l-[28px]`) and flush square outer edge (`rounded-r-none`).
- **Side Shelf Interaction**:
  - Clicking right shelf advances to next slide; clicking left shelf returns to previous slide.
- **Progress Bar Indicator (≥768px)**:
  - Presence of `#pillars-progress-bar`.
  - Visible on desktop (`display !== 'none'`) and animates width over time.
- **Prev/Next Manual Buttons & Wrapping**:
  - Buttons `#pillars-btn-prev` and `#pillars-btn-next` have valid, accessible `aria-label`s.
  - Circular wrap from slide 01 to 04 on Prev click, and from 04 to 01 on Next click.
  - `#pillars-slide-counter` and dots stay synchronized during all transitions.
- **Hover Pausing**:
  - Hovering over `#pillars-auto-drawer` pauses auto-advance; mouseleave resumes.
- **Phone Layout Integrity (<768px, 375px)**:
  - Peeking side shelves and navigation buttons are hidden on mobile (`checkVisibility() === false`).
  - Single photo with vertical fade mask, 2-column stats, dots, and counter intact.
  - No horizontal page overflow at 375px.

### Tier 3: Industries Section & Distinct SVGs (R3, R4, R5)
- **Distinct Sector SVGs & Accent Adherence (R3)**:
  - Zero legacy blue chain-link SVGs (`M10 13a5...`) remain in the markup.
  - Zero `#2563eb` or unauthorized accent colors remain.
  - Industry cards feature distinct, sector-relevant SVGs (medical cross for healthcare, signal tower for telecom, cloud for SaaS, cargo truck for logistics, etc.).
  - `#95eb4b` is strictly the only accent color.
- **Desktop Continuous Marquee Strip (≥768px, 1440px) (R4)**:
  - Short heading above the strip (`eyebrow` + `headline`).
  - Strip container (`#industries-marquee-container`) has `overflow-hidden`.
  - Strip track (`.industries-marquee-track`) animates with continuous CSS marquee loop.
  - Sequence is duplicated (e.g. 2 x 12 cards) for seamless gapless looping.
  - Hovering pauses marquee animation (`animation-play-state: paused`).
- **Phone 3 + "Show More" Toggle (<768px, 375px) (R4)**:
  - Exactly 3 cards visible initially on phone.
  - Toggle button `#industries-toggle-btn` with `aria-expanded="false"`.
  - Clicking toggle expands remaining cards (`aria-expanded="true"`), button updates to "Show less" (or hides).
  - Clicking again collapses back to 3 cards.

### Tier 4: Cross-Cutting, Viewport Overflow & Accessibility (R5)
- **Horizontal Page Overflow Verification**:
  - Evaluates `document.documentElement.scrollWidth <= window.innerWidth` across 8 viewport/theme configurations:
    1. 1440px Desktop, theme `insource-dark`
    2. 1440px Desktop, theme `winter`
    3. 1024px Tablet, theme `insource-dark`
    4. 1024px Tablet, theme `winter`
    5. 768px Tablet, theme `insource-dark`
    6. 768px Tablet, theme `winter`
    7. 375px Mobile, theme `insource-dark`
    8. 375px Mobile, theme `winter`
- **Reduced-Motion Compliance (`prefers-reduced-motion: reduce`)**:
  - Emulates `prefers-reduced-motion: reduce` in Chromium.
  - Asserts pillar slider does NOT auto-advance (slider remains on slide 01 past 4.5s interval).
  - Asserts continuous marquee strip animation is disabled or halted.
- **Theme Switcher & Token Contrast**:
  - Toggles `document.documentElement.setAttribute('data-theme', ...)` between `insource-dark` and `winter`.
  - Asserts body background transitions from dark forest (`#0b110e`) to light alabaster (`#fbfcfb`).
  - Confirms high-contrast typography and sole brand accent `#95eb4b`.

---

## 4. Test Harness Directory Layout

```
tests/e2e/
├── cdp.ts                            # Headless Chromium & Chrome DevTools Protocol client
├── types.ts                          # Test result interfaces & suite types
├── tier1-routes.ts                   # Tier 1 tests (Build, 28 Routes, SEO & Assets)
├── tier2-pillars.ts                  # Tier 2 tests (Four Pillars Shelf & Phone)
├── tier3-industries.ts               # Tier 3 tests (Industries SVGs & Continuous Strip)
└── tier4-overflow-reduced-motion.ts  # Tier 4 tests (Overflow, Reduced Motion & Themes)

scripts/
├── run-e2e-tests.ts                  # Clean CLI runner for all tiers with report output
├── verify-routes.ts                  # Route verification utility
└── fetch-images.ts                   # Image fetch helper
```
