# Technical Analysis: Homepage Industries Section Upgrade (R3, R4, R5)

**Author:** Explorer Survey 2  
**Date:** 2026-10-31  
**Target File(s):**
- `views/pages/home.ejs` (lines 220–390)
- `src/utils/dataParser.ts` (lines 820–829)
- `src/styles/input.css` (lines 198–248)
- `public/js/animations.js` (lines 53–158 and new toggle helper)
- `views/partials/head.ejs` (cache-busting query strings)

---

## 1. Executive Summary

This report delivers the technical blueprint for upgrading the Industries section on the Insource homepage according to requirements **R3** (custom sector SVGs with strict `#95eb4b` accent adherence), **R4** (infinite continuous horizontal scrolling marquee for desktop/tablet ≥768px, and 3 initial cards + "Show more" toggle for mobile <768px), and **R5** (reduced-motion accessibility and zero regressions across `insource-dark` and `winter` themes).

---

## 2. Current Implementation Audit

### 2.1 Markup & Data Flow
- **Markup Location:** `views/pages/home.ejs`, lines 220–390 (`<!-- 04 // TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS -->`).
- **Data Pipeline:**
  - Route: `app.get('/')` in `src/server.ts` calls `getHomePageData()`.
  - In `src/utils/dataParser.ts` (lines 820–828):
    ```typescript
    featuredIndustries: {
      eyebrow: 'INDUSTRIES',
      headline: indSec?.headings[0]?.text || 'TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS',
      description: indSec?.paragraphs[0] || 'Operational flows, outreach models...',
      items: allIndustries.slice(0, 6),
      cta: indSec?.buttons[6] || { text: 'EXPLORE ALL INDUSTRIES', href: '/industries' },
    }
    ```
  - Currently, `featuredIndustries.items` is sliced to 6 items (`allIndustries.slice(0, 6)`), even though `allIndustries` contains **12 complete industry sectors** (which all have corresponding routes in `src/data/extracted-pages.json` and pass route verification).
- **Current Card Layout:**
  - Standard 6-card CSS grid: `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">`
  - In-card illustration: Edge-to-edge pastel gradient banner with cosine fade (`card-media-fade`).
  - **Identified Violation of R3 & Brand Integrity:**
    - The central badge at line 346 uses a generic chain-link SVG:
      ```html
      <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-md border border-[#2563eb]/20 flex items-center justify-center text-[#2563eb] text-xs">
        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </div>
      ```
    - The chain-link SVG path is hardcoded for every single industry card.
    - Blue accent `#2563eb` is explicitly used on `border-[#2563eb]/20` and `text-[#2563eb]`, violating the brand rule: *"The brand accent is `#95eb4b` and is the only accent colour allowed."*

---

## 3. Requirement R3: Industry-Specific SVGs & Styling

### 3.1 All 12 Industry Sectors
The site defines 12 industry sectors across the site (all verified with HTTP 200). In order to include "a truck for logistics" (which is industry #11: `/industries/logistics-technology`) as requested in the specification, all 12 industries should be supported in the card mapping:

| # | Slug | Industry Title | Node Label | Illustration Gradient | Icon Concept |
|---|------|----------------|------------|-----------------------|--------------|
| 1 | `healthcare-medical-aesthetics` | Healthcare & Medical Aesthetics | Patient & Clinic Ops | `from-[#dcd7f8] via-[#cfc8f4] to-[#e5e1fa]` | Medical Cross |
| 2 | `medtech-digital-health` | MedTech & Digital Health | Clinical Telemetry | `from-[#cce8de] via-[#bce0d3] to-[#d9f0e8]` | Activity / Heartbeat Pulse |
| 3 | `telecom-contact-centers` | Telecom & Contact Centers | Omnichannel Router | `from-[#d5e3f7] via-[#c5d8f3] to-[#e1ecfb]` | Signal Broadcast Tower |
| 4 | `b2b-tech-software` | B2B Tech & Software | Enterprise GTM Engine | `from-[#e4dcf8] via-[#d5cbf3] to-[#ede8fc]` | CPU Microchip |
| 5 | `saas` | SaaS & Subscription Models | Recurring Revenue Pod | `from-[#d2ebd8] via-[#c1e3c9] to-[#e0f3e4]` | Cloud Sync |
| 6 | `erp-systems` | ERP & Enterprise Systems | ERP Architecture Pod | `from-[#f2e2ce] via-[#ead4b9] to-[#f7ecde]` | Database Server Stack |
| 7 | `ai-cloud-services` | AI & Cloud Infrastructure | AI & Cloud GTM Pod | `from-[#d5e3f7] to-[#e3eefc]` | AI Sparkles |
| 8 | `cybersecurity-agencies` | Cybersecurity Agencies | CISO & SecOps Engine | `from-[#dcd7f8] to-[#e6e2fb]` | Security Shield Check |
| 9 | `it-consulting` | IT Consulting & Professional Services | Advisory Pipeline Pod | `from-[#cce8de] to-[#daf1e9]` | Executive Briefcase |
| 10 | `fintech` | FinTech & Payment Solutions | FinTech & KYC Ops | `from-[#f2e2ce] to-[#f8eee0]` | Payment Card |
| 11 | `logistics-technology` | Logistics & Supply Chain Tech | Fleet & Dispatch Pod | `from-[#d2ebd8] to-[#e2f4e6]` | Cargo Truck |
| 12 | `software-development` | Custom Software Development | DevSquad & Product Pod | `from-[#e4dcf8] to-[#efeafd]` | Code Terminal Brackets `</>` |

### 3.2 Exact SVG Path Specifications (Feather/Lucide 24x24 Grid)

```javascript
const INDUSTRY_SVGS = {
  // 1. Healthcare: Medical Cross in circle
  'healthcare-medical-aesthetics': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 5v14M5 12h14" />
      <circle cx="12" cy="12" r="9" stroke-width="1.8" />
    </svg>`,

  // 2. MedTech: Clinical telemetry ECG wave
  'medtech-digital-health': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>`,

  // 3. Telecom: Signal transmission tower with broadcast arcs
  'telecom-contact-centers': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
      <path d="M7.76 7.76a6 6 0 0 1 8.48 0" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 14v8M9 22h6" />
    </svg>`,

  // 4. B2B Tech: Integrated CPU processor chip
  'b2b-tech-software': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
    </svg>`,

  // 5. SaaS: Cloud with sync vector
  'saas': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      <path d="m11 13 2-2 2 2M13 11v5" />
    </svg>`,

  // 6. ERP: Relational database stack
  'erp-systems': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
    </svg>`,

  // 7. AI & Cloud: AI Intelligence sparkles
  'ai-cloud-services': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>`,

  // 8. Cybersecurity: Security shield with validation mark
  'cybersecurity-agencies': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>`,

  // 9. IT Consulting: Executive advisory briefcase
  'it-consulting': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>`,

  // 10. FinTech: Compliant smart payment card
  'fintech': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
      <circle cx="7" cy="15" r="1" />
    </svg>`,

  // 11. Logistics: Commercial freight truck
  'logistics-technology': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14v10" />
      <circle cx="17" cy="18.5" r="2.5" />
      <circle cx="6.5" cy="18.5" r="2.5" />
    </svg>`,

  // 12. Software Development: Code brackets </ >
  'software-development': `
    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>`
};
```

### 3.3 Strict Brand Accent Adherence (#95eb4b Only)
To eliminate `#2563eb` and strictly adhere to `#95eb4b`:
- **Current (Violation):**
  `bg-white shadow-md border border-[#2563eb]/20 flex items-center justify-center text-[#2563eb] text-xs`
- **Replacement (Compliant & Theme-Agnostic):**
  `w-8 h-8 rounded-full bg-white shadow-md border border-black/10 flex items-center justify-center text-[#0b120e] group-hover:bg-[#0b120e] group-hover:text-[#95eb4b] group-hover:border-[#95eb4b]/30 transition-all duration-300`
- **Result:**
  - On resting state, the badge is clean white with dark charcoal icon on top of the pastel illustration banner.
  - On card hover, the badge smoothly shifts to `#0b120e` with glowing `#95eb4b` icon, echoing the top-right arrow badge (`group-hover:bg-[#0b120e] group-hover:text-[#95eb4b]`).
  - Zero traces of blue remain.

---

## 4. Requirement R4: Desktop/Tablet (≥768px) Continuous Marquee Strip

### 4.1 Infinite Seamless Marquee Mechanics
To achieve an unbroken, gap-free, jump-free loop across all viewport widths:
1. **Container Structure:**
   ```html
   <div class="hidden md:block w-full overflow-hidden select-none py-2" id="industries-marquee-container">
     <div class="industries-marquee-track flex gap-6 w-max hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
       <!-- Sequence 1: 12 cards -->
       <% industries.forEach(function(ind, idx) { ... }) %>
       <!-- Sequence 2: 12 cards (exact duplicate clone) -->
       <% industries.forEach(function(ind, idx) { ... }) %>
     </div>
   </div>
   ```
2. **Keyframe Animation (in `src/styles/input.css`):**
   ```css
   @keyframes industries-marquee {
     0% {
       transform: translate3d(0, 0, 0);
     }
     100% {
       transform: translate3d(-50%, 0, 0);
     }
   }

   .industries-marquee-track {
     display: flex;
     width: max-content;
     will-change: transform;
     animation: industries-marquee 50s linear infinite;
   }

   .industries-marquee-track:hover,
   .industries-marquee-track:focus-within,
   #industries-marquee-container:hover .industries-marquee-track {
     animation-play-state: paused;
   }
   ```
3. **Card Dimensioning in Strip:**
   - Width: `w-[320px] lg:w-[350px] shrink-0`
   - Content: `line-clamp-2` for title, `line-clamp-3` for description, ensuring strict visual uniform height across all cards in the horizontal strip.
   - Gap: `gap-6` (24px) between every card, including between the 12th card of Sequence 1 and the 1st card of Sequence 2.

### 4.2 Heading Architecture
Requirement: *"keeps a short heading above a strip of the industry sector cards only."*
```html
<div class="text-center max-w-2xl mx-auto mb-10 px-4">
  <span class="inline-block text-xs font-extrabold uppercase tracking-[0.14em] text-secondary mb-2">
    <%= data.featuredIndustries.eyebrow %>
  </span>
  <h2 class="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[1.06] text-base-content">
    <%= data.featuredIndustries.headline %>
  </h2>
</div>
```
- Eyebrow: `INDUSTRIES`
- Headline: `TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS`
- The strip itself contains **only industry sector cards**.
- The bottom "EXPLORE ALL INDUSTRIES →" button remains comfortably positioned below the strip.

---

## 5. Requirement R4: Phone (<768px) Layout (3 Cards + "Show More")

### 5.1 Mobile Structure
```html
<!-- Mobile Phone Vertical Stack (<768px) -->
<div class="block md:hidden px-4 max-w-md mx-auto" id="industries-mobile-container">
  <div class="flex flex-col gap-6" id="industries-mobile-cards">
    <% industries.forEach(function(ind, idx) { %>
      <div class="w-full <%= idx >= 3 ? 'industry-card-extra hidden' : '' %>">
        <!-- Exact same card markup rendered vertically -->
        ...
      </div>
    <% }); %>
  </div>

  <% if (industries.length > 3) { %>
    <div class="mt-8 text-center">
      <button
        type="button"
        id="industries-toggle-btn"
        class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-base-200/90 hover:bg-[#95eb4b] hover:text-[#0b120e] text-xs font-extrabold uppercase tracking-wider transition-all duration-200 border border-base-content/10 shadow-sm"
        aria-expanded="false"
        aria-controls="industries-mobile-cards"
      >
        <span id="industries-toggle-text">Show more industries</span>
        <span id="industries-toggle-icon" class="text-sm font-bold transition-transform duration-200">↓</span>
      </button>
    </div>
  <% } %>
</div>
```

### 5.2 Mobile Toggle Logic in `public/js/animations.js`
```javascript
function initIndustriesMobileToggle() {
  var toggleBtn = document.getElementById('industries-toggle-btn');
  if (!toggleBtn) return;
  var toggleText = document.getElementById('industries-toggle-text');
  var toggleIcon = document.getElementById('industries-toggle-icon');
  var extraCards = document.querySelectorAll('.industry-card-extra');
  var isExpanded = false;

  toggleBtn.addEventListener('click', function () {
    isExpanded = !isExpanded;
    extraCards.forEach(function (card) {
      if (isExpanded) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
    toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    if (toggleText) {
      toggleText.textContent = isExpanded ? 'Show less' : 'Show more industries';
    }
    if (toggleIcon) {
      toggleIcon.textContent = isExpanded ? '↑' : '↓';
    }
  });
}
```
- At 375px: Exactly 3 cards are visible initially.
- Tapping "Show more industries" expands all remaining cards and updates the label to "Show less" with `↑`.
- Tapping "Show less" collapses back to 3 cards.
- Fulfills the acceptance criteria: *"At 375px, exactly 3 industry cards are visible at first. Tapping 'Show more' reveals all of them, and the button then hides or changes to 'Show less'"*.

---

## 6. Requirement R5: Reduced Motion & Zero Regressions

### 6.1 Reduced Motion (`prefers-reduced-motion: reduce`)
1. **Marquee CSS:**
   ```css
   @media (prefers-reduced-motion: reduce) {
     .industries-marquee-track {
       animation: none !important;
       transform: none !important;
     }
     #industries-marquee-container {
       overflow-x: auto !important;
       scrollbar-width: thin;
     }
   }
   ```
   When reduced motion is preferred, the track stops moving automatically and allows standard manual horizontal overflow scroll.
2. **Pillars Slider Auto-Advance Guard (in `public/js/animations.js`):**
   ```javascript
   function initServicePillarShowcase() {
     ...
     var prefersReducedMotion =
       window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

     function startAutoSlide() {
       stopAutoSlide();
       if (prefersReducedMotion) return; // Do not auto-advance when motion is reduced
       autoTimer = setInterval(function () {
         goToSlide(currentIndex + 1);
       }, intervalMs);
     }
     ...
   }
   ```
   This ensures that neither the marquee strip nor the pillar slider auto-advances for users with reduced motion preferences.

### 6.2 Overflow Prevention
- Section container has `overflow-x-hidden`.
- Marquee wrapper has `w-full overflow-hidden`.
- Mobile container has `max-w-md mx-auto w-full px-4`.
- Guarantees `document.documentElement.scrollWidth <= window.innerWidth` at all viewport sizes (375px, 768px, 1024px, 1440px).

### 6.3 Theme Legibility (`insource-dark` & `winter`)
- Card surface: `bg-base-100` adapts to dark forest `#0b110e` or light alabaster `#fbfcfb`.
- Typography: `text-base-content` adapts to light mint `#f5f8f3` or dark slate `#1b2620`.
- Badges: Pill uses `bg-[#95eb4b] text-[#0b120e]`, and icon badge uses `bg-white text-[#0b120e]` with hover state `bg-[#0b120e] text-[#95eb4b]`. Contrast ratios exceed WCAG AA (4.5:1).

---

## 7. Precise Code Changes for Implementation

### 7.1 `src/utils/dataParser.ts`
Line 826:
```typescript
// Before:
items: allIndustries.slice(0, 6),

// After:
items: allIndustries,
```

### 7.2 `src/styles/input.css`
Add the marquee styling:
```css
@keyframes industries-marquee {
    0% {
        transform: translate3d(0, 0, 0);
    }
    100% {
        transform: translate3d(-50%, 0, 0);
    }
}

.industries-marquee-track {
    display: flex;
    width: max-content;
    will-change: transform;
    animation: industries-marquee 50s linear infinite;
}

.industries-marquee-track:hover,
.industries-marquee-track:focus-within,
#industries-marquee-container:hover .industries-marquee-track {
    animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
    .industries-marquee-track {
        animation: none !important;
        transform: none !important;
    }
    #industries-marquee-container {
        overflow-x: auto !important;
    }
}
```

### 7.3 `views/pages/home.ejs` (lines 220–390)
Replace the existing Section 04 with:
- Short heading container.
- Desktop continuous marquee track (`hidden md:block`) with 2x duplicated sequence of cards.
- Mobile vertical stack (`block md:hidden`) with 3 initial cards + "Show more" button.
- Clean EJS config mapping for the 12 sector SVGs and gradients.

### 7.4 `public/js/animations.js`
- Add `initIndustriesMobileToggle()`.
- Add `prefersReducedMotion` check to `initServicePillarShowcase()`.
- Register `initIndustriesMobileToggle()` inside `DOMContentLoaded`.

### 7.5 `views/partials/head.ejs`
- Bump stylesheet cache buster: `/css/style.css?v=18`.
- Bump animation cache buster: `/js/animations.js?v=10`.
