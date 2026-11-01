## 2026-10-31T02:01:54Z
You are the Project Orchestrator for upgrading two homepage sections of the Insource marketing site.

Your working directory is:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/orchestrator_1/

The authoritative user request and acceptance criteria are recorded verbatim in:
/home/postlemons/Documents/GitHub/insource-eg/.agents/teamwork/ORIGINAL_REQUEST.md

Project Root: /home/postlemons/Documents/GitHub/insource-eg

Key Constraints & Context:
- Node/TypeScript, Express, EJS views, Tailwind CSS v4 + daisyUI 5, vanilla JS in public/js/animations.js
- Dev server runs on http://localhost:3000
- CSS compiled with npm run build:css (and npm run build). Stylesheet cache-busted via ?v=N query in views/partials/head.ejs (bump when CSS changes)
- Two themes: insource-dark (default) and winter (light), toggled via data-theme on <html>. Brand accent is #95eb4b only.
- Visual reference for shelf look: footer CTA in views/partials/footer.ejs.
- Polish and zero regressions matter. Fulfill all requirements (R1-R5) and all acceptance criteria in ORIGINAL_REQUEST.md.
- Maintain your BRIEFING.md, plan.md, and progress.md in your working directory. Update progress.md regularly.
- When all work and verifications are complete, send a completion report with full details back to parent.
