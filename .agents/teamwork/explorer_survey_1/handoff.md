# Handoff Report: Four Pillars Showcase Survey (R1 & R2)

**Sender:** Explorer 1  
**Recipient:** Orchestrator / Implementer  
**Working Directory:** `/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/`  
**Handoff Type:** Hard  

---

## 1. Observation

1. **Footer CTA "Shelf" Reference (`views/partials/footer.ejs`, lines 21–55):**
   ```html
   <div class="flex items-stretch gap-2.5 sm:gap-3.5 min-h-[320px] sm:min-h-[370px]">
     <!-- Left Architectural Green Shelf Panel (Flush Outer Left Corners) -->
     <div
       aria-hidden="true"
       class="hidden md:block md:w-[14%] lg:w-[16%] shrink-0 rounded-r-[24px] sm:rounded-r-[28px] rounded-l-none bg-[#95eb4b]"
     ></div>

     <!-- Center Main Green CTA Banner -->
     <div class="flex-1 rounded-none md:rounded-[24px] sm:md:rounded-[28px] bg-[#95eb4b] text-[#0b120e] px-6 py-11 sm:px-12 sm:py-14 lg:px-16 lg:py-16 flex flex-col justify-center">
       ...
     </div>

     <!-- Right Architectural Green Shelf Panel (Flush Outer Right Corners) -->
     <div
       aria-hidden="true"
       class="hidden md:block md:w-[14%] lg:w-[18%] shrink-0 rounded-l-[24px] sm:rounded-l-[28px] rounded-r-none bg-[#95eb4b]"
     ></div>
   </div>
   ```
   *Visual grammar:* 3-panel flex layout. Left panel has square outer left corners (`rounded-l-none`) and rounded inner right corners (`rounded-r-[24px] sm:rounded-r-[28px]`). Center panel has rounded inner corners (`rounded-[24px] sm:rounded-[28px]`). Right panel has square outer right corners (`rounded-r-none`) and rounded inner left corners (`rounded-l-[24px] sm:rounded-l-[28px]`). Gap between panels is `gap-2.5 sm:gap-3.5`. On mobile (`< md`), the side panels are `hidden md:block` and the center panel is full width.

2. **Current Pillar Drawer Markup (`views/pages/home.ejs`, lines 121–217):**
   ```html
   <div
     id="pillars-auto-drawer"
     class="relative max-w-[1380px] mx-auto rounded-[26px] sm:rounded-[36px] bg-base-200/85 border border-base-content/10 overflow-hidden shadow-lg"
   >
     <div
       id="pillars-drawer-track"
       class="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
     >
       ...
     </div>
     <div role="tablist" aria-label="Core capability slides" class="absolute bottom-4 left-6 sm:bottom-6 sm:left-10 lg:bottom-8 lg:left-16 z-20 inline-flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 lg:p-0 rounded-full bg-base-100/80 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border border-base-content/10 lg:border-transparent">
       ...
       <span id="pillars-slide-counter" class="ml-1.5 sm:ml-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-base-content/70 lg:text-base-content/55 tabular-nums">01 / 04</span>
     </div>
   </div>
   ```
   *Visual & structure:* Single card. Only 1 slide visible at any time. No peeking neighbours. No progress bar. No prev/next buttons.

3. **Current Animation Controller (`public/js/animations.js`, lines 53–158):**
   - Controls `#pillars-auto-drawer`, `#pillars-drawer-track`, dots, and `#pillars-slide-counter`.
   - Uses `setInterval(..., 4500)`.
   - On `mouseenter`, calls `clearInterval`. On `mouseleave`, restarts full interval.
   - On `touchstart` and `touchend`, handles horizontal swipes with threshold 45px.
   - Missing: progress bar animation, pausable timer (preserving elapsed time), prev/next button handlers, reduced-motion bypass.

4. **Brand Tokens & Build (`src/styles/input.css`, `package.json`):**
   - Brand accent is strictly `#95eb4b`, mapped to `var(--color-primary)` and `var(--color-secondary)` in both `insource-dark` and `winter` themes.
   - No custom CSS rules exist for `.pillars-` or `#pillars-auto-drawer`; purely Tailwind v4 utilities.
   - Cache buster exists in `views/partials/head.ejs`: `style.css?v=17` and `animations.js?v=9`.

---

## 2. Logic Chain

1. **Mapping R1 & R2 Breakpoint Behaviour:**
   - From Observation 1, the footer CTA uses `hidden md:block` (768px breakpoint) to switch between full-width single panel on mobile and 3-panel shelf on desktop.
   - Requirement R2 mandates: *"Below the tablet breakpoint, the pillar section keeps its current design: single photo with vertical fade, 2-column stats, dots and auto-advance. At 375px, the pillar section looks like the current design: no peeking neighbours, no layout breakage, and auto-advance and dots still work."*
   - Therefore, structuring `#pillars-auto-drawer` as a flex container with `#pillars-shelf-prev` (`hidden md:flex`) and `#pillars-shelf-next` (`hidden md:flex`) flanking the center card guarantees that at `< 768px`, the side panels vanish, the center card occupies 100% width, and the phone layout remains byte-for-byte identical to the current design.

2. **Mirroring the Footer CTA Shelf Visual Geometry:**
   - From Observation 1, the shelf appearance is defined by asymmetric border radii:
     - Left panel: `rounded-r-[24px] sm:rounded-r-[28px] rounded-l-none`
     - Center panel: `rounded-[24px] sm:rounded-[28px]`
     - Right panel: `rounded-l-[24px] sm:rounded-l-[28px] rounded-r-none`
     - Spacing: `md:gap-3.5 lg:gap-4.5`
   - Applying these exact utility classes to the left shelf preview, center card, and right shelf preview guarantees that the pillar showcase visually echoes the footer CTA shelf and neighbouring homepage card radii (`28px`).

3. **Prev/Next Navigation & Modulo Wrapping:**
   - From Observation 2, `totalSlides = 4`. Modulo arithmetic `((index % 4) + 4) % 4` allows seamless bidirectional wrapping:
     - Prev from 01 wraps to 04.
     - Next from 04 wraps to 01.
   - Adding `<button type="button" id="pillars-btn-prev" aria-label="Previous slide">` and `<button type="button" id="pillars-btn-next" aria-label="Next slide">` within the controls bar (hidden on mobile via `hidden md:inline-flex`) fulfills R1 without cluttering the mobile UI.
   - Making the shelf panels themselves interactive (`role="button"`, `tabindex="0"`) with Enter/Space support adds intuitive desktop UX and exceeds accessibility baselines.

4. **Pausable Progress Bar & Timer Architecture:**
   - From Observation 3, `setInterval` cannot pause mid-fill or resume remaining milliseconds.
   - By switching to a `requestAnimationFrame` loop tracking `elapsed` against `intervalMs = 4500`:
     - Hover (`mouseenter`) pauses rAF and preserves `elapsed`.
     - Mouseleave resumes rAF with `startTime = performance.now() - elapsed`.
     - Slide changes (manual or automatic) call `resetProgressAndTimer()`: sets `progressBar.style.width = '0%'`, clears `elapsed`, and begins fresh 4500ms cycle.
     - `prefers-reduced-motion: reduce` prevents rAF from starting, fulfilling R5.

---

## 3. Caveats

1. **No Source Code Modified:** Explorer 1 is strictly read-only. No modifications have been made to `views/pages/home.ejs`, `public/js/animations.js`, or other source files. All proposals are documented in `analysis.md`.
2. **Cache Busting Version:** When the implementer edits `public/js/animations.js` and/or styles, remember to increment the query parameters in `views/partials/head.ejs` (e.g. `animations.js?v=10`).
3. **Alternative Evaluated:** A single continuous multi-slide track with cloned slides was evaluated but rejected because peeking a full slide horizontally results in cut-off text on the left text column, directly violating acceptance criterion *"no text is clipped or overlapping"*. The 3-panel architectural shelf is cleaner, robust, and directly models `views/partials/footer.ejs`.

---

## 4. Conclusion

The Four Pillars upgrade (R1 & R2) can be implemented with zero regressions by:
1. Updating `views/pages/home.ejs` around `#pillars-auto-drawer` with:
   - Left peeking shelf panel (`hidden md:flex`, `rounded-r-[28px] rounded-l-none`, previous pillar image/badge)
   - Center active drawer (`flex-1`, `rounded-[28px]`, full slide content)
   - Right peeking shelf panel (`hidden md:flex`, `rounded-l-[28px] rounded-r-none`, next pillar image/badge)
   - Progress bar (`#pillars-progress-bar`, `hidden md:block`) along the top edge of the active drawer.
   - Prev / Next buttons (`#pillars-btn-prev`, `#pillars-btn-next`, `hidden md:inline-flex`) inside the controls cluster.
2. Replacing `initServicePillarShowcase` in `public/js/animations.js` with the rAF-driven pausable timer, shelf panel sync, and reduced-motion guard.

Full markup and JavaScript implementations are provided in:
`/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/analysis.md`

---

## 5. Verification Method

1. **Layout & Responsive Verification:**
   - Load homepage at `1440px` and `1024px`:
     - Verify active slide is centered.
     - Verify left shelf panel shows previous pillar (Pillar 04 on initial load) with flush outer left edge and rounded inner right edge.
     - Verify right shelf panel shows next pillar (Pillar 02 on initial load) with rounded inner left edge and flush outer right edge.
     - Verify progress bar along top edge fills over 4.5 seconds.
   - Load homepage at `375px`:
     - Verify left and right shelf panels are completely hidden (`display: none`).
     - Verify center card takes full width with single photo vertical fade and 2-column stats.
     - Verify dots and auto-advance still function normally.
     - Verify no horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).

2. **Interactive Controls & Accessibility:**
   - Click Next button or press Enter while focused on it: verify slide advances from 01 to 02, counter updates to `02 / 04`, progress bar restarts at 0%, and shelf panels update to 01 (left) and 03 (right).
   - Click Prev button: verify wrapping from 01 to 04, and vice versa.
   - Hover cursor over `#pillars-auto-drawer`: verify timer and progress bar pause immediately. Move cursor away: verify progress bar resumes from where it paused.
   - Click left or right shelf panel directly: verify it navigates to previous/next slide.

3. **Motion & Themes:**
   - Enable `prefers-reduced-motion: reduce`: verify auto-advance and progress bar do not run.
   - Toggle theme between `insource-dark` and `winter`: verify all text, borders, and images remain legible, and `#95eb4b` is the only accent color.
