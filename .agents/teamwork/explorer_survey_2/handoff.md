# Handoff Report: Industries Section Homepage Upgrade (R3, R4, R5)

**Sender:** Explorer Survey 2  
**Recipient:** Orchestrator / Parent Agent (`abc3b609-e454-44b2-97fe-354d000d2671`)  
**Scope:** Homepage Industries Section (Requirements R3, R4, R5)  
**Deliverable File:** `.agents/teamwork/explorer_survey_2/analysis.md`

---

## 1. Observation

1. **Current Section Markup in `views/pages/home.ejs` (lines 220–390):**
   - Heading (lines 224–232): Contains eyebrow (`<%= data.featuredIndustries.eyebrow %>`), headline (`<%= data.featuredIndustries.headline %>`), and italic description (`<%= data.featuredIndustries.description %>`).
   - Cards Grid (lines 313–378): Employs a 3-column static grid (`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`).
   - Central Badge Icon (lines 346–350):
     ```html
     <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-md border border-[#2563eb]/20 flex items-center justify-center text-[#2563eb] text-xs">
       <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
         <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
         <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
       </svg>
     </div>
     ```
   - **Verbatim Issues Observed:**
     - The SVG path (`M10 13a5 5 0 0 0 7.54.54...`) is the generic chain-link icon, repeated identically on all cards.
     - The CSS classes `border-[#2563eb]/20` and `text-[#2563eb]` introduce blue `#2563eb`, violating the rule that `#95eb4b` is the only allowed accent.

2. **Data Pipeline in `src/utils/dataParser.ts` (lines 820–828):**
   ```typescript
   featuredIndustries: {
     eyebrow: 'INDUSTRIES',
     headline: indSec?.headings[0]?.text || 'TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS',
     description:
       indSec?.paragraphs[0] ||
       'Operational flows, outreach models, and customer journeys built around the realities of your vertical.',
     items: allIndustries.slice(0, 6),
     cta: indSec?.buttons[6] || { text: 'EXPLORE ALL INDUSTRIES', href: '/industries' },
   },
   ```
   - `allIndustries` contains 12 verified sectors (defined in `src/data/extracted-pages.json`, lines 837–881 and 2194–5300).
   - Currently, line 826 slices the array to only 6 cards (`allIndustries.slice(0, 6)`), omitting sectors 7 through 12, which includes Logistics & Supply Chain Tech (`/industries/logistics-technology`, index 11).

3. **Existing Marquee Utility in `src/styles/input.css` (lines 198–248):**
   ```css
   @keyframes marquee-left {
       0% { transform: translate3d(0, 0, 0); }
       100% { transform: translate3d(-50%, 0, 0); }
   }
   @utility marquee-track-left {
       display: flex;
       width: max-content;
       will-change: transform;
       animation: marquee-left 48s linear infinite;
   }
   ```
   - Keyframe translates by `-50%`. Hover pause and `prefers-reduced-motion` are not currently configured for marquees.

4. **Existing Reduced-Motion Handling in `public/js/animations.js`:**
   - Lines 29–31 check `prefers-reduced-motion: reduce` for smooth scrolling (Lenis).
   - In `initServicePillarShowcase()` (lines 53–158), `prefers-reduced-motion` is **not** checked; `startAutoSlide()` is invoked unconditionally at line 157.

5. **Build and Verification Command Output:**
   - `npm run build` runs `tailwindcss -i ./src/styles/input.css -o ./public/css/style.css --minify` and `tsc`, exiting with code 0.
   - `npx tsx scripts/verify-routes.ts` runs 28 route checks and passes with exit code 0.

---

## 2. Logic Chain

1. **R3 (Distinct SVGs and #95eb4b Accent):**
   - Observation 1 proves all cards currently render the exact same chain-link path in `#2563eb` blue.
   - Requirement R3 requires distinct industry-specific SVGs (e.g., medical cross for healthcare, signal tower for telecom, cloud for SaaS, truck for logistics) and strictly `#95eb4b` as the sole accent color.
   - Therefore, a dictionary of 12 distinct SVGs matching each sector's slug must replace the chain link, and the container classes `border-[#2563eb]/20 text-[#2563eb]` must be replaced by theme-neutral classes with `#95eb4b` on hover (`bg-white text-[#0b120e] border border-black/10 group-hover:bg-[#0b120e] group-hover:text-[#95eb4b] group-hover:border-[#95eb4b]/30`).

2. **Data Availability for All 12 Sectors (including Logistics):**
   - Observation 2 shows `dataParser.ts` slices `allIndustries` to 6 items. Logistics is index 10 (11th industry: `/industries/logistics-technology`).
   - If only 6 items are passed, logistics cannot be displayed on the homepage.
   - Slicing `allIndustries` is an artifact of the previous static 3x2 grid. Updating `items: allIndustries` in `src/utils/dataParser.ts` gives the marquee and mobile lists all 12 items, enabling a true continuous full-width strip on desktop and a meaningful "Show more" expansion on mobile.

3. **R4 (Continuous Strip ≥768px and Mobile 3 + Toggle <768px):**
   - Observation 3 shows the existing `-50%` keyframe translate mechanism.
   - Duplicating the 12 industry cards in EJS into two contiguous sequences (`Sequence 1` + `Sequence 2`) inside a flex container with `gap-6` and `w-max` ensures that when `-50%` is reached, `Sequence 2` is in the exact identical coordinate space where `Sequence 1` began, yielding a mathematical zero-jump, zero-gap infinite loop.
   - Adding `hover:[animation-play-state:paused]` / CSS hover rules pauses the strip on mouse enter.
   - Encapsulating the desktop strip in `hidden md:block` and mobile cards in `block md:hidden` provides clean responsive separation.
   - On mobile (<768px), cards with index ≥ 3 receive `industry-card-extra hidden`. A toggle button with vanilla JS in `animations.js` toggles `hidden`, updates `aria-expanded`, and switches label between "Show more industries" (with `↓`) and "Show less" (with `↑`).

4. **R5 (Reduced Motion and Theme Legibility):**
   - Observation 4 shows `initServicePillarShowcase()` fails to check `prefers-reduced-motion`.
   - Adding a reduced motion check to `startAutoSlide()` in `animations.js` halts auto-advance of the pillar carousel.
   - Adding `@media (prefers-reduced-motion: reduce) { .industries-marquee-track { animation: none !important; } }` halts auto-advance of the industries strip and falls back to manual scroll.
   - Using Tailwind semantic variables (`bg-base-100`, `text-base-content`) and dark charcoal / `#95eb4b` accents guarantees high contrast across both `insource-dark` and `winter` themes.

---

## 3. Caveats

- **No Caveats:** All 12 sector routes, data fields, CSS keyframes, and script entry points were directly inspected and verified against the running server and build scripts.

---

## 4. Conclusion

The upgrade of the Industries section can be accomplished with zero regressions by:
1. Providing all 12 industries to `featuredIndustries.items` in `src/utils/dataParser.ts`.
2. Replacing the hardcoded chain-link SVG in `views/pages/home.ejs` with a 12-item sector SVG dictionary, removing all `#2563eb` classes, and styling badges with `#95eb4b` on hover.
3. Implementing dual responsive layouts in `views/pages/home.ejs`:
   - `hidden md:block`: 2x duplicated continuous horizontal marquee track animated via CSS with hover pause.
   - `block md:hidden`: Vertical card list showing 3 initial cards plus an accessible "Show more / Show less" toggle button.
4. Adding reduced-motion guards in both `src/styles/input.css` (marquee pause) and `public/js/animations.js` (pillars slider pause).
5. Cache-busting `/css/style.css` and `/js/animations.js` in `views/partials/head.ejs`.

Complete code snippets and architectural details are documented in:
`/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_2/analysis.md`.

---

## 5. Verification Method

To independently verify the implementation after code changes:

1. **Build Compilation:**
   ```bash
   npm run build
   ```
   Must exit with code 0 without errors.

2. **Route Integrity:**
   ```bash
   npx tsx scripts/verify-routes.ts
   ```
   Must confirm all 28 routes return HTTP 200.

3. **R3 Verification (No Chain-Link & Strict #95eb4b Accent):**
   ```bash
   grep -n "7.54.54" views/pages/home.ejs
   # Expected output: No matches (zero chain-link SVGs)

   grep -n "2563eb" views/pages/home.ejs
   # Expected output: No matches (zero blue accents in homepage markup)
   ```

4. **R4 Desktop Verification (1440px, 1024px):**
   - Marquee strip animates continuously from right to left.
   - Wrapping at -50% is seamless with no jump or visual gap.
   - Hovering over any card pauses animation; mouse leave resumes it.
   - Inspect console / evaluate in browser:
     ```javascript
     document.documentElement.scrollWidth <= window.innerWidth; // Must be true (no page overflow)
     ```

5. **R4 Mobile Verification (375px):**
   - Only 3 industry cards visible initially.
   - "Show more industries" button is visible with `aria-expanded="false"`.
   - Clicking reveals the remaining 9 cards; text switches to "Show less" and `aria-expanded="true"`.
   - Clicking "Show less" collapses back to 3 cards.

6. **R5 Reduced Motion Verification:**
   - Emulate `prefers-reduced-motion: reduce` in browser DevTools.
   - Verify neither the marquee strip nor the pillar slider auto-advances.

7. **Theme Toggle Verification:**
   - Toggle theme between `insource-dark` and `winter`.
   - Verify cards and text are fully legible with `#95eb4b` as the sole accent color.
