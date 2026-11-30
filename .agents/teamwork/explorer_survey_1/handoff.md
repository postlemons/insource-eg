# Investigation & Architectural Handoff Report: Homepage Trust Metrics Bar & Divider Line Removal

**Agent**: Explorer Survey 1 (`teamwork_preview_explorer`)  
**Working Directory**: `/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1`  
**Date**: 2026-11-05T22:43:00Z  
**Parent Conversation ID**: `5ced8c98-9f14-4757-a9c9-7a3faecbbac5`  
**Task**: Investigate `#trust-metrics-bar`, the 4 metrics cards, `.stat-counter`, `.tabular-nums`, and the divider line between metrics and `#pillars-auto-drawer`; establish architecture for scroll-driven ascending staircase transformation, reduced motion, and dual-theme support.

---

## 1. Observation

### 1.1 Existing Code Locations & Current Markup
- **Section Definition**: `views/pages/home.ejs` (lines 70–89)
  ```html
  <!-- 02 // FLOATING ROUNDED TRUST & METRICS BAR -->
  <section id="trust-metrics-bar" class="relative z-10 px-3 sm:px-6 mt-2 sm:mt-4">
    <div class="max-w-[1380px] mx-auto rounded-[22px] sm:rounded-[28px] bg-base-200/90 border border-base-content/10 overflow-hidden shadow-sm reveal-fade-up">
      <div class="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-base-content/10">
        <% data.metrics.forEach(function(metric) { %>
          <div class="p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <strong
              class="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-none text-base-content tabular-nums stat-counter"
              data-target="<%= metric.value %>"
              data-suffix="<%= metric.suffix %>"
            >
              <%= metric.rawValue %>
            </strong>
            <span class="mt-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-base-content/70 leading-snug">
              <%= metric.label %>
            </span>
          </div>
        <% }); %>
      </div>
    </div>
  </section>
  ```
- **Navigation Reference**: `views/pages/home.ejs` (lines 56–66)
  The hero scroll indicator links to `#trust-metrics-bar`:
  ```html
  <a href="#trust-metrics-bar" id="hero-scroll-indicator" ...>
  ```
- **Data Source**: `src/utils/dataParser.ts` (lines 792–821)
  The 4 metrics are defined in `homeData.metrics`:
  1. `value: 8`, `suffix: '+'`, `rawValue: '8+'`, `label: 'Years of CX & outbound leadership'`
  2. `value: 200`, `suffix: '+'`, `rawValue: '200+'`, `label: 'Agents, SDRs & tech strategists'`
  3. `value: 4`, `suffix: ''`, `rawValue: '4'`, `label: 'Operational sites across Egypt & GCC'`
  4. `value: 100`, `suffix: '%'`, `rawValue: '100%'`, `label: 'Enterprise security standards'`
- **Numeric Counter Animation**: `public/js/animations.js` (lines 574–601)
  Queries `.stat-counter` elements and executes an easeOutExpo count animation to `data-target` with `data-suffix` using Anime.js when intersected.

### 1.2 Unwanted Divider Line Origin
- **Section Definition**: `views/pages/home.ejs` (line 92)
  ```html
  <section id="pillars-auto-drawer" class="relative py-16 sm:py-20 lg:py-28 cv-auto w-full overflow-hidden bg-base-100 dark:bg-[#0a0a0c] text-base-content border-y border-base-content/10 transition-colors duration-300">
  ```
  The utility `border-y` applies `border-top-width: 1px` and `border-bottom-width: 1px`. The top border is the exact full-width horizontal divider line highlighted with the red arrow in `media_1793917535216.png`.

### 1.3 Geometric Measurements in Headless Chromium via CDP
We programmatically queried the layout of `#trust-metrics-bar` at viewport 1440x900 (`scrollY = 0`):
- `window.innerHeight`: 900px
- `scrollY`: 0px
- `barTop`: 966.70px
- `barBottom`: 1145.20px
- `barHeight`: 178.5px
- In a synthetic test where the hero was 850px high:
  - Initial `barTop` at `scrollY = 0`: 878px. Because 878px < 900px, the section had already entered the bottom 22px of the viewport.
  - If a scroll animation starts linearly at `entry 0%`, the cards at `scrollY = 0` start interpolating immediately (resulting in a 5.24px delta).
  - Adding a flat entry buffer (`0%, 15% { transform: translateY(0px); }`) locks all 4 cards to `translateY(0px)` (`initialMaxDiff = 0.00px <= 2px`) until user scroll begins.
  - After scrolling to `scrollY = 450px`, the card tops measured:
    `Card 0: 428.00px`, `Card 1: 408.82px`, `Card 2: 389.65px`, `Card 3: 370.47px`.
    Ascending check (`card[0].top > card[1].top > card[2].top > card[3].top`) is strictly satisfied.

### 1.4 Test Suite Baseline
- `npx tsx scripts/run-e2e-tests.ts`: All 88 tests in Tiers 1–4 currently pass with 0 failures.

---

## 2. Logic Chain

1. **Card Separation & Minimalism**:
   - *Observation*: `home.ejs` currently wraps all 4 items inside a single `rounded-[28px]` container with internal `divide-x` borders.
   - *Requirement*: Restyle `#trust-metrics-bar` into 4 separate, individually bordered rounded cards that contain only the existing metric number (`.stat-counter` with `tabular-nums`) and its label.
   - *Deduction*: Remove the outer wrapper's background, border, and `divide-x`. Convert the grid into a container `grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6`. Wrap each of the 4 items in an independent `.metric-card` element possessing `rounded-[22px] sm:rounded-[26px]`, `border border-base-content/10`, and `bg-base-200/90`.

2. **Divider Line Removal**:
   - *Observation*: The horizontal line below the metrics bar is rendered by `border-y border-base-content/10` on `#pillars-auto-drawer` (`home.ejs:92`).
   - *Deduction*: Changing `border-y` to `border-b` removes the top border entirely, seamlessly eliminating the line without altering the bottom border or any carousel behaviour.

3. **Ascending Staircase Scroll Dynamics**:
   - *Observation*: Target visual `media_1793917472861.png` shows Card 0 (left) lowest down, Card 1 higher, Card 2 higher, Card 3 (right) highest up.
   - *Coordinate Space*: In DOM coordinates, Y increases downwards from the top of the viewport. Therefore, higher elements have smaller `top` coordinates. A strictly ascending left-to-right staircase requires `card[0].top > card[1].top > card[2].top > card[3].top`.
   - *Initial State Requirement*: At `scrollY = 0`, all 4 cards must share the same top coordinate within 2px.
   - *Mechanism*: Using modern CSS Scroll-Driven Animations (`view-timeline: --trust-metrics-timeline block` on `#trust-metrics-bar` and `animation-timeline: --trust-metrics-timeline` on `.metric-card`), we assign staggered negative vertical offsets:
     - Card 0: `0px`
     - Card 1: `-28px`
     - Card 2: `-56px`
     - Card 3: `-84px`
   - *Keyframe Buffer*: Setting `0%, 15% { transform: translateY(0px); }` and `100% { transform: translateY(var(--staircase-y)); }` guarantees that when the page is at `scrollY = 0`, the displacement remains 0px for all cards. As the user scrolls into the section, Card 1 steps up 28px, Card 2 steps up 56px, and Card 3 steps up 84px.

4. **Reduced Motion & Accessibility**:
   - *Requirement*: When `prefers-reduced-motion: reduce` is active, disable scroll-driven vertical displacement.
   - *Deduction*: In `@media (prefers-reduced-motion: reduce)`, set `.metric-card { animation: none !important; transform: none !important; }`. In the JS fallback, detect `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and return early without transforming.

5. **Dual-Theme Compatibility**:
   - *Tokens*: `bg-base-200/90` and `border-base-content/10` automatically adapt between themes:
     - `insource-dark`: `base-200` is `#121c17` (deep dark forest green/black), text is `#f5f8f3` (alabaster).
     - `winter`: `base-200` is `#f2f6f0` (clean off-white), text is `#1b2620` (charcoal).
   - *Contrast*: Meets WCAG AAA requirements in both themes.

---

## 3. Caveats

1. **Mobile Breakpoint (<768px)**:
   - On mobile screens (e.g. 375px), cards are arranged in a 2x2 grid (`grid-cols-2`). Vertical staircase displacement on a 2x2 grid would cause awkward overlapping and misaligned rows. Therefore, the staircase transform must be restricted to tablet and desktop viewports (`@media (min-width: 768px)`).
2. **Interaction with `.reveal-fade-up`**:
   - `.reveal-fade-up` in `src/styles/input.css` applies `transform: translate3d(0, 26px, 0)` during entrance. If placed on `.metric-card`, it would collide with `transform: translateY(...)`. To prevent conflict, apply `.reveal-fade-up` to the parent container grid only, while `.metric-card` exclusively owns the staircase transform.
3. **Browser Support Strategy**:
   - Native CSS Scroll-Driven Animations (`view-timeline`) are supported in Chromium 115+, Edge 115+, and Safari 26+. To support Firefox and older engines seamlessly, a progressive enhancement JavaScript fallback in `public/js/animations.js` is provided.

---

## 4. Conclusion & Concrete Architectural Blueprint

### Component 1: `views/pages/home.ejs` (Lines 70–93)
Replace the current single-card wrapper with 4 individual cards and change `border-y` to `border-b` on `#pillars-auto-drawer`:

```html
  <!-- 02 // FLOATING ROUNDED TRUST & METRICS BAR -->
  <section id="trust-metrics-bar" class="relative z-10 px-3 sm:px-6 mt-4 sm:mt-6 mb-8 sm:mb-12">
    <div class="max-w-[1380px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 trust-metrics-grid reveal-fade-up">
      <% data.metrics.forEach(function(metric, idx) { %>
        <div
          class="metric-card metric-card-<%= idx %> rounded-[20px] sm:rounded-[26px] bg-base-200/90 border border-base-content/10 p-5 sm:p-7 lg:p-8 flex flex-col justify-between shadow-xs transition-colors"
        >
          <strong
            class="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-none text-base-content tabular-nums stat-counter"
            data-target="<%= metric.value %>"
            data-suffix="<%= metric.suffix %>"
          >
            <%= metric.rawValue %>
          </strong>
          <span class="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-base-content/70 leading-snug">
            <%= metric.label %>
          </span>
        </div>
      <% }); %>
    </div>
  </section>

  <!-- 03 // FOUR PILLARS OF OPERATIONAL SCALE (DUAL-IMAGE STAGGERED SHOWCASE + AUTO-ADVANCING INTERACTIVE TAB LIST) -->
  <section id="pillars-auto-drawer" class="relative py-16 sm:py-20 lg:py-28 cv-auto w-full overflow-hidden bg-base-100 dark:bg-[#0a0a0c] text-base-content border-b border-base-content/10 transition-colors duration-300">
```

### Component 2: `src/styles/input.css` (Add to styles)
Append the scroll-driven staircase animation rules:

```css
/* Scroll-Driven Ascending Staircase for Homepage Trust Metrics */
@media (min-width: 768px) {
  @supports ((animation-timeline: view()) and (animation-range: entry)) {
    #trust-metrics-bar {
      view-timeline: --trust-metrics-timeline block;
    }

    .trust-metrics-grid .metric-card {
      animation: staircase-step linear both;
      animation-timeline: --trust-metrics-timeline;
      animation-range: entry 0% cover 65%;
      will-change: transform;
    }

    .trust-metrics-grid .metric-card-0 {
      --staircase-offset-y: 0px;
    }
    .trust-metrics-grid .metric-card-1 {
      --staircase-offset-y: -28px;
    }
    .trust-metrics-grid .metric-card-2 {
      --staircase-offset-y: -56px;
    }
    .trust-metrics-grid .metric-card-3 {
      --staircase-offset-y: -84px;
    }

    @keyframes staircase-step {
      0%, 15% {
        transform: translateY(0px);
      }
      100% {
        transform: translateY(var(--staircase-offset-y));
      }
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .trust-metrics-grid .metric-card {
    animation: none !important;
    transform: none !important;
  }
}
```

### Component 3: `public/js/animations.js` (Fallback & Coordination)
Add helper function `initTrustMetricsStaircase()` called on `DOMContentLoaded`:

```javascript
function initTrustMetricsStaircase() {
  var bar = document.getElementById('trust-metrics-bar');
  if (!bar) return;
  var cards = bar.querySelectorAll('.metric-card');
  if (cards.length < 4) return;

  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (motionQuery && motionQuery.matches) return;

  // Let native CSS scroll-driven animations execute on compositor if supported
  if (window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
    return;
  }

  // Progressive enhancement fallback for non-supporting browsers
  var ticking = false;
  var offsets = [0, -28, -56, -84];

  function update() {
    if (window.innerWidth < 768) {
      cards.forEach(function(c) { c.style.transform = 'none'; });
      ticking = false;
      return;
    }

    var rect = bar.getBoundingClientRect();
    var windowH = window.innerHeight;
    var enterY = windowH;
    var exitY = windowH * 0.35;
    var progress = 0;

    if (rect.top >= enterY) {
      progress = 0;
    } else if (rect.top <= exitY) {
      progress = 1;
    } else {
      progress = Math.max(0, Math.min(1, (enterY - rect.top) / (enterY - exitY)));
    }

    // Apply keyframe buffer: 0 to 15% scroll progress holds at 0
    var easedProgress = progress <= 0.15 ? 0 : (progress - 0.15) / 0.85;

    cards.forEach(function(card, idx) {
      var dy = offsets[idx] * easedProgress;
      card.style.transform = 'translateY(' + dy.toFixed(2) + 'px)';
    });

    ticking = false;
  }

  window.addEventListener('scroll', function() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', function() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}
```

### Component 4: Cache-Busting Bump
In `views/partials/head.ejs`: bump stylesheet and script versions from `?v=10` to `?v=11`.

---

## 5. Verification Method

### 5.1 Programmatic CDP Test Specification
The implementer can verify all acceptance criteria using the headless Chromium test runner with this test block (can be added to `tests/e2e/tier4-overflow-reduced-motion.ts` or a new test):

```typescript
// Test: Trust metrics staircase scroll transformation and divider line removal
await page.setViewport(1440, 900, false);
await page.navigate(baseUrl, 600);
await page.evaluate('window.scrollTo(0, 0)');
await page.sleep(150);

// 1. Initial scroll position check (same top coordinate within 2px)
const initialTops = await page.evaluate(`
  (() => {
    const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
    return cards.map(c => c.getBoundingClientRect().top);
  })()
`);
if (initialTops.length !== 4) throw new Error('Expected 4 metric cards, found ' + initialTops.length);
const initialMaxDiff = Math.max(...initialTops) - Math.min(...initialTops);
if (initialMaxDiff > 2) {
  throw new Error('Initial card tops differ by > 2px: ' + initialMaxDiff + 'px');
}

// 2. Scrolled position check (strictly ascending staircase)
await page.evaluate('window.scrollTo(0, 500)');
await page.sleep(150);
const scrolledTops = await page.evaluate(`
  (() => {
    const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
    return cards.map(c => c.getBoundingClientRect().top);
  })()
`);
const isAscending = scrolledTops[0] > scrolledTops[1] &&
                    scrolledTops[1] > scrolledTops[2] &&
                    scrolledTops[2] > scrolledTops[3];
if (!isAscending) {
  throw new Error('Cards do not form ascending staircase: ' + scrolledTops.join(' > '));
}

// 3. Divider line check
const hasTopBorder = await page.evaluate(`
  (() => {
    const pillars = document.getElementById('pillars-auto-drawer');
    if (!pillars) return false;
    return parseFloat(window.getComputedStyle(pillars).borderTopWidth) > 0;
  })()
`);
if (hasTopBorder) throw new Error('Divider line still present at top of #pillars-auto-drawer');

// 4. Reduced-motion compliance
await page.setReducedMotion(true);
await page.navigate(baseUrl, 600);
await page.evaluate('window.scrollTo(0, 500)');
await page.sleep(150);
const reducedTops = await page.evaluate(`
  (() => {
    const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
    return cards.map(c => c.getBoundingClientRect().top);
  })()
`);
const reducedDiff = Math.max(...reducedTops) - Math.min(...reducedTops);
if (reducedDiff > 2) {
  throw new Error('Displacement active under prefers-reduced-motion: reduce! Diff: ' + reducedDiff);
}
await page.setReducedMotion(false);
```

### 5.2 Build Command & Suite Validation
- Run: `npm run build`
  - Compiles Tailwind CSS and runs TypeScript type checking (`tsc --noEmit`).
  - Condition: Exit code must be 0.
- Run: `npx tsx scripts/run-e2e-tests.ts`
  - Condition: All 88 existing tests across Tiers 1–4 pass with 0 failures.
