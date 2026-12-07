# Editing Website Content (`src/content/`)

All text, metrics, images, FAQs, and page data live right here in **`src/content/`** — one file per page, with English (`en`) and Arabic (`ar`) grouped cleanly inside each file.

After editing any file here, rebuild and restart the server with `npm run build`.

| What you want to edit | File to open |
|---|---|
| **Homepage** — Hero, Trust Metrics (`8+`, `200+`, `4`, `100%`), **The 4 Pillars after the hero**, Industries carousel, Lead Gen 7-stage engine, Qualification SLA, 4-Phase Roadmap, About teaser | [`src/content/home.ts`](./home.ts) |
| **About Us page** — Hero, 1-2-3 What Sets Us Apart, 12 Success Partners logos, U.S. verticals, 5-Step Approach | [`src/content/about.ts`](./about.ts) |
| **Pricing page** — Custom plan headline, 5 selling points, scope markers, inquiry form options, 6 FAQs | [`src/content/pricing.ts`](./pricing.ts) |
| **Contact Us page** — Email, phone, Cairo HQ address, form labels, confirmation copy | [`src/content/contact.ts`](./contact.ts) |
| **Services Hub & all 9 Service pages** — Titles, heroes, matrices/tables, deep dives, 1-2-3 rails, scope specs, service FAQs | [`src/content/services.ts`](./services.ts) |
| **Blog page & seeded essays** — Blog headings/labels and the 6 seeded operational essays | [`src/content/blog.ts`](./blog.ts) |
| **Shared site chrome** — Navbar links, mega-menus, footer, green pre-footer CTA banner, 404 page | [`src/content/site.ts`](./site.ts) |

### Quick Example: Editing the 4 Pillars on the Home Screen
1. Open [`src/content/home.ts`](./home.ts).
2. Jump straight to `HOME_PILLARS` (Section 03).
3. Edit `title`, `description`, `href`, `leftImg`, or `rightImg` for any of the 4 pillars in `en` and `ar`.
4. Run `npm run build` (or let your dev server reload).
