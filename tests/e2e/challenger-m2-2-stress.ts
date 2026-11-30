import { HeadlessBrowser, CDPPage } from './cdp';

interface TestResult {
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

const VIEWPORTS = [
  { name: 'Ultra-Mobile 320px', width: 320, height: 600, mobile: true },
  { name: 'Mobile 375px', width: 375, height: 812, mobile: true },
  { name: 'Tablet 768px', width: 768, height: 1024, mobile: false },
  { name: 'Tablet 1024px', width: 1024, height: 768, mobile: false },
  { name: 'Desktop 1440px', width: 1440, height: 900, mobile: false },
];

const THEMES = ['insource-dark', 'winter'] as const;

const PAGES = [
  { path: '/', name: 'Home', isHome: true, hasBottomCta: false, eyebrow: 'QUALITY PROMISE' },
  { path: '/lead-gen', name: 'Lead Gen', isHome: false, hasBottomCta: true, eyebrow: 'QUALITY PROMISE' },
  { path: '/pricing', name: 'Pricing', isHome: false, hasBottomCta: true, eyebrow: '02 / QUALITY PROMISE' },
];

const NEGATIVE_ITEMS = [
  'A passive “send an email” response',
  'A calendar event with a non-decision-maker',
  'A lead who does not know why they are on the call',
  'A baseline no-show',
];

const POSITIVE_ITEMS = [
  'Highly target-matched to your ICP',
  'Verified decision-maker authority',
  'Budget, need, and timeline confirmed',
  'CRM-ready handover with full outreach context',
];

const FORBIDDEN_BADGES = [
  'GATE 01',
  'GATE 02',
  'GATE 03',
  'GATE 04',
  'ICP MATCH',
  'DECISION AUTHORITY',
  'BANT CONFIRMED',
  'CRM DOSSIER',
  'Filtered Out',
  'Disqualified at Gate',
  'AUTOMATIC GATE REJECTION',
  'NEVER HANDED TO SALES',
];

export async function runChallengerM22Suite(): Promise<{ total: number; passed: number; failed: number; results: TestResult[] }> {
  const results: TestResult[] = [];
  const browser = new HeadlessBrowser();

  console.log('='.repeat(80));
  console.log(' EMPIRICAL CHALLENGER M2-2 VERIFICATION SUITE');
  console.log('='.repeat(80));

  let page: CDPPage;
  try {
    page = await browser.start();
  } catch (err: any) {
    console.error('Failed to launch browser:', err);
    throw err;
  }

  function record(name: string, passed: boolean, details?: string, error?: string) {
    results.push({ name, passed, details, error });
    const mark = passed ? '✓ PASS' : '✗ FAIL';
    console.log(`  ${mark.padEnd(8)} ${name}`);
    if (!passed && error) {
      console.log(`         ERROR: ${error}`);
    } else if (passed && details) {
      console.log(`         INFO:  ${details}`);
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. RESPONSIVENESS & ZERO OVERFLOW ACROSS ALL 3 PAGES & VIEWPORTS & THEMES
    // -------------------------------------------------------------------------
    console.log('\n--- [1] ZERO HORIZONTAL OVERFLOW ACROSS ALL 3 PAGES, 5 VIEWPORTS & 2 THEMES ---');

    for (const p of PAGES) {
      for (const vp of VIEWPORTS) {
        for (const th of THEMES) {
          const testName = `[${p.name} | ${vp.name} | ${th}] Zero horizontal overflow & #quality-sla bounds`;
          try {
            await page.setViewport(vp.width, vp.height, vp.mobile);
            await page.navigate(`${BASE_URL}${p.path}`, 400);
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${th}')`);
            await page.sleep(100);

            const audit = await page.evaluate(`
              (() => {
                const scrollW = document.documentElement.scrollWidth;
                const innerW = window.innerWidth;
                const bodyW = document.body.scrollWidth;

                const sla = document.getElementById('quality-sla');
                let slaRect = null;
                if (sla) {
                  const r = sla.getBoundingClientRect();
                  slaRect = {
                    left: r.left,
                    right: r.right,
                    width: r.width,
                    height: r.height,
                    overflows: r.right > innerW + 1.5 || r.left < -1.5
                  };
                }

                return {
                  scrollW,
                  innerW,
                  bodyW,
                  hasOverflow: scrollW > innerW || bodyW > innerW,
                  slaPresent: !!sla,
                  slaRect
                };
              })()
            `);

            if (audit.hasOverflow) {
              record(testName, false, undefined, `Overflow: doc.scrollWidth=${audit.scrollW}px, body.scrollWidth=${audit.bodyW}px > innerWidth=${audit.innerW}px`);
            } else if (!audit.slaPresent) {
              record(testName, false, undefined, `#quality-sla section missing on page`);
            } else if (audit.slaRect && audit.slaRect.overflows) {
              record(testName, false, undefined, `#quality-sla bounds overflow: left=${audit.slaRect.left}, right=${audit.slaRect.right}, innerW=${audit.innerW}`);
            } else {
              record(testName, true, `scrollWidth (${audit.scrollW}px) <= innerWidth (${audit.innerW}px), sla width=${Math.round(audit.slaRect.width)}px`);
            }
          } catch (e: any) {
            record(testName, false, undefined, e.message);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 2. ATTACHED BOTTOM CTA BUTTONS ON /lead-gen AND /pricing
    // -------------------------------------------------------------------------
    console.log('\n--- [2] ATTACHED BOTTOM CTA ON /lead-gen & /pricing, INSPECT LINK ON / ---');

    for (const p of PAGES) {
      await page.setViewport(1440, 900, false);
      await page.navigate(`${BASE_URL}${p.path}`, 400);

      const ctaData = await page.evaluate(`
        (() => {
          const sla = document.getElementById('quality-sla');
          if (!sla) return { error: '#quality-sla missing' };

          // Attached bottom callout has class 'px-6 py-8 ... border-t' containing an h3 and an 'a' with rounded-full
          const bottomCtaDiv = Array.from(sla.querySelectorAll('div')).find(d => {
            const h = d.querySelector('h3');
            const a = d.querySelector('a');
            return h && a && a.classList.contains('rounded-full') && a.textContent.includes('→');
          });

          const inspectLink = sla.querySelector('a[href="/lead-gen"]');

          return {
            hasBottomCta: !!bottomCtaDiv,
            ctaHeadline: bottomCtaDiv?.querySelector('h3')?.textContent?.trim() || null,
            ctaButtonText: bottomCtaDiv?.querySelector('a')?.textContent?.trim() || null,
            ctaButtonHref: bottomCtaDiv?.querySelector('a')?.getAttribute('href') || null,
            hasInspectLink: !!inspectLink,
            inspectHref: inspectLink?.getAttribute('href') || null
          };
        })()
      `);

      if (p.hasBottomCta) {
        const testName = `[${p.name}] Attached bottom CTA stage present, visible headline, and working link`;
        if (!ctaData.hasBottomCta) {
          record(testName, false, undefined, `Expected attached bottom CTA block inside #quality-sla`);
        } else if (!ctaData.ctaHeadline || ctaData.ctaHeadline.length < 5) {
          record(testName, false, undefined, `CTA headline is missing or empty`);
        } else if (!ctaData.ctaButtonHref || !ctaData.ctaButtonText) {
          record(testName, false, undefined, `CTA button missing href or text`);
        } else {
          record(testName, true, `Headline: "${ctaData.ctaHeadline}" | Button: "${ctaData.ctaButtonText}" -> ${ctaData.ctaButtonHref}`);
        }
      } else {
        const testName = `[${p.name}] Home page renders 'Inspect SLA Protocol →' link to /lead-gen without attached bottom CTA`;
        if (ctaData.hasBottomCta) {
          record(testName, false, undefined, `Home page should NOT have bottom CTA stage attached`);
        } else if (!ctaData.hasInspectLink || ctaData.inspectHref !== '/lead-gen') {
          record(testName, false, undefined, `Home page should have inspect link pointing to /lead-gen`);
        } else {
          record(testName, true, `Inspect link verified pointing to /lead-gen`);
        }
      }
    }

    // -------------------------------------------------------------------------
    // 3. DUAL-THEME CONTRAST & LEGIBILITY (insource-dark & winter)
    // -------------------------------------------------------------------------
    console.log('\n--- [3] DUAL-THEME LEGIBILITY & CONTRAST ---');

    for (const p of PAGES) {
      for (const th of THEMES) {
        const testName = `[${p.name} | ${th}] Dual theme heading contrast, background & accent`;
        await page.setViewport(1440, 900, false);
        await page.navigate(`${BASE_URL}${p.path}`, 400);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${th}')`);
        await page.sleep(150);

        const themeData = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla missing' };

            const heading = document.getElementById('quality-sla-heading');
            const hColor = heading ? window.getComputedStyle(heading).color : '';

            // Card canvas background
            const canvas = sla.querySelector('div.relative.rounded-3xl, div.relative.rounded-\\\\[36px\\\\]');
            const cBg = canvas ? window.getComputedStyle(canvas).backgroundColor : '';

            // Checkmarks
            const checks = Array.from(sla.querySelectorAll('span')).filter(s => s.textContent.trim() === '✓');
            const checkColors = checks.map(c => window.getComputedStyle(c).backgroundColor);

            // Crosses
            const crosses = Array.from(sla.querySelectorAll('span')).filter(s => s.textContent.trim() === '✕');

            return {
              hColor,
              cBg,
              checkColors,
              crossCount: crosses.length,
              checkCount: checks.length
            };
          })()
        `);

        // Check luminance of heading
        const match = themeData.hColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!match) {
          record(testName, false, undefined, `Cannot parse heading color: ${themeData.hColor}`);
          continue;
        }
        const lum = (0.299 * parseInt(match[1]) + 0.587 * parseInt(match[2]) + 0.114 * parseInt(match[3])) / 255;

        if (th === 'insource-dark' && lum < 0.6) {
          record(testName, false, undefined, `Dark theme heading luminance too low (${lum.toFixed(2)}): ${themeData.hColor}`);
        } else if (th === 'winter' && lum > 0.4) {
          record(testName, false, undefined, `Winter light theme heading luminance too high (${lum.toFixed(2)}): ${themeData.hColor}`);
        } else if (themeData.crossCount !== 4 || themeData.checkCount !== 4) {
          record(testName, false, undefined, `Expected 4 ✕ and 4 ✓ icons, found ${themeData.crossCount} ✕ and ${themeData.checkCount} ✓`);
        } else {
          // Check electric lime checkmark: rgb(149, 235, 75)
          const limeOk = themeData.checkColors.every((c: string) => c.includes('149') && c.includes('235') && c.includes('75'));
          if (!limeOk) {
            record(testName, false, undefined, `Checkmark badge background is not #95eb4b: ${JSON.stringify(themeData.checkColors)}`);
          } else {
            record(testName, true, `Heading lum=${lum.toFixed(2)}, canvasBg=${themeData.cBg}, 4 neg & 4 pos badges verified with #95eb4b`);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 4. VERBATIM CONTENT & ZERO BADGE SALAD
    // -------------------------------------------------------------------------
    console.log('\n--- [4] VERBATIM ITEMS & ZERO BADGE SALAD ---');

    for (const p of PAGES) {
      await page.navigate(`${BASE_URL}${p.path}`, 400);

      const content = await page.evaluate(`
        (() => {
          const sla = document.getElementById('quality-sla');
          if (!sla) return { error: '#quality-sla missing' };

          const text = sla.textContent || '';
          const html = sla.innerHTML || '';

          return { text, html };
        })()
      `);

      // Eyebrow prefix check
      const eyebrowTest = `[${p.name}] Eyebrow text equals "${p.eyebrow}"`;
      if (!content.text.includes(p.eyebrow)) {
        record(eyebrowTest, false, undefined, `Eyebrow "${p.eyebrow}" not found in section`);
      } else {
        record(eyebrowTest, true, `Eyebrow verified`);
      }

      // Verbatim negative items with curly quotes
      for (const neg of NEGATIVE_ITEMS) {
        const t = `[${p.name}] Negative item verbatim: "${neg}"`;
        if (!content.text.includes(neg)) {
          record(t, false, undefined, `Missing verbatim negative item`);
        } else {
          record(t, true, `Verbatim match`);
        }
      }

      // Verbatim positive items
      for (const pos of POSITIVE_ITEMS) {
        const t = `[${p.name}] Positive item verbatim: "${pos}"`;
        if (!content.text.includes(pos)) {
          record(t, false, undefined, `Missing verbatim positive item`);
        } else {
          record(t, true, `Verbatim match`);
        }
      }

      // Zero forbidden badges
      for (const b of FORBIDDEN_BADGES) {
        const t = `[${p.name}] Badge "${b}" eliminated`;
        if (content.html.includes(b)) {
          record(t, false, undefined, `Found forbidden badge clutter: "${b}"`);
        } else {
          record(t, true, `Cleanly removed`);
        }
      }
    }

    // -------------------------------------------------------------------------
    // 5. WEB INTERFACE GUIDELINES & A11Y
    // -------------------------------------------------------------------------
    console.log('\n--- [5] WEB INTERFACE GUIDELINES & ACCESSIBILITY ---');

    for (const p of PAGES) {
      await page.navigate(`${BASE_URL}${p.path}`, 400);

      const a11y = await page.evaluate(`
        (() => {
          const sla = document.getElementById('quality-sla');
          if (!sla) return { error: '#quality-sla missing' };

          const labelledBy = sla.getAttribute('aria-labelledby');
          const heading = document.getElementById(labelledBy || '');
          const isH2 = heading && heading.tagName === 'H2';

          const tabulars = Array.from(sla.querySelectorAll('.tabular-nums')).map(el => el.textContent.trim());

          const spans = Array.from(sla.querySelectorAll('span'));
          const decorativeCheck = spans.filter(s => s.textContent.trim() === '✓').every(s => s.getAttribute('aria-hidden') === 'true');
          const decorativeCross = spans.filter(s => s.textContent.trim() === '✕').every(s => s.getAttribute('aria-hidden') === 'true');

          const links = Array.from(sla.querySelectorAll('a'));
          const linksRing = links.every(a => a.className.includes('focus-visible:ring'));

          const rows = Array.from(sla.querySelectorAll('.sla-row'));

          return {
            isH2,
            labelledBy,
            tabulars,
            decorativeCheck,
            decorativeCross,
            linksCount: links.length,
            linksRing,
            rowCount: rows.length
          };
        })()
      `);

      const tName = `[${p.name}] A11y & WIG (ARIA heading, tabular-nums, aria-hidden, focus-visible)`;
      if (!a11y.isH2) {
        record(tName, false, undefined, `aria-labelledby (${a11y.labelledBy}) does not link to H2`);
      } else if (!a11y.tabulars.includes('$0.00') || !a11y.tabulars.some((t: string) => t.includes('100% BANT'))) {
        record(tName, false, undefined, `Missing tabular-nums on stats: ${JSON.stringify(a11y.tabulars)}`);
      } else if (!a11y.decorativeCheck || !a11y.decorativeCross) {
        record(tName, false, undefined, `Decorative ✓ or ✕ missing aria-hidden="true"`);
      } else if (!a11y.linksRing) {
        record(tName, false, undefined, `Interactive links missing focus-visible:ring`);
      } else if (a11y.rowCount !== 8) {
        record(tName, false, undefined, `Expected 8 .sla-row items, found ${a11y.rowCount}`);
      } else {
        record(tName, true, `H2 aria-labelledby, tabular stats ($0.00, 100% BANT), aria-hidden icons, focus-visible on ${a11y.linksCount} links, 8 .sla-row items`);
      }
    }

  } finally {
    await browser.close();
  }

  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  console.log('\n' + '='.repeat(80));
  console.log(` EMPIRICAL CHALLENGER M2-2 VERIFICATION SUMMARY`);
  console.log('='.repeat(80));
  console.log(`  Total:  ${total}`);
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log('='.repeat(80));

  return { total, passed, failed, results };
}

if (require.main === module) {
  runChallengerM22Suite()
    .then(({ failed }) => {
      if (failed > 0) process.exit(1);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Suite error:', err);
      process.exit(1);
    });
}
