# Dispatch for Worker M1

You are Worker M1 (teamwork_preview_worker).
Your working directory is:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1

MANDATORY FIRST STEP: Read the user request at:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/ORIGINAL_REQUEST.md
Specifically read the latest section under '## 2026-11-05T22:31:02Z'.
Also read:
- Project architecture & contracts: `/home/postlemons/Documents/GitHub/insource-eg/PROJECT.md`
- Explorer findings: `/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/handoff.md`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Boundaries for Milestone M1:
You own exclusively:
1. `views/pages/home.ejs` (lines 70–95: `#trust-metrics-bar` and `#pillars-auto-drawer` border)
2. `src/styles/input.css` (scroll-driven staircase animation keyframes & reduced motion rules)
3. `public/js/animations.js` (`initTrustMetricsStaircase`)
4. `views/partials/head.ejs` (cache-busting query parameter bump)

Implementation Instructions:
1. In `views/pages/home.ejs`:
   - Replace the single-card wrapper around `#trust-metrics-bar` with 4 separate `.metric-card` rounded cards inside a responsive grid (`grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6`).
   - Each card contains only the metric number (`.stat-counter` with `tabular-nums`) and its label.
   - On `#pillars-auto-drawer` (line 92), change `border-y` to `border-b` to eliminate the unwanted full-width horizontal divider line underneath `#trust-metrics-bar`.
2. In `src/styles/input.css`:
   - Add the scroll-driven staircase animation rules under `@media (min-width: 768px)` using `@supports ((animation-timeline: view()) and (animation-range: entry))`.
   - Use keyframes with flat entry buffer (`0%, 15% { transform: translateY(0px); }` and `100% { transform: translateY(var(--staircase-offset-y)); }`).
   - Staggered offsets: Card 0 = `0px`, Card 1 = `-28px`, Card 2 = `-56px`, Card 3 = `-84px`.
   - Add `@media (prefers-reduced-motion: reduce)` rule disabling animation and transform.
3. In `public/js/animations.js`:
   - Implement `initTrustMetricsStaircase()` as a progressive enhancement fallback with `requestAnimationFrame`, reduced-motion check, and native CSS feature detection.
   - Call it on `DOMContentLoaded`.
4. In `views/partials/head.ejs`:
   - Bump cache-busting query parameters (`style.css?v=N`, `animations.js?v=N`).
5. Verification:
   - Run `npm run build` to recompile Tailwind CSS and verify TypeScript.
   - Run `npx tsx scripts/run-e2e-tests.ts` to verify all 88 existing tests pass with 0 failures.
   - Run CDP test check (as specified in explorer 1 handoff) to verify initial horizontal alignment within 2px and scrolled ascending staircase.
6. Write your complete handoff report to:
   `/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/handoff.md`.

## 2026-11-05T22:44:35Z
You are Worker M1 (teamwork_preview_worker).
Your working directory is:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1

MANDATORY FIRST STEP: Read the user request at:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/ORIGINAL_REQUEST.md
Specifically read the latest section under '## 2026-11-05T22:31:02Z'.
Also read your full dispatch instructions at:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/DISPATCH.md
And reference files:
- Project architecture & contracts: /home/postlemons/Documents/GitHub/insource-eg/PROJECT.md
- Explorer findings & implementation blueprint: /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Boundaries for Milestone M1:
You own exclusively:
1. views/pages/home.ejs (lines 70–95: #trust-metrics-bar and #pillars-auto-drawer top border)
2. src/styles/input.css (scroll-driven staircase animation keyframes & reduced motion rules)
3. public/js/animations.js (initTrustMetricsStaircase)
4. views/partials/head.ejs (cache-busting query parameter bump)

Implement the changes per the blueprint in explorer_survey_1/handoff.md:
1. Restructure #trust-metrics-bar into 4 separate .metric-card rounded cards containing only .stat-counter (with tabular-nums) and label.
2. Remove top border on #pillars-auto-drawer (change border-y to border-b).
3. Add CSS scroll-driven staircase animation with 0-15% entry buffer and prefers-reduced-motion override in input.css.
4. Implement JS fallback initTrustMetricsStaircase in animations.js.
5. Bump cache buster in head.ejs.
6. Run `npm run build` and `npx tsx scripts/run-e2e-tests.ts`.
7. Verify initial card tops within 2px and scrolled strictly ascending staircase (card[0].top > card[1].top > card[2].top > card[3].top).
8. Write handoff report to /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/handoff.md. Send message when done.
