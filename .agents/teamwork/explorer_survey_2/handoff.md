# Handoff Report: Insource Quality SLA Section Redesign

**Agent**: Explorer Survey 2 (`teamwork_preview_explorer`)  
**Role**: Investigation, Analysis, and Architectural Proposal  
**Working Directory**: `/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_2`  
**Date**: 2026-11-05T22:40:00Z  

---

## 1. Observation

### 1.1 Affected Files & Components
The Quality SLA section is rendered across three primary routes (`/`, `/lead-gen`, `/pricing`), backed by a centralized data source and parser:

1. **Content Source (`src/data/extracted-pages.json`)**:
   - Location: Lines 209–238 under route `'/'`, section index `5`:
     - Headings:
       - H2: `"THE INSOURCE QUALITY SLA"`
       - H3: `"WHAT IS NOT A LEAD TO US"`
       - H3: `"WHAT AN INSOURCE OPPORTUNITY LOOKS LIKE"`
     - Paragraphs:
       - `[0]`: `"We do not waste your internal sales team’s time with empty meetings."`
       - `[1-4]`: 4 disqualified criteria prefixed with `"×  "`
       - `[5-8]`: 4 qualified criteria prefixed with `"✓  "`
2. **Data Parser (`src/utils/dataParser.ts`)**:
   - Location: Lines 735–753 (`getQualitySlaData()`):
     - Parses section 5 of `/`, extracting `eyebrow` (`'QUALITY PROMISE'`), `headline`, `description`, `negativeTitle`, `negativeItems` (filtered and stripped of `×`), `positiveTitle`, and `positiveItems` (filtered and stripped of `✓`).
     - Injected into page view payloads:
       - `getHomePageData().qualitySla` (line 832) → rendered in `views/pages/home.ejs`
       - `getLeadGenData().qualitySla` (line 628) → rendered in `views/pages/lead-gen.ejs`
       - `getPricingData().qualitySla` (line 682) → rendered in `views/pages/pricing.ejs`
3. **Template Implementations**:
   - `views/pages/home.ejs`: Lines 489–621 (`<!-- 05 // THE INSOURCE QUALITY SLA -->`)
   - `views/pages/lead-gen.ejs`: Lines 174–312 (`<!-- SLEEK ARCHITECTURAL SPLIT QUALITY SLA SECTION -->`, followed by attached bottom CTA in lines 298–311)
   - `views/pages/pricing.ejs`: Lines 156–294 (`<!-- SLEEK ARCHITECTURAL SPLIT QUALITY SLA PROMISE -->`, with eyebrow `02 / <%= data.qualitySla.eyebrow %>`, followed by attached bottom CTA in lines 280–293)
   - *Note*: There is currently no shared EJS partial for this section; markup is duplicated 3 times across these files.

### 1.2 Exact Verbatim Items to Preserve
All 8 items (4 negative, 4 positive) extracted by `getQualitySlaData()` must be kept 100% intact with curly typographic quotes:

- **Negative Items ("WHAT IS NOT A LEAD TO US")**:
  1. `A passive “send an email” response` (preserves curly quotes `“` `”`)
  2. `A calendar event with a non-decision-maker`
  3. `A lead who does not know why they are on the call`
  4. `A baseline no-show`

- **Positive Items ("WHAT AN INSOURCE OPPORTUNITY LOOKS LIKE")**:
  1. `Highly target-matched to your ICP`
  2. `Verified decision-maker authority`
  3. `Budget, need, and timeline confirmed`
  4. `CRM-ready handover with full outreach context`

### 1.3 Clutter, Nested Boxes & Visual Artifacts in Current Implementation
Comparison with reference screenshot `/home/postlemons/.gemini/antigravity/brain/472dd085-0ccd-438a-9467-a3513b8f060b/.user_uploaded/media_1793917560610.png` and current markup reveals:

1. **3-Level Nested Box Clutter**:
   - Level 1: Outer section container card (`rounded-[28px] sm:rounded-[38px] bg-[#0d1611] border border-white/10`).
   - Level 2: Two large column cards (Left dark box `bg-black/25`, Right lime-tinted box `bg-gradient-to-br from-[#132219] ...`). In the original screenshot, the right column was an overwhelming solid block of `#95eb4b` lime fill.
   - Level 3: Inside both columns, each item was wrapped in its own separate pill card (8 separate nested pill boxes with borders and independent backgrounds).
2. **Badge Salad / Redundant Micro-Tags**:
   - Left side: `Filtered Out` badge, `Disqualified at Gate` tag, 4 row tags (`GATE 01 · REJECTED`, `GATE 02 · REJECTED`, `GATE 03 · REJECTED`, `GATE 04 · REJECTED`), plus footer tags `AUTOMATIC GATE REJECTION` and `NEVER HANDED TO SALES`.
   - Right side: `✓ 100% BANT Vetted` badge, `SLA Guaranteed` tag, 4 row tags (`ICP MATCH`, `DECISION AUTHORITY`, `BANT CONFIRMED`, `CRM DOSSIER`), plus header stamp boxes (`Unqualified Billing $0.00`, `Delivery Standard 100% BANT`).
   - *Total*: 16+ separate badges, tags, and micro-labels competing for visual hierarchy.
3. **Theme Incompatibility (Winter / Light Mode)**:
   - The markup is hardcoded to dark tokens: `bg-[#0d1611]`, `text-white`, `border-white/10`, `text-white/70`, `text-white/45`.
   - In DaisyUI `winter` mode, the rest of the page is soft alabaster/white (`#fbfcfb`), but the SLA section stays a pitch-black box with white borders, violating the dual-theme requirement.
4. **Asymmetrical Layout**:
   - Current markup uses an unbalanced 5-column vs 7-column grid (`lg:col-span-5` vs `lg:col-span-7`), preventing direct 1:1 row alignment between rejected reasons and accepted standards.

---

## 2. Logic Chain

1. **Requirement & Guidelines Correlation**:
   - The user request requires a "creative, simple, minimalist editorial split ledger" with:
     - Sleek side-by-side comparison between "What is not a lead to us" and "What an Insource opportunity looks like".
     - Clean strikethrough treatment and subtle x-indicators on negative items.
     - Crisp `#95eb4b` electric-lime verification accents on positive items.
     - Subtle dividers and balanced typography.
     - Zero clunky nested boxes or redundant gate/tag badges.
     - Compliance with Web Interface Guidelines (`text-wrap: balance`, `tabular-nums`, proper quotes, high contrast, zero horizontal overflow across 375px, 768px, 1024px, 1440px, and full support for both `insource-dark` and `winter` themes).

2. **Deduction: True 50/50 Editorial Split Ledger Architecture**:
   - Instead of 3-level nested cards or an asymmetrical 5/7 grid, a high-end editorial audit ledger uses a balanced 50/50 2-column split (`grid grid-cols-1 md:grid-cols-2`).
   - The 4 negative items and 4 positive items naturally form direct 1:1 comparative pairs:
     - *Pair 1*: `A passive “send an email” response` ⟷ `Highly target-matched to your ICP`
     - *Pair 2*: `A calendar event with a non-decision-maker` ⟷ `Verified decision-maker authority`
     - *Pair 3*: `A lead who does not know why they are on the call` ⟷ `Budget, need, and timeline confirmed`
     - *Pair 4*: `A baseline no-show` ⟷ `CRM-ready handover with full outreach context`
   - By structuring the items in parallel rows with matching vertical padding and subtle dividing hairlines (`divide-y divide-base-content/10`), the ledger communicates contrast without needing 16 redundant badges or 8 nested pill boxes.

3. **Elimination of Visual Noise**:
   - Drop the 4 `GATE 0X · REJECTED` badges: the strikethrough styling and subtle `✕` indicator clearly communicate disqualification without repeating "REJECTED" four times.
   - Drop the 4 `ICP MATCH`, `DECISION AUTHORITY`, etc. tag badges: the item text itself is the quality standard.
   - Simplify header stamps: format as an editorial metadata counter with `tabular-nums` and a clean 1px vertical hairline rule instead of chunky rounded pill cards.

4. **Dual-Theme Resilience**:
   - Replace hardcoded hex colors (`#0d1611`, `white`, `white/10`) with DaisyUI semantic tokens:
     - Canvas surface: `bg-base-200/50 dark:bg-[#0c140f] border border-base-content/10`
     - Foreground text: `text-base-content` (dark charcoal in `winter`, crisp white in `insource-dark`)
     - Subtitle/strikethrough: `text-base-content/50` / `decoration-base-content/30`
     - Accent: `#95eb4b` (`text-primary`, `bg-primary text-primary-content` where content is dark `#0b120e` for high contrast)
   - In `insource-dark`: Deep forest dark canvas with subtle lime accents and high contrast text.
   - In `winter`: Crisp alabaster/pale grey canvas with dark charcoal text, subtle borders, and vivid electric lime checkmarks.

5. **Eliminating Code Duplication via Shared Partial**:
   - Creating `views/partials/quality-sla.ejs` allows all three pages (`home.ejs`, `lead-gen.ejs`, `pricing.ejs`) to include the exact same component with parameterized options (`eyebrowPrefix`, `isHome`, `bottomCta`, `showReveal`), eliminating maintenance drift while preserving page-specific links.

---

## 3. Caveats

- **Bottom CTA in Lead Gen & Pricing**: In `lead-gen.ejs` and `pricing.ejs`, the bottom CTA (`data.bottomCta`) is currently rendered inside the outer card border. The redesign maintains this layout: the ledger sits inside the card, and on pages with a `bottomCta`, the CTA bar attaches seamlessly at the bottom separated by `border-t border-base-content/10`.
- **E2E Test Scope**: The existing 88 tests in `scripts/run-e2e-tests.ts` test routes, photography assets, carousel features, marquee loop, and viewport overflow. None of the existing 88 tests assert specific DOM class names for the SLA section (they test route HTTP 200 and absence of horizontal overflow). Therefore, refactoring the SLA markup into the minimalist editorial split ledger will not break any existing test assertions.
- **Cache-Busting Requirement**: When updating CSS or JS, the query parameter `?v=N` in `views/partials/head.ejs` should be bumped if changes are made to `input.css` or `animations.js`. For markup-only changes using existing Tailwind utility classes, CSS recompilation and cache-busting are standard.

---

## 4. Conclusion & Redesign Blueprint

### 4.1 Component Blueprint: `views/partials/quality-sla.ejs`

```html
<%
  // Parameter defaults
  const prefix = (typeof eyebrowPrefix !== 'undefined') ? eyebrowPrefix : '';
  const isHomePage = (typeof isHome !== 'undefined') ? isHome : false;
  const cta = (typeof bottomCta !== 'undefined') ? bottomCta : null;
  const revealClass = (typeof showReveal !== 'undefined' && showReveal) ? 'reveal-fade-up' : '';
%>

<section class="py-14 sm:py-18 lg:py-24 px-4 sm:px-6 lg:px-8 cv-auto" id="quality-sla" aria-labelledby="quality-sla-heading">
  <div class="max-w-[1380px] mx-auto <%= revealClass %>">
    <!-- Editorial Ledger Canvas -->
    <div class="relative rounded-3xl sm:rounded-[36px] bg-base-200/60 dark:bg-[#0c140f] border border-base-content/10 overflow-hidden shadow-sm">
      
      <!-- Top Editorial Split Header -->
      <div class="px-6 pt-8 pb-7 sm:px-10 sm:pt-10 sm:pb-8 lg:px-12 lg:pt-12 lg:pb-10 border-b border-base-content/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div class="max-w-2xl">
          <!-- Monospace Eyebrow with Electric Lime Indicator -->
          <div class="inline-flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary mb-3">
            <span class="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true"></span>
            <span><%= prefix %><%= data.qualitySla.eyebrow %></span>
          </div>

          <!-- Section Headline with Balanced Typography -->
          <h2 id="quality-sla-heading" class="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-base-content leading-[1.05] text-balance">
            <%= data.qualitySla.headline %>
          </h2>

          <!-- Editorial Serif Subtitle -->
          <p class="mt-3 font-serif italic text-base sm:text-lg lg:text-xl text-base-content/70 leading-relaxed text-pretty">
            <%= data.qualitySla.description %>
          </p>
        </div>

        <!-- Minimalist Editorial Metadata Ledger Stamp -->
        <div class="flex items-center gap-6 sm:gap-8 pt-4 lg:pt-0 shrink-0 border-t lg:border-t-0 border-base-content/10">
          <div>
            <span class="block font-mono text-[10.5px] font-bold uppercase tracking-wider text-base-content/45">Unqualified Billing</span>
            <span class="font-display text-xl sm:text-2xl font-extrabold text-base-content tabular-nums">$0.00</span>
          </div>
          <div class="w-px h-9 bg-base-content/10" aria-hidden="true"></div>
          <div>
            <span class="block font-mono text-[10.5px] font-bold uppercase tracking-wider text-primary">Delivery Standard</span>
            <span class="font-display text-xl sm:text-2xl font-extrabold text-primary tabular-nums">100% BANT</span>
          </div>
        </div>
      </div>

      <!-- Split Ledger Core (Balanced 50/50 Column Split with 1:1 Parallel Rows) -->
      <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-base-content/10">
        
        <!-- LEFT COLUMN: Disqualified Leads -->
        <div class="flex flex-col">
          <!-- Column Header -->
          <div class="px-6 py-4 sm:px-8 sm:py-4.5 border-b border-base-content/10 bg-base-300/30 dark:bg-black/20 flex items-center justify-between">
            <h3 class="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-base-content/60">
              <%= data.qualitySla.negativeTitle %>
            </h3>
            <span class="font-mono text-[10px] font-bold uppercase tracking-widest text-base-content/40">Disqualified</span>
          </div>

          <!-- Negative Rows (Clean Strikethrough & Subtle x Indicator) -->
          <ul class="divide-y divide-base-content/10 flex-1">
            <% data.qualitySla.negativeItems.forEach(function(item) { %>
              <li class="px-6 py-4.5 sm:px-8 sm:py-5 flex items-start gap-3.5 group hover:bg-base-300/20 transition-colors">
                <span class="w-5 h-5 rounded-full border border-base-content/25 text-base-content/40 flex items-center justify-center font-mono text-[10.5px] font-bold shrink-0 mt-0.5" aria-hidden="true">
                  ✕
                </span>
                <span class="text-sm sm:text-[15px] text-base-content/50 line-through decoration-base-content/30 leading-snug break-words">
                  <%= item %>
                </span>
              </li>
            <% }); %>
          </ul>
        </div>

        <!-- RIGHT COLUMN: Guaranteed Insource Opportunities -->
        <div class="flex flex-col bg-primary/[0.02] dark:bg-primary/[0.03]">
          <!-- Column Header -->
          <div class="px-6 py-4 sm:px-8 sm:py-4.5 border-b border-base-content/10 bg-primary/10 dark:bg-primary/10 flex items-center justify-between">
            <h3 class="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-base-content">
              <%= data.qualitySla.positiveTitle %>
            </h3>
            <span class="font-mono text-[10px] font-extrabold uppercase tracking-widest text-primary">SLA Guaranteed</span>
          </div>

          <!-- Positive Rows (Crisp #95eb4b Verification Checkmark & Bold High-Contrast Text) -->
          <ul class="divide-y divide-base-content/10 flex-1">
            <% data.qualitySla.positiveItems.forEach(function(item) { %>
              <li class="px-6 py-4.5 sm:px-8 sm:py-5 flex items-start gap-3.5 group hover:bg-primary/[0.04] transition-colors">
                <span class="w-5 h-5 rounded-full bg-primary text-primary-content flex items-center justify-center text-xs font-black shrink-0 mt-0.5 shadow-xs" aria-hidden="true">
                  ✓
                </span>
                <span class="text-sm sm:text-[15px] font-bold text-base-content leading-snug break-words">
                  <%= item %>
                </span>
              </li>
            <% }); %>
          </ul>
        </div>

      </div>

      <!-- Ledger Footer Audit Bar -->
      <div class="px-6 py-4 sm:px-8 sm:py-4.5 border-t border-base-content/10 bg-base-300/25 dark:bg-black/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs">
        <div class="flex items-center gap-2 text-base-content/65 font-medium">
          <span class="w-2 h-2 rounded-full bg-primary" aria-hidden="true"></span>
          <span>Zero-tolerance filter · QA audited prior to calendar commitment</span>
        </div>
        <% if (isHomePage) { %>
          <a href="/lead-gen" class="inline-flex items-center gap-1.5 text-primary font-extrabold uppercase tracking-wider hover:underline focus-visible:ring-2 focus-visible:ring-primary rounded-xs outline-none">
            <span>Inspect SLA Protocol</span>
            <span aria-hidden="true">→</span>
          </a>
        <% } else { %>
          <span class="font-bold uppercase tracking-wider text-primary">SLA Enforced</span>
        <% } %>
      </div>

      <!-- Optional Bottom Callout inside Stage (Lead Gen & Pricing) -->
      <% if (cta) { %>
        <div class="px-6 py-8 sm:px-10 sm:py-9 lg:px-12 lg:py-10 border-t border-base-content/10 bg-base-300/40 dark:bg-black/35 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <h3 class="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-base-content leading-tight">
            <%= cta.headline %>
          </h3>
          <a
            href="<%= cta.button.href %>"
            class="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-primary text-primary-content hover:bg-white hover:text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-sm shrink-0 focus-visible:ring-2 focus-visible:ring-primary outline-none"
          >
            <span><%= cta.button.text %></span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      <% } %>

    </div>
  </div>
</section>
```

### 4.2 Page Integration Points

1. **`views/pages/home.ejs` (lines 489–621)**:
   Replace lines 489–621 with:
   ```html
   <!-- 05 // THE INSOURCE QUALITY SLA (MINIMALIST EDITORIAL SPLIT LEDGER) -->
   <%- include('../partials/quality-sla', {
     data: data,
     eyebrowPrefix: '',
     isHome: true,
     bottomCta: null,
     showReveal: true
   }) %>
   ```

2. **`views/pages/lead-gen.ejs` (lines 174–313)**:
   Replace lines 174–313 with:
   ```html
   <!-- QUALITY SLA (MINIMALIST EDITORIAL SPLIT LEDGER) -->
   <%- include('../partials/quality-sla', {
     data: data,
     eyebrowPrefix: '',
     isHome: false,
     bottomCta: data.bottomCta,
     showReveal: false
   }) %>
   ```

3. **`views/pages/pricing.ejs` (lines 156–295)**:
   Replace lines 156–295 with:
   ```html
   <!-- QUALITY SLA PROMISE (MINIMALIST EDITORIAL SPLIT LEDGER) -->
   <%- include('../partials/quality-sla', {
     data: data,
     eyebrowPrefix: '02 / ',
     isHome: false,
     bottomCta: data.bottomCta,
     showReveal: false
   }) %>
   ```

---

## 5. Verification Method

To independently verify this design and ensure zero regressions:

1. **Build Integrity**:
   ```bash
   npm run build
   ```
   *Expected result*: Tailwind compilation and TypeScript checking exit 0.

2. **Route Verification**:
   Verify HTTP 200 on all 3 affected routes:
   - `http://localhost:3000/`
   - `http://localhost:3000/lead-gen`
   - `http://localhost:3000/pricing`

3. **Full 88-Test E2E Suite**:
   ```bash
   npx tsx scripts/run-e2e-tests.ts
   ```
   *Expected result*: All 88 tests in Tier 1, 2, 3, and 4 pass with 0 failures.

4. **Visual & Responsive Verification**:
   - Check all 4 standard viewports (`375px`, `768px`, `1024px`, `1440px`) in both `insource-dark` and `winter` themes.
   - Verify `document.documentElement.scrollWidth <= window.innerWidth` across all viewports.
   - Confirm all 4 negative items render with clean strikethrough and subtle `✕` indicators.
   - Confirm all 4 positive items render with `#95eb4b` electric-lime verification checkmark badges.
   - Confirm zero gate tags (`GATE 01 · REJECTED`, etc.) or verification pills (`ICP MATCH`, etc.) appear on the ledger rows.
   - Confirm high contrast readability in both dark and light modes.

5. **Invalidation Conditions**:
   - Any negative or positive item text altered from the verbatim original.
   - Introducing any horizontal scrollbar (`scrollWidth > innerWidth`) at 375px, 768px, 1024px, or 1440px.
   - Re-introducing nested pill boxes around row items.
   - Failure of any existing test in `scripts/run-e2e-tests.ts`.
