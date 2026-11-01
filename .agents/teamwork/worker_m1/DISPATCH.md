## 2026-10-31T02:11:50Z
You are Worker 1 implementing Milestone 1: Four Pillars Showcase Upgrade (R1, R2, R5).
Your working directory is:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

First, read the authoritative requirements and survey analyses:
1. /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/ORIGINAL_REQUEST.md
2. /home/postlemons/Documents/GitHub/insource-eg/PROJECT.md
3. /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/analysis.md
4. /home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/explorer_survey_1/handoff.md

Your exclusive write boundaries:
- views/pages/home.ejs (Pillars section lines 121–217)
- public/js/animations.js (initServicePillarShowcase)
- views/partials/head.ejs (bump animations.js?v=9 -> ?v=10, or CSS query if styles changed)

Requirements to fulfill:
- R1: On tablet/desktop (>=768px), restyle #pillars-auto-drawer as a shelf carousel echoing the footer CTA (views/partials/footer.ejs):
  - Left peeking panel (#pillars-shelf-prev) with square outer left edge and rounded inner right edge (rounded-r-[28px] rounded-l-none), showing previous pillar preview.
  - Center active card (#pillars-center-card) with rounded inner corners (rounded-[28px]), full slide content.
  - Right peeking panel (#pillars-shelf-next) with square outer right edge and rounded inner left edge (rounded-l-[28px] rounded-r-none), showing next pillar preview.
  - Side panels should be clickable to navigate to previous/next slide.
  - Visible progress bar (#pillars-progress-bar, hidden md:block) along top edge filling over auto-advance interval (4.5s) and restarting on every slide change (manual or auto).
  - Accessible Prev and Next buttons (#pillars-btn-prev, #pillars-btn-next, hidden md:inline-flex) with accessible aria-labels, keyboard reachable (Enter/Space), wrapping circularly 01 <-> 04, keeping dots and counter in sync.
  - Hover on #pillars-auto-drawer pauses BOTH the auto-advance and the progress bar; mouseleave resumes from elapsed time.
- R2: Phone layout (<768px) unchanged: single photo with vertical fade, 2-column stats, dots, and auto-advance. Side shelf panels and desktop prev/next buttons hidden on mobile. No peeking neighbours, no layout breakage.
- R5: If prefers-reduced-motion: reduce is active, do not auto-advance slider or progress bar.
- Design constraints: Brand accent is strictly #95eb4b. Theme legibility in both insource-dark and winter. No horizontal page overflow (document.documentElement.scrollWidth <= window.innerWidth).
- Verification: Run npm run build (must exit 0). Test the dev server at http://localhost:3000.
Document your work, verification commands and results in:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/worker_m1/handoff.md
Update progress.md as you work.
When done, send a concise completion message back to parent.
