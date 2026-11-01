# Orchestrator Execution Plan: Insource Homepage Sections Upgrade

## Objective
Upgrade the Four Pillars showcase and Industries section of the Insource marketing site per ORIGINAL_REQUEST.md, meeting all requirements R1-R5 and all acceptance criteria with high polish and zero regressions.

## Phases
1. **Phase 0: Survey & Technical Exploration**
   - Spawn 3 parallel Explorers:
     - Explorer 1: Inspect Four Pillars implementation (`views/pages/home.ejs`, `public/js/animations.js`, CSS classes, footer CTA shelf pattern in `views/partials/footer.ejs`).
     - Explorer 2: Inspect Industries section implementation (`views/pages/home.ejs`, industry cards, SVGs, mobile view, data models/routes).
     - Explorer 3: Inspect routes, build system, Tailwind v4 + daisyUI 5 configuration, themes (`insource-dark`, `winter`), cache busting in `views/partials/head.ejs`, and testing setup.
   - Aggregate findings and create comprehensive `PROJECT.md`.

2. **Phase 1: Milestone 1 — Four Pillars Shelf Showcase (R1, R2)**
   - Shelf carousel with centre active slide, left/right peeking slides at >=768px.
   - Visible progress bar with countdown/fill, resets on slide change, pauses on hover.
   - Previous/next buttons with accessible labels, keyboard accessible, circular wrap 01-04.
   - Preserve existing dots, "0X / 04" counter, touch swipe, auto-advance.
   - Mobile (<768px) unchanged (single photo, vertical fade, 2-col stats, dots, auto-advance).
   - Iteration loop: Explorer -> Worker -> Reviewers (2) + Challenger (2) + Auditor -> Gate check.

3. **Phase 2: Milestone 2 — Industries Section Upgrade (R3, R4)**
   - Industry-specific icons replacing chain-link SVG (distinct icons for healthcare, telecom, SaaS, logistics, etc.).
   - Tablet/desktop (>=768px): short heading above continuous horizontal scrolling strip (seamless loop marquee, pauses on hover, no gaps/jumps).
   - Phone (<768px): initial 3 cards + "Show more" button toggle to reveal remaining cards.
   - Iteration loop: Explorer -> Worker -> Reviewers (2) + Challenger (2) + Auditor -> Gate check.

4. **Phase 3: E2E Testing & Acceptance Verification**
   - Route check: build exits 0, all navbar/footer routes, `/services/*`, `/industries/*` return 200.
   - Responsive & reduced motion checks (`prefers-reduced-motion: reduce`).
   - Horizontal overflow check (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Theme check: `insource-dark` and `winter`. Accent `#95eb4b` only.

5. **Phase 4: Visual Verification & Final Forensic Audit**
   - Reviewer / Visual Judge checks screenshots at 1440px and 375px across both themes.
   - Final Forensic Auditor check.
   - Completion report to parent.
