# BRIEFING — 2026-11-05T22:45:00Z

## Mission
Implement Milestone M1: Restructure #trust-metrics-bar into 4 separate .metric-card rounded cards, remove the top border on #pillars-auto-drawer (change border-y to border-b), implement scroll-driven ascending staircase animation with flat entry buffer and reduced-motion guard in input.css and animations.js fallback, and bump cache busters in head.ejs.

## 🔒 My Identity
- Archetype: implementer
- Roles: implementer, qa, specialist
- Working directory: /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/
- Original parent: abc3b609-e454-44b2-97fe-354d000d2671
- Milestone: M1 (Four Pillars Showcase Upgrade)
- Current Parent: 5ced8c98-9f14-4757-a9c9-7a3faecbbac5
- Active Milestone: M1 (Homepage Metrics Staircase & Divider Line Removal)

## 🔒 Key Constraints
- Exclusive write boundaries (original):
  - `views/pages/home.ejs` (Pillars section lines 121–217)
  - `public/js/animations.js` (`initServicePillarShowcase`)
  - `views/partials/head.ejs` (bump `animations.js?v=9` -> `?v=10`, `style.css?v=17` -> `?v=18`)
- Brand accent is strictly `#95eb4b` (`bg-secondary`).
- Theme legibility in both `insource-dark` and `winter`.
- No horizontal page overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
- Phone layout (<768px) unchanged: single photo with vertical fade, 2-column stats, dots, auto-advance, no peeking neighbours.
- Reduced motion: if `prefers-reduced-motion: reduce`, do not auto-advance slider or progress bar.
- Verification: `npm run build` must exit 0.
- Milestone M1 Exclusive Write Boundaries (2026-11-05):
  - `views/pages/home.ejs` (lines 70–95: `#trust-metrics-bar` and `#pillars-auto-drawer` border)
  - `src/styles/input.css` (scroll-driven staircase animation keyframes & reduced motion rules)
  - `public/js/animations.js` (`initTrustMetricsStaircase`)
  - `views/partials/head.ejs` (cache-busting query parameter bump)
- Cards must start horizontally aligned on the same row (within 2px max diff) at scrollY=0.
- As user scrolls down, card tops must form a strictly ascending staircase (`card[0].top > card[1].top > card[2].top > card[3].top`).
- Full-width horizontal divider line immediately underneath metrics cards must be removed by changing `border-y` to `border-b` on `#pillars-auto-drawer`.
- When `prefers-reduced-motion: reduce` is enabled, scroll-driven vertical displacement must not animate/transform.
- All 88 existing E2E tests must pass with 0 failures; `npm run build` must exit 0.

## Current Parent
- Conversation ID: 5ced8c98-9f14-4757-a9c9-7a3faecbbac5
- Updated: 2026-11-05T22:44:35Z

## Task Summary
- **What to build**: 4 individual rounded `.metric-card` elements in `#trust-metrics-bar` with tabular-nums counters and labels; remove `#pillars-auto-drawer` top border; scroll-driven ascending staircase animation in `input.css` with 0-15% entry buffer; JS fallback in `animations.js`; bump cache-busting queries in `head.ejs`.
- **Success criteria**:
  - Initial card tops within 2px at scrollY=0.
  - Scrolled card tops strictly ascending (`card[0].top > card[1].top > card[2].top > card[3].top`).
  - No top border on `#pillars-auto-drawer`.
  - Under `prefers-reduced-motion: reduce`, cards remain flat.
  - `npm run build` exits 0; all E2E tests pass.
- **Interface contracts**: PROJECT.md § Interface Contracts
- **Code layout**: PROJECT.md § Code Layout

## Key Decisions Made
- Use modern CSS Scroll-Driven Animations (`view-timeline: --trust-metrics-timeline block` and `animation-timeline: --trust-metrics-timeline`) with 0% to 15% flat buffer keyframes (`0%, 15% { transform: translateY(0px); } 100% { transform: translateY(var(--staircase-offset-y)); }`) to ensure perfect 0px diff at initial viewport entry.
- Restrict staircase transform to `>=768px` so 2-column mobile layout remains clean without vertical clipping.
- Provide vanilla JS rAF fallback with feature check `CSS.supports('(animation-timeline: view()) and (animation-range: entry)')`.
- Staggered offsets: Card 0 = 0px, Card 1 = -28px, Card 2 = -56px, Card 3 = -84px.
- Remove top divider line cleanly by changing `#pillars-auto-drawer` utility from `border-y` to `border-b`.

## Artifact Index
- `DISPATCH.md` — assignment from orchestrator
- `progress.md` — heartbeat and task checklist
- `handoff.md` — 5-component handoff report

## Change Tracker
- **Files modified**:
  - `views/pages/home.ejs`: Restructured `#trust-metrics-bar` into 4 `.metric-card` items and changed `border-y` to `border-b` on `#pillars-auto-drawer`
  - `src/styles/input.css`: Added scroll-driven staircase animation keyframes with 0-15% buffer and `@media (prefers-reduced-motion: reduce)` override
  - `public/js/animations.js`: Added `initTrustMetricsStaircase()` fallback and registered it on `DOMContentLoaded`
  - `views/partials/head.ejs`: Bumped cache-busting queries (`style.css?v=20`, `animations.js?v=11`)
  - `public/css/style.css`: Recompiled via `npm run build`
- **Build status**: Pass (`npm run build` exits 0; all 88 E2E tests pass with 0 failures)
- **Pending issues**: None

## Quality Status
- **Build/test result**: Pass (88/88 E2E tests passed; CDP staircase scroll verification passed: initial tops max diff 0.00px, scrolled ascending `card[0].top > card[1].top > card[2].top > card[3].top` true, top border false, reduced motion diff 0.00px)
- **Lint status**: Clean (TypeScript `tsc` exits 0)
- **Tests added/modified**: Verified all 88 existing tests across Tiers 1-4 and executed CDP programmatic staircase check

## Loaded Skills
- **daisyui**: `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/daisyui/SKILL.md`
- **web-design-guidelines**: `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/web-design-guidelines/SKILL.md`
- **frontend-design**: `/home/postlemons/Documents/GitHub/insource-eg/.agents/skills/frontend-design/SKILL.md`
- **modern-web-guidance**: `/home/postlemons/.gemini/config/plugins/modern-web-guidance-plugin/skills/modern-web-guidance/SKILL.md`
