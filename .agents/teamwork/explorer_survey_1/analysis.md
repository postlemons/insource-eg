# Four Pillars Showcase Survey & Architectural Blueprint (R1 & R2)

**Author:** Explorer 1  
**Target:** Insource Marketing Homepage Upgrade (`views/pages/home.ejs`, `public/js/animations.js`, `views/partials/footer.ejs`)  
**Scope:** Requirements R1 (Shelf Carousel ≥768px, Progress Bar, Prev/Next Navigation, Hover Pause) & R2 (Mobile Layout <768px Unchanged)  
**Date:** 2026-10-31  

---

## 1. Executive Summary

This investigation surveys the existing "Four Pillars" service drawer on the Insource homepage and specifies a zero-regression, production-grade architectural blueprint for upgrading it into a **shelf carousel** on tablet and desktop (≥768px) while leaving the mobile phone layout (<768px) 100% unchanged.

### Key Insights
1. **The Visual Reference (`views/partials/footer.ejs` lines 18–57):** The footer CTA "shelf" look is constructed from a 3-panel flex layout (`flex items-stretch gap-2.5 sm:gap-3.5`):
   - Left peeking panel: `rounded-r-[24px] sm:rounded-r-[28px] rounded-l-none` (square outer left corners, rounded inner right corners).
   - Center main panel: `rounded-none md:rounded-[24px] sm:md:rounded-[28px]` (rounded inner corners).
   - Right peeking panel: `rounded-l-[24px] sm:rounded-l-[28px] rounded-r-none` (rounded inner left corners, square outer right corners).
2. **Current Pillar Drawer (`views/pages/home.ejs` lines 121–217):** A single self-contained card container (`#pillars-auto-drawer`) housing a flex track (`#pillars-drawer-track`) with 4 slides translating via `translateX(-${currentIndex * 100}%)`, managed by `initServicePillarShowcase` in `public/js/animations.js`.
3. **Clean Decoupled Architecture:** By structuring `#pillars-auto-drawer` with two peeking shelf panels (`#pillars-shelf-prev` and `#pillars-shelf-next`) hidden on mobile (`hidden md:flex`) and visible on tablet/desktop, the phone layout (<768px) remains identical to the existing design with zero risk of layout breakage, overflow, or text clipping.
4. **Pausable Progress Bar & Timer:** Re-architecting `public/js/animations.js` with a `requestAnimationFrame` timing engine provides microsecond-precise pause-on-hover and resume, instant reset on slide changes (manual or automatic), and strict compliance with `prefers-reduced-motion: reduce`.

---

## 2. Current Codebase Inspection

### 2.1 Markup Inspection (`views/pages/home.ejs`, Lines 121–217)

```html
<div
  id="pillars-auto-drawer"
  class="relative max-w-[1380px] mx-auto rounded-[26px] sm:rounded-[36px] bg-base-200/85 border border-base-content/10 overflow-hidden shadow-lg"
>
  <!-- Sliding Horizontal Drawer Track (4 Full Split Slides) -->
  <div
    id="pillars-drawer-track"
    class="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
  >
    <% data.coreServices.forEach(function(service, idx) {
         const cfg = pillarDrawerConfigs[idx] || pillarDrawerConfigs[0];
    %>
      <div
        data-service-slide="<%= idx %>"
        class="relative w-full shrink-0 flex flex-col lg:block lg:min-h-[540px] overflow-hidden"
      >
        <!-- Left Text Column -->
        <div class="relative z-10 w-full lg:w-[52%] p-6 sm:p-10 lg:p-16 lg:pb-24 flex flex-col justify-center">
          <div class="w-9 sm:w-10 h-1 bg-secondary mb-4 sm:mb-6"></div>
          <h2 class="font-display text-[2.15rem] sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.02] text-base-content">
            <%= service.title %>
          </h2>
          <p class="mt-3.5 sm:mt-5 font-serif italic text-sm sm:text-lg text-base-content/75 leading-relaxed max-w-md">
            <%= service.description %>
          </p>
          <!-- 2-Column Stats -->
          <div class="mt-6 sm:mt-9 grid grid-cols-2 gap-4 sm:gap-10 max-w-sm">
            <% cfg.stats.forEach(function(st) { %>
              <div>
                <span class="block font-display text-3xl sm:text-5xl font-extrabold text-base-content leading-none tabular-nums">
                  <%= st.value %>
                </span>
                <span class="mt-1.5 sm:mt-2 block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-base-content/60 leading-snug">
                  <%= st.label %>
                </span>
              </div>
            <% }); %>
          </div>
          <div class="mt-6 sm:mt-8">
            <a href="<%= service.href %>" class="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-base-content border-b-2 border-primary pb-1 hover:text-secondary transition-colors">
              <span>Explore <%= service.title %></span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <!-- Right Photograph with Opacity Fade -->
        <div class="relative lg:absolute lg:inset-y-0 lg:right-0 w-full lg:w-[62%] h-60 sm:h-80 lg:h-full -mt-2 lg:mt-0 select-none pointer-events-none max-lg:[mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.65)_28%,black_65%,black_100%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_25%,black_58%,black_100%)]">
          <img src="<%= service.image %>" alt="<%= service.imageAlt %>" width="1080" height="720" loading="lazy" decoding="async" class="w-full h-full object-cover object-center" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent lg:from-black/30"></div>
        </div>
      </div>
    <% }); %>
  </div>

  <!-- Pagination Dots & Counter -->
  <div role="tablist" aria-label="Core capability slides" class="absolute bottom-4 left-6 sm:bottom-6 sm:left-10 lg:bottom-8 lg:left-16 z-20 inline-flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 lg:p-0 rounded-full bg-base-100/80 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border border-base-content/10 lg:border-transparent">
    <% data.coreServices.forEach(function(service, idx) { %>
      <button type="button" role="tab" aria-label="Show Pillar <%= service.number %>: <%= service.title %>" aria-selected="<%= idx === 0 ? 'true' : 'false' %>" data-service-dot="<%= idx %>" class="h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer <%= idx === 0 ? 'w-7 sm:w-9 bg-secondary' : 'w-2 sm:w-2.5 bg-base-content/30 hover:bg-base-content/50' %>"></button>
    <% }); %>
    <span id="pillars-slide-counter" class="ml-1.5 sm:ml-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-base-content/70 lg:text-base-content/55 tabular-nums">
      01 / 04
    </span>
  </div>
</div>
```

### 2.2 Script Inspection (`public/js/animations.js`, Lines 53–158)

The current `initServicePillarShowcase` implementation:
- Queries `#pillars-auto-drawer`, `#pillars-drawer-track`, `[data-service-dot]`, and `#pillars-slide-counter`.
- Uses a fixed `setInterval` with `intervalMs = 4500`.
- Shifts the track using `track.style.transform = 'translateX(-' + currentIndex * 100 + '%)'`.
- Supports mouseenter (`stopAutoSlide`), mouseleave (`startAutoSlide`), and touch swipe (`touchstart`/`touchend` with deltaX threshold > 45px).
- **Missing Features needed for R1 & R5:**
  - No progress bar DOM element or progress filling logic.
  - Hover only cancels `setInterval`; it does not preserve elapsed time or resume a progress bar.
  - No Prev / Next navigation buttons.
  - No check for `window.matchMedia('(prefers-reduced-motion: reduce)')`.

### 2.3 Visual Reference Inspection (`views/partials/footer.ejs`, Lines 18–57)

```html
<!-- 1. Shelf-Style 3-Panel Green Banner Call to Action (Matches media_1793392989751.png) -->
<section aria-label="Call to action" class="">
  <div>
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
  </div>
</section>
```

---

## 3. Detailed Architecture for R1 & R2

### 3.1 Structural Blueprint (`home.ejs`)

On mobile (<768px), the outer container acts as a single rounded card. On tablet/desktop (≥768px), `#pillars-auto-drawer` expands into a 3-part flex shelf container:

```
+-----------------------------------------------------------------------------------------------------+
|                                      #pillars-auto-drawer                                           |
|                                                                                                     |
|  [Left Peeking Shelf]            [Center Main Active Slide]             [Right Peeking Shelf]       |
|  (hidden md:flex)                (flex-1 rounded-[28px])                (hidden md:flex)            |
|  w-[13%] lg:w-[15%]                                                     w-[13%] lg:w-[15%]          |
|  rounded-l-none                  +-----------------------------------+  rounded-r-none              |
|  rounded-r-[28px]                | Progress Bar [===============>  ] |  rounded-l-[28px]            |
|  border-l-0 border-r             |                                   |  border-r-0 border-l         |
|                                  | Slide Track (active pillar)       |                              |
|  Image of previous pillar        | Title, stats, description, image  |  Image of next pillar        |
|  Vignette + Index badge          |                                   |  Vignette + Index badge      |
|  Clickable (role="button")       | Controls: [Dots] [01/04] [<] [>]  |  Clickable (role="button")   |
|                                  +-----------------------------------+                              |
+-----------------------------------------------------------------------------------------------------+
```

#### Proposed EJS Markup:

```ejs
    <div
      id="pillars-auto-drawer"
      data-services='<%- JSON.stringify(data.coreServices.map(s => ({ title: s.title, number: s.number, image: s.image, href: s.href }))) %>'
      class="relative max-w-[1380px] mx-auto flex items-stretch md:gap-3.5 lg:gap-4.5"
    >
      <!-- Left Architectural Shelf Panel (Previous Pillar, Flush Outer Left Corners, >=768px) -->
      <div
        id="pillars-shelf-prev"
        role="button"
        tabindex="0"
        aria-label="Previous pillar: Pillar <%= data.coreServices[3].number %> <%= data.coreServices[3].title %>"
        class="hidden md:flex flex-col justify-between p-5 lg:p-7 md:w-[13%] lg:w-[15%] shrink-0 rounded-r-[24px] sm:rounded-r-[28px] rounded-l-none bg-base-200/85 border-y border-r border-base-content/10 border-l-0 overflow-hidden relative cursor-pointer group select-none transition-all duration-300 hover:border-secondary/50 focus-visible:ring-2 focus-visible:ring-secondary focus:outline-none"
      >
        <div class="absolute inset-0 z-0 pointer-events-none">
          <img
            id="pillars-shelf-prev-img"
            src="<%= data.coreServices[3].image %>"
            alt=""
            class="w-full h-full object-cover object-center opacity-30 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-base-200/90 via-base-200/70 to-base-200/95"></div>
        </div>
        <div class="relative z-10 flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-base-content/60 group-hover:text-secondary transition-colors">
          <span aria-hidden="true">←</span>
          <span id="pillars-shelf-prev-num">04</span>
        </div>
        <div class="relative z-10">
          <span class="block text-[9px] font-extrabold uppercase tracking-widest text-base-content/50 mb-1">PREVIOUS</span>
          <p id="pillars-shelf-prev-title" class="font-display font-bold text-xs lg:text-sm text-base-content/85 line-clamp-2 leading-snug group-hover:text-base-content transition-colors">
            <%= data.coreServices[3].title %>
          </p>
        </div>
      </div>

      <!-- Center Main Active Pillar Carousel Card -->
      <div
        class="flex-1 min-w-0 relative rounded-[26px] sm:rounded-[28px] bg-base-200/85 border border-base-content/10 overflow-hidden shadow-lg flex flex-col justify-between"
      >
        <!-- Visible Progress Bar along Top Edge (>=768px) -->
        <div class="hidden md:block absolute top-0 left-0 right-0 h-1 bg-base-content/10 overflow-hidden z-30" aria-hidden="true">
          <div
            id="pillars-progress-bar"
            class="h-full bg-secondary origin-left transition-none"
            style="width: 0%;"
          ></div>
        </div>

        <!-- Sliding Horizontal Drawer Track (4 Full Split Slides) -->
        <div
          id="pillars-drawer-track"
          class="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        >
          <% data.coreServices.forEach(function(service, idx) {
               const cfg = pillarDrawerConfigs[idx] || pillarDrawerConfigs[0];
          %>
            <div
              data-service-slide="<%= idx %>"
              class="relative w-full shrink-0 flex flex-col lg:block lg:min-h-[540px] overflow-hidden"
            >
              <!-- Left Text Column -->
              <div class="relative z-10 w-full lg:w-[52%] p-6 sm:p-10 lg:p-16 lg:pb-24 flex flex-col justify-center">
                <div class="w-9 sm:w-10 h-1 bg-secondary mb-4 sm:mb-6"></div>

                <h2 class="font-display text-[2.15rem] sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.02] text-base-content">
                  <%= service.title %>
                </h2>

                <p class="mt-3.5 sm:mt-5 font-serif italic text-sm sm:text-lg text-base-content/75 leading-relaxed max-w-md">
                  <%= service.description %>
                </p>

                <!-- 2-Column Side-by-Side Stats on Phone & Desktop -->
                <div class="mt-6 sm:mt-9 grid grid-cols-2 gap-4 sm:gap-10 max-w-sm">
                  <% cfg.stats.forEach(function(st) { %>
                    <div>
                      <span class="block font-display text-3xl sm:text-5xl font-extrabold text-base-content leading-none tabular-nums">
                        <%= st.value %>
                      </span>
                      <span class="mt-1.5 sm:mt-2 block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-base-content/60 leading-snug">
                        <%= st.label %>
                      </span>
                    </div>
                  <% }); %>
                </div>

                <div class="mt-6 sm:mt-8">
                  <a
                    href="<%= service.href %>"
                    class="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-base-content border-b-2 border-primary pb-1 hover:text-secondary transition-colors"
                  >
                    <span>Explore <%= service.title %></span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>

              <!-- Photograph with Opacity Fade -->
              <div
                class="relative lg:absolute lg:inset-y-0 lg:right-0 w-full lg:w-[62%] h-60 sm:h-80 lg:h-full -mt-2 lg:mt-0 select-none pointer-events-none max-lg:[mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.65)_28%,black_65%,black_100%)] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_25%,black_58%,black_100%)]"
              >
                <img
                  src="<%= service.image %>"
                  alt="<%= service.imageAlt %>"
                  width="1080"
                  height="720"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover object-center"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent lg:from-black/30"></div>
              </div>
            </div>
          <% }); %>
        </div>

        <!-- Persistent Bottom-Left Controls: Dots, Counter, Prev/Next Buttons -->
        <div
          class="absolute bottom-4 left-6 sm:bottom-6 sm:left-10 lg:bottom-8 lg:left-16 z-20 inline-flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 lg:p-0 rounded-full bg-base-100/80 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border border-base-content/10 lg:border-transparent"
        >
          <div role="tablist" aria-label="Core capability slides" class="inline-flex items-center gap-2 sm:gap-2.5">
            <% data.coreServices.forEach(function(service, idx) { %>
              <button
                type="button"
                role="tab"
                aria-label="Show Pillar <%= service.number %>: <%= service.title %>"
                aria-selected="<%= idx === 0 ? 'true' : 'false' %>"
                data-service-dot="<%= idx %>"
                class="h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer <%= idx === 0 ? 'w-7 sm:w-9 bg-secondary' : 'w-2 sm:w-2.5 bg-base-content/30 hover:bg-base-content/50' %>"
              ></button>
            <% }); %>
          </div>

          <span
            id="pillars-slide-counter"
            class="ml-1.5 sm:ml-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-base-content/70 lg:text-base-content/55 tabular-nums"
          >
            01 / 04
          </span>

          <!-- Prev/Next Manual Navigation Buttons (>=768px, wrapping 01-04) -->
          <div class="hidden md:inline-flex items-center gap-1.5 ml-3 pl-3 border-l border-base-content/15">
            <button
              type="button"
              id="pillars-btn-prev"
              aria-label="Previous slide"
              class="w-7 h-7 rounded-full flex items-center justify-center bg-base-100/70 hover:bg-base-100 text-base-content hover:text-secondary border border-base-content/15 hover:border-secondary/40 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-secondary focus:outline-none"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button
              type="button"
              id="pillars-btn-next"
              aria-label="Next slide"
              class="w-7 h-7 rounded-full flex items-center justify-center bg-base-100/70 hover:bg-base-100 text-base-content hover:text-secondary border border-base-content/15 hover:border-secondary/40 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-secondary focus:outline-none"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Right Architectural Shelf Panel (Next Pillar, Flush Outer Right Corners, >=768px) -->
      <div
        id="pillars-shelf-next"
        role="button"
        tabindex="0"
        aria-label="Next pillar: Pillar <%= data.coreServices[1].number %> <%= data.coreServices[1].title %>"
        class="hidden md:flex flex-col justify-between p-5 lg:p-7 md:w-[13%] lg:w-[15%] shrink-0 rounded-l-[24px] sm:rounded-l-[28px] rounded-r-none bg-base-200/85 border-y border-l border-base-content/10 border-r-0 overflow-hidden relative cursor-pointer group select-none transition-all duration-300 hover:border-secondary/50 focus-visible:ring-2 focus-visible:ring-secondary focus:outline-none"
      >
        <div class="absolute inset-0 z-0 pointer-events-none">
          <img
            id="pillars-shelf-next-img"
            src="<%= data.coreServices[1].image %>"
            alt=""
            class="w-full h-full object-cover object-center opacity-30 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-l from-base-200/90 via-base-200/70 to-base-200/95"></div>
        </div>
        <div class="relative z-10 flex items-center justify-end gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-base-content/60 group-hover:text-secondary transition-colors">
          <span id="pillars-shelf-next-num">02</span>
          <span aria-hidden="true">→</span>
        </div>
        <div class="relative z-10 text-right">
          <span class="block text-[9px] font-extrabold uppercase tracking-widest text-base-content/50 mb-1">NEXT</span>
          <p id="pillars-shelf-next-title" class="font-display font-bold text-xs lg:text-sm text-base-content/85 line-clamp-2 leading-snug group-hover:text-base-content transition-colors">
            <%= data.coreServices[1].title %>
          </p>
        </div>
      </div>
    </div>
```

---

### 3.2 Script Architecture (`public/js/animations.js`)

Below is the complete drop-in replacement logic for `initServicePillarShowcase`:

```javascript
  function initServicePillarShowcase() {
    var drawer = document.getElementById('pillars-auto-drawer');
    var track = document.getElementById('pillars-drawer-track');
    var dots = document.querySelectorAll('[data-service-dot]');
    var counterEl = document.getElementById('pillars-slide-counter');
    var progressBar = document.getElementById('pillars-progress-bar');
    var btnPrev = document.getElementById('pillars-btn-prev');
    var btnNext = document.getElementById('pillars-btn-next');
    var shelfPrev = document.getElementById('pillars-shelf-prev');
    var shelfNext = document.getElementById('pillars-shelf-next');
    var shelfPrevImg = document.getElementById('pillars-shelf-prev-img');
    var shelfPrevNum = document.getElementById('pillars-shelf-prev-num');
    var shelfPrevTitle = document.getElementById('pillars-shelf-prev-title');
    var shelfNextImg = document.getElementById('pillars-shelf-next-img');
    var shelfNextNum = document.getElementById('pillars-shelf-next-num');
    var shelfNextTitle = document.getElementById('pillars-shelf-next-title');

    if (!drawer || !track || !dots.length) return;

    var totalSlides = dots.length;
    var currentIndex = 0;
    var intervalMs = 4500;
    var animFrameId = null;
    var startTime = 0;
    var elapsed = 0;
    var isPaused = false;

    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var servicesData = [];
    try {
      servicesData = JSON.parse(drawer.getAttribute('data-services') || '[]');
    } catch (e) {
      servicesData = [];
    }

    function formatSlideNum(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function updateShelfPanels() {
      if (!servicesData || servicesData.length < totalSlides) return;
      var prevIdx = ((currentIndex - 1) % totalSlides + totalSlides) % totalSlides;
      var nextIdx = (currentIndex + 1) % totalSlides;

      var prevService = servicesData[prevIdx];
      var nextService = servicesData[nextIdx];

      if (shelfPrev && prevService) {
        if (shelfPrevImg) shelfPrevImg.src = prevService.image;
        if (shelfPrevNum) shelfPrevNum.textContent = prevService.number;
        if (shelfPrevTitle) shelfPrevTitle.textContent = prevService.title;
        shelfPrev.setAttribute(
          'aria-label',
          'Previous pillar: Pillar ' + prevService.number + ' ' + prevService.title
        );
      }

      if (shelfNext && nextService) {
        if (shelfNextImg) shelfNextImg.src = nextService.image;
        if (shelfNextNum) shelfNextNum.textContent = nextService.number;
        if (shelfNextTitle) shelfNextTitle.textContent = nextService.title;
        shelfNext.setAttribute(
          'aria-label',
          'Next pillar: Pillar ' + nextService.number + ' ' + nextService.title
        );
      }
    }

    function goToSlide(index) {
      currentIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      track.style.transform = 'translateX(-' + currentIndex * 100 + '%)';

      dots.forEach(function (dot, idx) {
        if (idx === currentIndex) {
          dot.setAttribute('aria-selected', 'true');
          dot.classList.remove('w-2', 'sm:w-2.5', 'bg-base-content/30', 'hover:bg-base-content/50');
          dot.classList.add('w-7', 'sm:w-9', 'bg-secondary');
        } else {
          dot.setAttribute('aria-selected', 'false');
          dot.classList.remove('w-7', 'sm:w-9', 'bg-secondary');
          dot.classList.add('w-2', 'sm:w-2.5', 'bg-base-content/30', 'hover:bg-base-content/50');
        }
      });

      if (counterEl) {
        counterEl.textContent =
          formatSlideNum(currentIndex + 1) + ' / ' + formatSlideNum(totalSlides);
      }

      updateShelfPanels();
      resetProgressAndTimer();
    }

    function tick(now) {
      if (isPaused || prefersReducedMotion) return;
      if (!startTime) startTime = now;
      elapsed = now - startTime;
      var progress = Math.min(elapsed / intervalMs, 1);

      if (progressBar) {
        progressBar.style.width = (progress * 100) + '%';
      }

      if (elapsed >= intervalMs) {
        goToSlide(currentIndex + 1);
      } else {
        animFrameId = requestAnimationFrame(tick);
      }
    }

    function startAutoSlide() {
      if (prefersReducedMotion) return;
      if (animFrameId) cancelAnimationFrame(animFrameId);
      isPaused = false;
      startTime = performance.now() - elapsed;
      animFrameId = requestAnimationFrame(tick);
    }

    function pauseAutoSlide() {
      isPaused = true;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    }

    function resetProgressAndTimer() {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      elapsed = 0;
      startTime = 0;
      if (progressBar) {
        progressBar.style.width = '0%';
      }
      if (!isPaused && !prefersReducedMotion) {
        startAutoSlide();
      }
    }

    // Dot navigation
    dots.forEach(function (dot) {
      var idx = parseInt(dot.getAttribute('data-service-dot') || '0', 10);
      dot.addEventListener('click', function () {
        goToSlide(idx);
      });
    });

    // Prev / Next button navigation
    if (btnPrev) {
      btnPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function (e) {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    // Shelf peeking panel click & keyboard navigation
    function handleShelfAction(panel, delta) {
      if (!panel) return;
      panel.addEventListener('click', function () {
        goToSlide(currentIndex + delta);
      });
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToSlide(currentIndex + delta);
        }
      });
    }
    handleShelfAction(shelfPrev, -1);
    handleShelfAction(shelfNext, 1);

    // Hover pause and resume
    drawer.addEventListener('mouseenter', pauseAutoSlide, { passive: true });
    drawer.addEventListener('mouseleave', startAutoSlide, { passive: true });

    // Touch swipe support on mobile (<768px)
    var touchStartX = 0;
    drawer.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches && e.touches.length > 0) {
          touchStartX = e.touches[0].clientX;
        }
        pauseAutoSlide();
      },
      { passive: true }
    );

    drawer.addEventListener(
      'touchend',
      function (e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
          var deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            if (deltaX < 0) {
              goToSlide(currentIndex + 1);
            } else {
              goToSlide(currentIndex - 1);
            }
          }
        }
        startAutoSlide();
      },
      { passive: true }
    );

    // Initial state
    updateShelfPanels();
    resetProgressAndTimer();
  }
```

---

## 4. Verification & Acceptance Mapping

| Criterion | How Architecture Fulfills It | Verification Procedure |
|---|---|---|
| **R1. Active slide centered, neighbouring slides peeking at 1440px and 1024px** | `#pillars-shelf-prev` (`w-[13%] lg:w-[15%]`) and `#pillars-shelf-next` peek on either side of the `flex-1` center panel. | Render at 1440px and 1024px viewport; assert both peeking panels are visible and active panel is centered. |
| **R1. Shelf visual look (square outer, rounded inner)** | Left panel has `rounded-l-none` and `rounded-r-[28px]`. Right panel has `rounded-r-none` and `rounded-l-[28px]`. Center card has `rounded-[28px]`. | Inspect computed `border-radius` of shelf panels. |
| **R1. Progress bar filling over interval and restarting on slide change** | `requestAnimationFrame` fills `#pillars-progress-bar` over 4500ms; `resetProgressAndTimer` resets width to 0% on manual or automatic advance. | Watch `#pillars-progress-bar` width animate; click next/prev and observe instant restart from 0%. |
| **R1. Prev/Next buttons wrap 04 <-> 01 with accessible labels** | `#pillars-btn-prev` and `#pillars-btn-next` with modulo wrap `((idx % 4) + 4) % 4`. Accessible `aria-label`s. | Tab to buttons, press Enter, verify counter transitions `01 -> 04` and `04 -> 01`. |
| **R1. Hover pauses timer and progress bar; leave resumes** | `drawer.addEventListener('mouseenter', pauseAutoSlide)` freezes `animFrameId` and retains `elapsed`; `mouseleave` starts `tick` with remaining time. | Hover over drawer; verify progress bar stops mid-fill. Move cursor out; verify progress resumes from same spot. |
| **R2. Phone layout unchanged (<768px, 375px)** | Peeking panels and prev/next buttons are `hidden md:flex`/`hidden md:inline-flex`. Center card is full width. Single photo with vertical fade mask, 2-col stats, dots, counter, swipe. | Render at 375px; verify shelf panels are display:none, dots and counter are intact, touch swipe changes slides. |
| **R5. Reduced motion compliance** | If `prefers-reduced-motion: reduce` matches, `startAutoSlide()` returns early; no timer loops. | Emulate reduced motion in DevTools; verify slider stays on slide 1 until manual user action. |
| **R5. No horizontal overflow** | Container is `max-w-[1380px] mx-auto` with flex shrink and `min-w-0`. | Assert `document.documentElement.scrollWidth <= window.innerWidth`. |
| **R5. Single accent color #95eb4b** | Uses DaisyUI `bg-secondary` which maps to `#95eb4b` in both `insource-dark` and `winter` themes. | Check computed colors in both dark and light modes. |
