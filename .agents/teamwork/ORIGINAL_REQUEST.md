# Original User Request

## 2026-10-31T02:00:57Z

Upgrade two homepage sections of the existing Insource marketing site (Node/TypeScript, Express, EJS views, Tailwind CSS v4 + daisyUI 5, vanilla JS in `public/js/animations.js`): the auto-sliding "Four Pillars" service showcase and the Industries section. This is production work on a live client site, so polish and zero regressions matter.

Working directory: /home/postlemons/Documents/GitHub/insource-eg
Integrity mode: development

Context: the dev server runs on http://localhost:3000. CSS is compiled with `npm run build:css` (and `npm run build`). The stylesheet is cache-busted via the `?v=N` query in `views/partials/head.ejs`, so bump it when CSS changes. Two themes exist, `insource-dark` (default) and `winter` (light), toggled via `data-theme` on `<html>`. Tailwind `dark:` is bound to `[data-theme=insource-dark]`. The brand accent is `#95eb4b` and is the only accent colour allowed. The visual reference for the "shelf" look is the footer CTA in `views/partials/footer.ejs`: a centre panel with partial panels peeking in at the left and right edges, outer corners square and inner corners rounded.

## Requirements

### R1. Pillars showcase: shelf carousel with timer and manual navigation (≥768px)
On tablet/desktop, restyle the auto-advancing pillar slider (`#pillars-auto-drawer` in `views/pages/home.ejs`) as a shelf carousel. The active pillar slide sits in the centre and the previous and next slides peek in at the left and right edges, echoing the footer CTA shelf. Add a visible progress bar showing the time remaining before the next auto-advance, plus previous/next buttons. Existing behaviours stay: auto-advance, dots, the "0X / 04" counter, pause on hover and touch swipe.

### R2. Pillars showcase: phone layout unchanged (<768px)
Below the tablet breakpoint, the pillar section keeps its current design: single photo with vertical fade, 2-column stats, dots and auto-advance.

### R3. Industries section: industry-specific icons
On the homepage industry cards, replace the generic blue chain-link icon with an icon that matches each industry, for example a medical cross for healthcare, a signal tower for telecom, a cloud for SaaS and a truck for logistics. Each industry gets a distinct icon.

### R4. Industries section: continuous strip on desktop, 3 + "Show more" on phone
On tablet/desktop, the homepage Industries section keeps a short heading above a strip of the industry sector cards only. The strip scrolls horizontally and continuously across the full page width and never stops by itself. On phone, show 3 industry cards and a "Show more" button that reveals the remaining cards.

### R5. No regressions
Both themes stay legible and on-brand. All existing routes still render. Users with `prefers-reduced-motion: reduce` get no forced auto-motion. Nothing causes horizontal page overflow.

## Acceptance Criteria

### Build & routes
- [ ] `npm run build` exits 0
- [ ] With the dev server running, every route linked from the navbar/footer, plus every `/services/*` and `/industries/*` detail route, returns HTTP 200

### Pillars (R1, R2)
- [ ] At 1440px and 1024px, the active pillar slide is centred and parts of both neighbouring slides are visible at the edges
- [ ] At ≥768px, a progress indicator visibly fills over the auto-advance interval and restarts on every slide change, whether manual or automatic
- [ ] Prev/next buttons change the active slide, keep the dots and counter in sync, wrap from 04 to 01 and back, are reachable by keyboard and have accessible labels
- [ ] Hover pauses both the auto-advance and the progress bar, and leaving resumes them
- [ ] At 375px, the pillar section looks like the current design: no peeking neighbours, no layout breakage, and auto-advance and dots still work

### Industries (R3, R4)
- [ ] No chain-link SVG path remains in the homepage industry markup, and each rendered industry card has a distinct icon relevant to its sector
- [ ] At ≥768px, the strip animates continuously as a seamless loop with no visible jump or gap at the wrap point and pauses on hover
- [ ] At ≥768px, the section has a short heading and the strip contains only industry cards
- [ ] At 375px, exactly 3 industry cards are visible at first. Tapping "Show more" reveals all of them, and the button then hides or changes to "Show less"
- [ ] With `prefers-reduced-motion: reduce`, neither the strip nor the pillar slider auto-advances

### Visual verification (independent agent-as-judge)
- [ ] An independent reviewer checks screenshots of the homepage at 1440px and 375px in both `insource-dark` and `winter` themes. It confirms in writing, point by point:
  - `#95eb4b` is the only accent colour
  - no text is clipped or overlapping
  - `document.documentElement.scrollWidth <= window.innerWidth`, so there is no horizontal overflow
  - the pillar shelf visually echoes the footer CTA shelf
  - card spacing and radii match the neighbouring homepage sections
