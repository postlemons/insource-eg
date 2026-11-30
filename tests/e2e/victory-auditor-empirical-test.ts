import { HeadlessBrowser, CDPPage } from './cdp';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  details?: string;
}

function calculateRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function calculateContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseRgb(str: string): { r: number; g: number; b: number } | null {
  const match = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!match) return null;
  return {
    r: parseInt(match[1], 10),
    g: parseInt(match[2], 10),
    b: parseInt(match[3], 10),
  };
}

function extractColorStops(bgImage: string): number[] {
  const lums: number[] = [];
  const regex = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(bgImage)) !== null) {
    const r = parseInt(m[1], 10);
    const g = parseInt(m[2], 10);
    const b = parseInt(m[3], 10);
    lums.push(calculateRelativeLuminance(r, g, b));
  }
  return lums;
}

async function runVictoryAudit(): Promise<void> {
  const baseUrl = 'http://localhost:3000';
  const results: TestResult[] = [];
  const browser = new HeadlessBrowser();
  let page: CDPPage | null = null;

  try {
    page = await browser.start();
    console.log('--- INDEPENDENT VICTORY AUDITOR EMPIRICAL VERIFICATION ---');

    // -------------------------------------------------------------------------
    // Check 1: Programmatic CDP scroll-stacking at 1440px viewport (Home & Lead Gen)
    // -------------------------------------------------------------------------
    for (const route of ['/', '/lead-gen']) {
      const name = `CDP Scroll-Stacking 1440px on ${route}`;
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${baseUrl}${route}`, 800);

        const cardDetails = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            return cards.map(c => {
              const cs = window.getComputedStyle(c);
              return {
                id: c.id,
                position: cs.position,
                top: cs.top,
                zIndex: parseInt(cs.zIndex, 10) || 0
              };
            });
          })()
        `);

        if (cardDetails.length !== 7) {
          throw new Error(`Expected 7 leadgen cards, found ${cardDetails.length}`);
        }

        for (const c of cardDetails) {
          if (c.position !== 'sticky') throw new Error(`Card ${c.id} position is ${c.position}, expected sticky`);
          if (c.top !== '112px' && c.top !== '7rem') throw new Error(`Card ${c.id} top is ${c.top}, expected 112px`);
        }

        for (let i = 1; i < cardDetails.length; i++) {
          if (cardDetails[i].zIndex <= cardDetails[i - 1].zIndex) {
            throw new Error(`z-index not strictly ascending: ${cardDetails[i].id} (${cardDetails[i].zIndex}) <= ${cardDetails[i - 1].id} (${cardDetails[i - 1].zIndex})`);
          }
        }

        // Test scroll dynamics
        const scrollTest = await page.evaluate(`
          (async () => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            cards[0].scrollIntoView({ behavior: 'instant', block: 'start' });
            await new Promise(r => setTimeout(r, 100));
            const diff0 = cards[0].getBoundingClientRect().top - 112;
            window.scrollBy(0, diff0);
            await new Promise(r => setTimeout(r, 100));

            const top0Docked = cards[0].getBoundingClientRect().top;

            // Scroll down +250px
            window.scrollBy(0, 250);
            await new Promise(r => setTimeout(r, 100));
            const top0Pinned = cards[0].getBoundingClientRect().top;

            // Scroll so Card 1 reaches top
            const diff1 = cards[1].getBoundingClientRect().top - 112;
            window.scrollBy(0, diff1);
            await new Promise(r => setTimeout(r, 100));
            const top1Docked = cards[1].getBoundingClientRect().top;
            const top0Under = cards[0].getBoundingClientRect().top;

            // Hit test: topmost element should belong to card 1
            const hit = document.elementFromPoint(window.innerWidth / 2, 120);
            const card1Hit = cards[1].contains(hit);

            return { top0Docked, top0Pinned, top1Docked, top0Under, card1Hit };
          })()
        `);

        if (Math.abs(scrollTest.top0Docked - 112) > 3) {
          throw new Error(`Card 0 not docked at 112px: ${scrollTest.top0Docked}`);
        }
        if (Math.abs(scrollTest.top0Pinned - 112) > 3) {
          throw new Error(`Card 0 unpinned during scroll: ${scrollTest.top0Pinned}`);
        }
        if (Math.abs(scrollTest.top1Docked - 112) > 3) {
          throw new Error(`Card 1 not docked at 112px: ${scrollTest.top1Docked}`);
        }
        if (!scrollTest.card1Hit) {
          throw new Error(`Card 1 does not stack over Card 0 in hit testing`);
        }

        results.push({ name, passed: true, details: '7 cards sticky top 112px, ascending zIndex, verified pin & glide stack' });
      } catch (err: any) {
        results.push({ name, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // Check 2: Relative luminance > 0.65 on all 7 cards in both themes
    // -------------------------------------------------------------------------
    for (const theme of ['insource-dark', 'winter']) {
      for (const route of ['/', '/lead-gen']) {
        const name = `Pastel Luminance > 0.65 [${theme} @ ${route}]`;
        try {
          await page.setViewport(1440, 900, false);
          await page.navigate(`${baseUrl}${route}`, 500);
          await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
          await page.sleep(150);

          const cards = await page.evaluate(`
            (() => {
              const els = Array.from(document.querySelectorAll('.leadgen-stage-card'));
              return els.map(c => {
                const cs = window.getComputedStyle(c);
                const h3 = c.querySelector('h3');
                const p = c.querySelector('p');
                return {
                  id: c.id,
                  bgColor: cs.backgroundColor,
                  bgImage: cs.backgroundImage,
                  textColor: cs.color,
                  h3Color: h3 ? window.getComputedStyle(h3).color : cs.color,
                  pColor: p ? window.getComputedStyle(p).color : cs.color
                };
              });
            })()
          `);

          if (cards.length !== 7) throw new Error(`Expected 7 cards, got ${cards.length}`);

          const lumStats: string[] = [];
          for (const card of cards) {
            const bgRgb = parseRgb(card.bgColor);
            const bgLum = bgRgb ? calculateRelativeLuminance(bgRgb.r, bgRgb.g, bgRgb.b) : 1.0;
            const stopLums = extractColorStops(card.bgImage);
            const minLum = stopLums.length > 0 ? Math.min(...stopLums, bgLum) : bgLum;

            if (minLum <= 0.65) {
              throw new Error(`Card ${card.id} has min luminance ${minLum.toFixed(4)} <= 0.65! Dark surface detected.`);
            }

            const textRgb = parseRgb(card.textColor) || { r: 11, g: 18, b: 14 };
            const textLum = calculateRelativeLuminance(textRgb.r, textRgb.g, textRgb.b);
            const contrast = calculateContrastRatio(minLum, textLum);
            if (contrast < 7.0) {
              throw new Error(`Card ${card.id} text contrast ${contrast.toFixed(2)}:1 is below 7:1`);
            }

            lumStats.push(`${card.id}: minLum=${minLum.toFixed(3)}, contrast=${contrast.toFixed(1)}:1`);
          }

          results.push({ name, passed: true, details: `All 7 cards > 0.65 luminance. Range: ${lumStats[0]} to ${lumStats[6]}` });
        } catch (err: any) {
          results.push({ name, passed: false, error: err.message });
        }
      }
    }

    // -------------------------------------------------------------------------
    // Check 3: Zero Horizontal Overflow across 375, 768, 1024, 1440px in both themes
    // -------------------------------------------------------------------------
    const viewports = [
      { name: '375px', w: 375, h: 812, m: true },
      { name: '768px', w: 768, h: 1024, m: false },
      { name: '1024px', w: 1024, h: 768, m: false },
      { name: '1440px', w: 1440, h: 900, m: false },
    ];

    for (const route of ['/', '/lead-gen']) {
      for (const theme of ['insource-dark', 'winter']) {
        for (const vp of viewports) {
          const name = `Zero Overflow [${route} @ ${vp.name} (${theme})]`;
          try {
            await page.setViewport(vp.w, vp.h, vp.m);
            await page.navigate(`${baseUrl}${route}`, 400);
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
            await page.sleep(100);

            const overflow = await page.evaluate(`
              (() => {
                const s1 = document.documentElement.scrollWidth <= window.innerWidth;
                const section = document.getElementById('leadgen-workflow-stage');
                if (section) section.scrollIntoView({ behavior: 'instant', block: 'start' });
                const s2 = document.documentElement.scrollWidth <= window.innerWidth;
                return {
                  initialPass: s1,
                  scrolledPass: s2,
                  scrollW: document.documentElement.scrollWidth,
                  innerW: window.innerWidth
                };
              })()
            `);

            if (!overflow.initialPass || !overflow.scrolledPass) {
              throw new Error(`Horizontal overflow: scrollWidth=${overflow.scrollW}px > innerWidth=${overflow.innerW}px`);
            }

            results.push({ name, passed: true, details: `scrollWidth (${overflow.scrollW}px) <= innerWidth (${overflow.innerW}px)` });
          } catch (err: any) {
            results.push({ name, passed: false, error: err.message });
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // Check 4: Bespoke Alternating SVGs (7 distinct SVGs, alternating layout)
    // -------------------------------------------------------------------------
    {
      const name = 'Bespoke Alternating SVGs on Stage Cards';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${baseUrl}/`, 500);

        const svgInfo = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            return cards.map((c, i) => {
              const svg = c.querySelector('svg');
              const gridCols = c.querySelector('.grid');
              const children = gridCols ? Array.from(gridCols.children) : [];
              const firstChildHasSvg = children[0] ? Boolean(children[0].querySelector('svg')) : false;

              return {
                id: c.id,
                hasSvg: Boolean(svg),
                svgHtml: svg ? svg.innerHTML.trim().slice(0, 50) : '',
                firstChildHasSvg,
                isOddStage: (i % 2 === 0) // 0, 2, 4, 6 -> stages 01, 03, 05, 07
              };
            });
          })()
        `);

        if (svgInfo.length !== 7) throw new Error(`Expected 7 cards, got ${svgInfo.length}`);

        const distinctSvgSnippets = new Set(svgInfo.map(s => s.svgHtml));
        if (distinctSvgSnippets.size !== 7) {
          throw new Error(`Expected 7 distinct SVGs, found ${distinctSvgSnippets.size} unique`);
        }

        for (const s of svgInfo) {
          if (!s.hasSvg) throw new Error(`Card ${s.id} missing SVG`);
          if (s.isOddStage && !s.firstChildHasSvg) {
            throw new Error(`Odd stage ${s.id} expected SVG in first (left) column`);
          }
          if (!s.isOddStage && s.firstChildHasSvg) {
            throw new Error(`Even stage ${s.id} expected SVG in second (right) column`);
          }
        }

        results.push({ name, passed: true, details: '7 distinct bespoke SVGs strictly alternating Left (odd) and Right (even)' });
      } catch (err: any) {
        results.push({ name, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // Check 5: Anchor IDs & scroll-margin-top >= 112px on /lead-gen
    // -------------------------------------------------------------------------
    {
      const name = 'Anchor IDs & Deep-Link Clearance (#stage-01..07 on /lead-gen)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${baseUrl}/lead-gen`, 500);

        const anchorData = await page.evaluate(`
          (() => {
            const stages = ['stage-01', 'stage-02', 'stage-03', 'stage-04', 'stage-05', 'stage-06', 'stage-07'];
            return stages.map(id => {
              const el = document.getElementById(id);
              if (!el) return { id, exists: false };
              const cs = window.getComputedStyle(el);
              const smt = cs.scrollMarginTop || cs.getPropertyValue('scroll-margin-top');
              return { id, exists: true, smt: parseFloat(smt) || 0 };
            });
          })()
        `);

        for (const a of anchorData) {
          if (!a.exists) throw new Error(`Anchor #${a.id} not found in DOM`);
          if (a.smt < 112) throw new Error(`Anchor #${a.id} scrollMarginTop is ${a.smt}px (< 112px)`);
        }

        results.push({ name, passed: true, details: 'All 7 anchor IDs present with scroll-mt-28 (112px clearance)' });
      } catch (err: any) {
        results.push({ name, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // Check 6: Reduced Motion disables scale transforms
    // -------------------------------------------------------------------------
    {
      const name = 'prefers-reduced-motion: reduce disables dynamic transform scale';
      try {
        await page.setViewport(1440, 900, false);
        await page.setReducedMotion(true);
        await page.navigate(`${baseUrl}/`, 500);
        await page.evaluate(`window.scrollTo(0, 1500)`);
        await page.sleep(100);

        const motionData = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            return cards.map(c => ({
              id: c.id,
              transform: window.getComputedStyle(c).transform,
              inlineTransform: c.style.transform
            }));
          })()
        `);

        for (const c of motionData) {
          const isNone = c.transform === 'none' || c.transform.startsWith('matrix(1, 0, 0, 1, 0, 0');
          if (!isNone || (c.inlineTransform && c.inlineTransform.includes('scale'))) {
            throw new Error(`Card ${c.id} has active transform: ${c.transform} (inline: ${c.inlineTransform})`);
          }
        }

        await page.setReducedMotion(false);
        results.push({ name, passed: true, details: 'Scale transforms completely suppressed when reduced-motion active' });
      } catch (err: any) {
        await page.setReducedMotion(false).catch(() => {});
        results.push({ name, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // Check 7: Previous milestones regression (Metrics Staircase & SLA Ledger)
    // -------------------------------------------------------------------------
    {
      const name = 'Prior Milestones Regression (Metrics Staircase & SLA Ledger)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${baseUrl}/`, 500);

        const prevCheck = await page.evaluate(`
          (() => {
            const metricsBar = document.getElementById('trust-metrics-bar');
            const metricsCards = metricsBar ? metricsBar.querySelectorAll('.metric-card') : [];
            const slaSection = document.getElementById('quality-sla');
            const slaRows = slaSection ? slaSection.querySelectorAll('.sla-row') : [];
            return {
              hasMetricsBar: Boolean(metricsBar),
              metricsCardCount: metricsCards.length,
              hasSlaSection: Boolean(slaSection),
              slaRowCount: slaRows.length
            };
          })()
        `);

        if (!prevCheck.hasMetricsBar || prevCheck.metricsCardCount !== 4) {
          throw new Error(`Trust metrics bar missing or cards count !== 4 (found ${prevCheck.metricsCardCount})`);
        }
        if (!prevCheck.hasSlaSection) {
          throw new Error('Quality SLA editorial ledger missing from homepage');
        }
        if (prevCheck.slaRowCount < 8) {
          throw new Error(`Expected at least 8 SLA rows (4 negative + 4 positive), found ${prevCheck.slaRowCount}`);
        }

        results.push({ name, passed: true, details: `4 trust metrics cards and minimalist SLA ledger (${prevCheck.slaRowCount} items) verified intact` });
      } catch (err: any) {
        results.push({ name, passed: false, error: err.message });
      }
    }

    // Print results table
    console.log('\n================================================================================');
    console.log('VICTORY AUDITOR EMPIRICAL VERIFICATION RESULTS:');
    console.log('================================================================================');
    let allPassed = true;
    for (const r of results) {
      if (r.passed) {
        console.log(`  ✓ PASS: ${r.name}`);
        if (r.details) console.log(`         (${r.details})`);
      } else {
        allPassed = false;
        console.log(`  ✗ FAIL: ${r.name}`);
        console.log(`         ERROR: ${r.error}`);
      }
    }
    console.log('================================================================================');
    console.log(`Total checks: ${results.length} | Passed: ${results.filter(r => r.passed).length} | Failed: ${results.filter(r => !r.passed).length}`);

    if (!allPassed) {
      process.exit(1);
    }
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

runVictoryAudit().catch(err => {
  console.error('Audit execution error:', err);
  process.exit(1);
});
