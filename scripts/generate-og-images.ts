/**
 * Regenerates all 1200x630 OpenGraph and Twitter social embed cover PNGs in `public/images/og/`
 * using the authentic Insource brand lockup (`public/logo.png` + `InsourceLogo` wordmark)
 * and real site editorial photography.
 *
 * Usage:
 *   npx tsx scripts/generate-og-images.ts
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { HeadlessBrowser } from '../tests/e2e/cdp';

interface OgCardSpec {
  key: string;
  section: string;
  headline: string;
  accentWord?: string;
  description: string;
  image: string;
  footerTag: string;
}

const OG_CARDS: OgCardSpec[] = [
  {
    key: 'home',
    section: 'Customer Experience & Growth Operations',
    headline: 'Dedicated teams built to scale revenue and care.',
    accentWord: 'revenue and care.',
    description:
      'Insource builds and runs customer care, digital CX, B2B outbound sales, technical support, and CRM operations from Egypt across MENA and the U.S.',
    image: '/images/brand-hero.webp',
    footerTag: 'CX · Outbound Sales · Tech Ops',
  },
  {
    key: 'about',
    section: 'About Insource',
    headline: 'An Egypt-based operations partner for MENA & U.S. teams.',
    accentWord: 'MENA & U.S. teams.',
    description:
      'Over 8 years of delivery and 200+ dedicated specialists embedded directly inside our partners’ sales, support, and CRM workflows.',
    image: '/images/editorial/about-insource-reach.webp',
    footerTag: '8+ Years · 200+ Specialists · 4 Hubs',
  },
  {
    key: 'services',
    section: 'Operational Practices',
    headline: 'Nine dedicated practices for care, sales, and tech.',
    accentWord: 'care, sales, and tech.',
    description:
      'Dedicated teams operating inside your tools with documented SLAs, structured QA calibration, and weekly leadership reporting.',
    image: '/images/editorial/service-strategy.webp',
    footerTag: '9 Managed Operational Units',
  },
  {
    key: 'pricing',
    section: 'Custom Engagement Models',
    headline: 'Pricing built around your actual operations.',
    accentWord: 'actual operations.',
    description:
      'Scope seats, shift hours, languages, and CRM integrations without multi-year lock-in. Operations lead reply within 3 business days.',
    image: '/images/partnership-cta.webp',
    footerTag: 'Custom Scope · Mutual NDA Available',
  },
  {
    key: 'contact',
    section: 'Start a Conversation',
    headline: 'Let’s scope your operations together.',
    accentWord: 'operations',
    description:
      'Share your channels, target markets, and onboarding timeline. Our operations lead reviews every brief directly and replies within 3 business days.',
    image: '/images/editorial/about-ownership.webp',
    footerTag: 'Info@insource-eg.com · Dubai · Cairo',
  },
  {
    key: 'blog',
    section: 'Operations Journal',
    headline: 'Field notes from our CX, sales, and QA leads.',
    accentWord: 'CX, sales, and QA leads.',
    description:
      'Practical operating frameworks, BANT qualification playbooks, and bilingual QA habits written by our delivery teams in Egypt.',
    image: '/images/editorial/blog-bilingual-qa.webp',
    footerTag: 'Playbooks & Operational Guides',
  },
  {
    key: 'services-digital-cx',
    section: 'Service · 01',
    headline: 'Digital CX Operations',
    description:
      'Unified omnichannel customer journeys across chat, WhatsApp, email, and social—engineered for speed, consistency, and retention.',
    image: '/images/service-digital-cx.webp',
    footerTag: 'Omnichannel CX · Structured QA',
  },
  {
    key: 'services-customer-care',
    section: 'Service · 02',
    headline: 'Customer Care & Support',
    description:
      'High-touch customer support operations tailored to healthcare, MedTech, retail, and enterprise brands across Egypt, MENA, and the U.S.',
    image: '/images/editorial/service-customer-care.webp',
    footerTag: 'Voice · Chat · WhatsApp · Email',
  },
  {
    key: 'services-sales-growth',
    section: 'Service · 03',
    headline: 'Sales & Outbound Growth',
    description:
      'Dedicated SDR teams booking BANT-qualified B2B meetings with decision-makers synced straight into your CRM and calendars.',
    image: '/images/service-sales-growth.webp',
    footerTag: 'BANT-Qualified B2B Pipeline',
  },
  {
    key: 'services-digital-sales',
    section: 'Service · 04',
    headline: 'Digital Sales & Inbound Conversion',
    description:
      'Rapid lead response, live-chat closing, and structured follow-up sequences that convert paid media and inbound demand into revenue.',
    image: '/images/editorial/service-digital-sales.webp',
    footerTag: 'Speed-to-Lead & Chat Closing',
  },
  {
    key: 'services-strategy-tech',
    section: 'Service · 05',
    headline: 'Strategy & Operational Tech',
    description:
      'CRM architecture, routing automation, data hygiene, and workflow engineering that remove operational friction as teams scale.',
    image: '/images/service-strategy-tech.webp',
    footerTag: 'CRM Architecture & Automation',
  },
  {
    key: 'services-business-strategy-analytics',
    section: 'Service · 06',
    headline: 'Business Strategy & Analytics',
    description:
      'Executive BI dashboards, funnel audits, QA telemetry, and journey analytics turning daily operational signals into clear decisions.',
    image: '/images/editorial/about-analytics.webp',
    footerTag: 'BI Dashboards & Funnel Audits',
  },
  {
    key: 'services-back-office-bpo',
    section: 'Service · 07',
    headline: 'Back Office & BPO Operations',
    description:
      'High-accuracy verification, catalog management, claims and order processing, and administrative workflows built on clear QA gates.',
    image: '/images/editorial/service-backoffice.webp',
    footerTag: 'Data Ops · Verification · Catalogs',
  },
  {
    key: 'services-technical-support',
    section: 'Service · 08',
    headline: 'Technical Support & Tiered Helpdesk',
    description:
      'Structured Tier 1 to Tier 3 technical troubleshooting, incident escalation, and software/device support aligned with engineering SLAs.',
    image: '/images/editorial/service-tech-support.webp',
    footerTag: 'L1–L3 Helpdesk & Escalation',
  },
  {
    key: 'services-social-media-brand-care',
    section: 'Service · 09',
    headline: 'Social Media & Brand Care',
    description:
      'Always-on community moderation, direct-message customer care, brand voice protection, and rapid escalation across every social channel.',
    image: '/images/editorial/service-social-care.webp',
    footerTag: 'Moderation · DM Care · Escalation',
  },
];

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHeadline(headline: string, accentWord?: string): string {
  const escaped = escapeHtml(headline);
  if (!accentWord) {
    return escaped;
  }
  const escapedAccent = escapeHtml(accentWord);
  if (!escaped.includes(escapedAccent)) {
    return escaped;
  }
  return escaped.replace(
    escapedAccent,
    `<span class="accent">${escapedAccent}</span>`
  );
}

function buildCardHtml(card: OgCardSpec): string {
  const headlineSize = card.headline.length > 42 ? '50px' : '56px';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  @font-face {
    font-family: "InsourceLogo";
    src: url("/assets/_next/static/media/insource-s.p.356im7s17x643.woff") format("woff");
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: "Manrope";
    src: url("/assets/_next/static/media/a343f882a40d2cc9-s.p.1sj6eobyi31rd.woff2") format("woff2");
    font-weight: 200 800;
    font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #08100b;
    color: #fbfcfb;
    font-family: "Manrope", system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background:
      radial-gradient(circle at 12% 14%, rgba(149, 235, 75, 0.14), transparent 46%),
      radial-gradient(circle at 82% 88%, rgba(35, 57, 39, 0.42), transparent 52%),
      linear-gradient(135deg, #070e0a 0%, #0d1a12 58%, #09110c 100%);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 52px 64px 44px;
  }
  /* Subtle architectural framing lines */
  .grid-line-v {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 64px;
    width: 1px;
    background: linear-gradient(to bottom, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
    pointer-events: none;
  }
  .grid-line-v2 {
    position: absolute;
    top: 0;
    bottom: 0;
    right: 64px;
    width: 1px;
    background: linear-gradient(to bottom, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
    pointer-events: none;
  }
  /* Right editorial photo panel seamlessly alpha-masked into dark forest backdrop */
  .photo-wrap {
    position: absolute;
    top: 0;
    right: 0;
    width: 680px;
    height: 630px;
    overflow: hidden;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.72) 60%, #000 100%);
    mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.72) 60%, #000 100%);
  }
  .photo-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    opacity: 0.52;
    filter: saturate(0.92) contrast(1.05);
  }
  .photo-mask {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(8,16,11,0.52) 0%, rgba(8,16,11,0.08) 46%, rgba(8,16,11,0.78) 100%);
  }
  .lime-accent-top {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #95eb4b 0%, rgba(149, 235, 75, 0.45) 45%, rgba(149, 235, 75, 0) 100%);
    z-index: 4;
  }
  .top-bar {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-lockup {
    display: inline-flex;
    align-items: baseline;
    gap: 14px;
  }
  .brand-icon {
    height: 44px;
    width: auto;
    display: block;
    filter: brightness(0) invert(1);
    transform: translateY(4px);
  }
  .brand-wordmark {
    font-family: "InsourceLogo", "Manrope", sans-serif;
    font-size: 38px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.02em;
    color: #ffffff;
  }
  .domain-chip {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 9px 18px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.18);
    background: rgba(8, 16, 11, 0.62);
    backdrop-filter: blur(12px);
    font-size: 15px;
    font-weight: 500;
    letter-spacing: 0.01em;
    color: rgba(255,255,255,0.92);
  }
  .domain-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #95eb4b;
  }
  .main-copy {
    position: relative;
    z-index: 2;
    max-width: 720px;
    padding: 8px 0;
  }
  .section-line {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #95eb4b;
    margin-bottom: 20px;
  }
  .section-rule {
    width: 28px;
    height: 1.5px;
    background: #95eb4b;
    opacity: 0.85;
  }
  h1 {
    font-size: ${headlineSize};
    font-weight: 500;
    line-height: 1.07;
    letter-spacing: -0.032em;
    color: #fbfcfb;
    margin-bottom: 22px;
  }
  h1 .accent {
    color: #95eb4b;
  }
  .desc {
    font-size: 21px;
    font-weight: 400;
    line-height: 1.48;
    color: rgba(251, 252, 251, 0.78);
    max-width: 650px;
  }
  .bottom-bar {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 22px;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
    font-size: 15px;
    font-weight: 500;
    color: rgba(251, 252, 251, 0.72);
    letter-spacing: 0.01em;
  }
  .bottom-right {
    color: rgba(251, 252, 251, 0.90);
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="lime-accent-top"></div>
    <div class="grid-line-v"></div>
    <div class="grid-line-v2"></div>

    <div class="photo-wrap">
      <img src="${escapeHtml(card.image)}" alt="" />
      <div class="photo-mask"></div>
    </div>

    <div class="top-bar">
      <div class="brand-lockup">
        <img class="brand-icon" src="/logo.png" alt="Insource" />
        <span class="brand-wordmark">insource</span>
      </div>
      <div class="domain-chip">
        <span class="domain-dot"></span>
        <span>insource-eg.com</span>
      </div>
    </div>

    <div class="main-copy">
      <div class="section-line">
        <span class="section-rule"></span>
        <span>${escapeHtml(card.section)}</span>
      </div>
      <h1>${renderHeadline(card.headline, card.accentWord)}</h1>
      <p class="desc">${escapeHtml(card.description)}</p>
    </div>

    <div class="bottom-bar">
      <span>Egypt · MENA &amp; U.S. Operations</span>
      <span class="bottom-right">${escapeHtml(card.footerTag)}</span>
    </div>
  </div>
</body>
</html>`;
}

async function main(): Promise<void> {
  const publicDir = path.resolve(process.cwd(), 'public');
  const ogDir = path.join(publicDir, 'images/og');
  fs.mkdirSync(ogDir, { recursive: true });

  let currentHtml = '<!DOCTYPE html><html><body></body></html>';

  const staticServer = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0] || '/';
    if (reqUrl === '/__card.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(currentHtml);
      return;
    }

    const safeRel = path.normalize(reqUrl).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(publicDir, safeRel);
    if (fullPath.startsWith(publicDir) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise<void>((resolve) => staticServer.listen(0, '127.0.0.1', () => resolve()));
  const addr = staticServer.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  const browser = new HeadlessBrowser();
  try {
    const page = await browser.start();
    await page.setViewport(1200, 630, false);

    // Clean up obsolete legacy industries-*-*.png banners containing the old ring logo
    for (const file of fs.readdirSync(ogDir)) {
      if (file.startsWith('industries-') && file.endsWith('.png')) {
        fs.unlinkSync(path.join(ogDir, file));
      }
    }

    for (const card of OG_CARDS) {
      currentHtml = buildCardHtml(card);
      await page.navigate(`${baseUrl}/__card.html`, 250);
      await page.evaluate(`
        (async () => {
          if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
          }
          const imgs = Array.from(document.querySelectorAll('img'));
          await Promise.all(imgs.map((img) => {
            if (img.complete && img.naturalWidth > 0) return Promise.resolve();
            return new Promise((r) => { img.onload = r; img.onerror = r; });
          }));
        })()
      `);
      await page.sleep(120);

      const shot = await page.send<{ data: string }>('Page.captureScreenshot', {
        format: 'png',
        clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
      });
      const buf = Buffer.from(shot.data, 'base64');

      const ogPath = path.join(ogDir, `${card.key}-og.png`);
      const twitterPath = path.join(ogDir, `${card.key}-twitter.png`);
      fs.writeFileSync(ogPath, buf);
      fs.writeFileSync(twitterPath, buf);
      console.log(`Generated ${card.key}-og.png & ${card.key}-twitter.png (${(buf.length / 1024).toFixed(1)} KB)`);
    }

    console.log(`\nDone! Generated ${OG_CARDS.length * 2} branded 1200x630 PNG social cover images.`);
  } finally {
    await browser.close();
    staticServer.close();
  }
}

main().catch((err) => {
  console.error('OG image generation failed:', err);
  process.exit(1);
});
