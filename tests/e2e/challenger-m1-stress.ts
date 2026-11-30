import { HeadlessBrowser, CDPPage } from './cdp';

interface TestResult {
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

async function runEmpiricalStressSuite() {
  const results: TestResult[] = [];
  const browser = new HeadlessBrowser();
  const baseUrl = 'http://localhost:3000';

  console.log('='.repeat(80));
  console.log(' EMPIRICAL CHALLENGER STRESS SUITE: MILESTONE M1');
  console.log('='.repeat(80));

  try {
    const page = await browser.start();

    // -------------------------------------------------------------------------
    // TEST 1: Mobile (375px) Layout, 2x2 Grid Geometry & Zero Overflow
    // -------------------------------------------------------------------------
    for (const theme of ['insource-dark', 'winter'] as const) {
      const testName = `[Mobile 375px / ${theme}] Layout, 2x2 Grid & Zero Overflow`;
      try {
        await page.setViewport(375, 812, true);
        await page.navigate(baseUrl, 600);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
        await page.sleep(200);

        const mobileLayout = await page.evaluate(`
          (() => {
            const scrollW = document.documentElement.scrollWidth;
            const innerW = window.innerWidth;
            const bodyScrollW = document.body.scrollWidth;

            // Find any overflowing elements
            const allElements = Array.from(document.querySelectorAll('*'));
            const overflowingEls = allElements
              .filter(el => {
                const rect = el.getBoundingClientRect();
                return rect.right > innerW + 1;
              })
              .map(el => ({
                tag: el.tagName,
                id: el.id,
                className: el.className ? el.className.toString().slice(0, 50) : '',
                right: el.getBoundingClientRect().right
              }))
              .slice(0, 5);

            const bar = document.getElementById('trust-metrics-bar');
            if (!bar) return { error: 'trust-metrics-bar not found' };
            const cards = Array.from(bar.querySelectorAll('.metric-card'));
            if (cards.length !== 4) return { error: 'Expected 4 metric cards, found ' + cards.length };

            const rects = cards.map(c => {
              const r = c.getBoundingClientRect();
              const style = window.getComputedStyle(c);
              return {
                top: r.top,
                bottom: r.bottom,
                left: r.left,
                right: r.right,
                width: r.width,
                height: r.height,
                transform: style.transform
              };
            });

            return {
              scrollW,
              innerW,
              bodyScrollW,
              overflowingEls,
              rects
            };
          })()
        `);

        if (mobileLayout.error) throw new Error(mobileLayout.error);
        if (mobileLayout.scrollW > mobileLayout.innerW) {
          throw new Error(
            `Mobile horizontal overflow: scrollWidth=${mobileLayout.scrollW}px > innerWidth=${mobileLayout.innerW}px. Overflowing elements: ${JSON.stringify(mobileLayout.overflowingEls)}`
          );
        }

        const rects = mobileLayout.rects;
        // Verify 2x2 grid geometry:
        // Row 1: card 0 and card 1
        const row1Diff = Math.abs(rects[0].top - rects[1].top);
        if (row1Diff > 2) throw new Error(`Row 1 top difference > 2px: ${row1Diff}px (card 0: ${rects[0].top}, card 1: ${rects[1].top})`);

        // Row 2: card 2 and card 3
        const row2Diff = Math.abs(rects[2].top - rects[3].top);
        if (row2Diff > 2) throw new Error(`Row 2 top difference > 2px: ${row2Diff}px (card 2: ${rects[2].top}, card 3: ${rects[3].top})`);

        // Row 2 is below Row 1
        if (rects[2].top <= rects[0].bottom) {
          throw new Error(`Row 2 top (${rects[2].top}) is not below Row 1 bottom (${rects[0].bottom})`);
        }

        // Columns: card 0 & 2 on left, card 1 & 3 on right
        if (rects[0].left >= rects[1].left) throw new Error(`Card 0 left >= Card 1 left: ${rects[0].left} >= ${rects[1].left}`);
        if (rects[2].left >= rects[3].left) throw new Error(`Card 2 left >= Card 3 left: ${rects[2].left} >= ${rects[3].left}`);

        // Column alignment within 2px
        const col1Align = Math.abs(rects[0].left - rects[2].left);
        const col2Align = Math.abs(rects[1].left - rects[3].left);
        if (col1Align > 2) throw new Error(`Column 1 left alignment mismatch: ${col1Align}px`);
        if (col2Align > 2) throw new Error(`Column 2 left alignment mismatch: ${col2Align}px`);

        // No staircase vertical displacement on mobile
        for (let i = 0; i < 4; i++) {
          if (rects[i].transform !== 'none' && !rects[i].transform.startsWith('matrix(1, 0, 0, 1, 0, 0')) {
            throw new Error(`Card ${i} has unexpected transform on mobile: ${rects[i].transform}`);
          }
        }

        results.push({
          name: testName,
          passed: true,
          details: `2x2 grid aligned (Row 1 diff: ${row1Diff.toFixed(1)}px, Row 2 diff: ${row2Diff.toFixed(1)}px, scrollWidth: ${mobileLayout.scrollW}px <= ${mobileLayout.innerW}px, transforms: none)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 2: Count-up animation & tabular-nums on Mobile
    // -------------------------------------------------------------------------
    {
      const testName = '[Mobile 375px] Count-up Animation & Tabular Nums Execution';
      try {
        await page.setViewport(375, 812, true);
        await page.navigate(baseUrl, 600);
        // Scroll into view of metrics bar
        await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            if (bar) bar.scrollIntoView({ behavior: 'instant' });
          })()
        `);
        // Wait for counter anime.js duration (1800ms + buffer)
        await page.sleep(2200);

        const counterCheck = await page.evaluate(`
          (() => {
            const counters = Array.from(document.querySelectorAll('#trust-metrics-bar .stat-counter'));
            return counters.map(c => {
              const style = window.getComputedStyle(c);
              return {
                text: c.textContent.trim(),
                target: c.getAttribute('data-target'),
                suffix: c.getAttribute('data-suffix') || '',
                fontVariantNumeric: style.fontVariantNumeric
              };
            });
          })()
        `);

        if (counterCheck.length !== 4) throw new Error(`Expected 4 counters, found ${counterCheck.length}`);

        const expectedValues = ['8+', '200+', '4', '100%'];
        for (let i = 0; i < 4; i++) {
          if (counterCheck[i].text !== expectedValues[i]) {
            throw new Error(`Counter ${i} mismatch: expected "${expectedValues[i]}", got "${counterCheck[i].text}"`);
          }
          if (!counterCheck[i].fontVariantNumeric.includes('tabular-nums')) {
            throw new Error(`Counter ${i} lacks tabular-nums: got "${counterCheck[i].fontVariantNumeric}"`);
          }
        }

        results.push({
          name: testName,
          passed: true,
          details: `All 4 counters animated to target [${counterCheck.map(c => c.text).join(', ')}] with font-variant-numeric: tabular-nums`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 3: Responsive Breakpoints (768px, 1024px, 1440px) Staircase & Alignment
    // -------------------------------------------------------------------------
    const viewports = [
      { name: 'Tablet 768px', width: 768, height: 1024 },
      { name: 'Desktop 1024px', width: 1024, height: 768 },
      { name: 'Desktop 1440px', width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      const testName = `[${vp.name}] Staircase Dynamics (Initial Alignment <= 2px & Strictly Ascending on Scroll)`;
      try {
        await page.setViewport(vp.width, vp.height, false);
        await page.navigate(baseUrl, 600);
        await page.evaluate(`window.scrollTo(0, 0)`);
        await page.sleep(200);

        // Initial scroll position: all 4 cards horizontally aligned
        const initialCheck = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
            const tops = cards.map(c => c.getBoundingClientRect().top);
            const scrollW = document.documentElement.scrollWidth;
            const innerW = window.innerWidth;
            return {
              tops,
              scrollW,
              innerW,
              diff: Math.max(...tops) - Math.min(...tops)
            };
          })()
        `);

        if (initialCheck.scrollW > initialCheck.innerW) {
          throw new Error(`Horizontal overflow at ${vp.name} scrollY=0: scrollW=${initialCheck.scrollW} > innerW=${initialCheck.innerW}`);
        }
        if (initialCheck.diff > 2) {
          throw new Error(`Initial horizontal alignment diff > 2px: ${initialCheck.diff.toFixed(2)}px (tops: ${initialCheck.tops.map(t => t.toFixed(1)).join(', ')})`);
        }

        // Scroll down progressively and test staircase formation
        await page.evaluate(`window.scrollTo(0, 500)`);
        await page.sleep(250);

        const scrolledCheck = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
            const tops = cards.map(c => c.getBoundingClientRect().top);
            const transforms = cards.map(c => window.getComputedStyle(c).transform);
            const scrollW = document.documentElement.scrollWidth;
            const innerW = window.innerWidth;
            return {
              tops,
              transforms,
              scrollW,
              innerW,
              isAscending: tops[0] > tops[1] && tops[1] > tops[2] && tops[2] > tops[3]
            };
          })()
        `);

        if (scrolledCheck.scrollW > scrolledCheck.innerW) {
          throw new Error(`Horizontal overflow during scroll at ${vp.name}: scrollW=${scrolledCheck.scrollW} > innerW=${scrolledCheck.innerW}`);
        }
        if (!scrolledCheck.isAscending) {
          throw new Error(
            `Staircase not strictly ascending at ${vp.name} (card[0].top > card[1].top > card[2].top > card[3].top). Tops: ${scrolledCheck.tops.map(t => t.toFixed(1)).join(' > ')}`
          );
        }

        results.push({
          name: testName,
          passed: true,
          details: `Initial diff: ${initialCheck.diff.toFixed(2)}px <= 2px. Scrolled tops: [${scrolledCheck.tops.map(t => t.toFixed(1)).join(' > ')}] strictly ascending.`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 4: Full-width Divider Line Removal Check
    // -------------------------------------------------------------------------
    {
      const testName = 'Divider Line Removal on #pillars-auto-drawer';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(baseUrl, 600);

        const dividerCheck = await page.evaluate(`
          (() => {
            const pillars = document.getElementById('pillars-auto-drawer');
            if (!pillars) return { error: '#pillars-auto-drawer not found' };
            const style = window.getComputedStyle(pillars);
            return {
              borderTopWidth: style.borderTopWidth,
              borderTopStyle: style.borderTopStyle,
              borderBottomWidth: style.borderBottomWidth,
              borderBottomStyle: style.borderBottomStyle,
              classNames: pillars.className
            };
          })()
        `);

        if (dividerCheck.error) throw new Error(dividerCheck.error);

        const borderTopPx = parseFloat(dividerCheck.borderTopWidth || '0');
        if (borderTopPx > 0) {
          throw new Error(`Top border on #pillars-auto-drawer still present: ${dividerCheck.borderTopWidth}`);
        }
        if (dividerCheck.classNames.includes('border-y')) {
          throw new Error(`Class 'border-y' still present in #pillars-auto-drawer classes: ${dividerCheck.classNames}`);
        }

        results.push({
          name: testName,
          passed: true,
          details: `borderTopWidth is ${dividerCheck.borderTopWidth} (0px), borderBottomWidth is ${dividerCheck.borderBottomWidth} (preserved)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 5: Reduced Motion Compliance (Scroll displacement disabled)
    // -------------------------------------------------------------------------
    {
      const testName = 'Reduced Motion: Staircase Vertical Displacement Halted';
      try {
        await page.setViewport(1440, 900, false);
        await page.setReducedMotion(true);
        await page.navigate(baseUrl, 600);
        await page.evaluate(`window.scrollTo(0, 500)`);
        await page.sleep(250);

        const rmCheck = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card'));
            const tops = cards.map(c => c.getBoundingClientRect().top);
            const transforms = cards.map(c => window.getComputedStyle(c).transform);
            const diff = Math.max(...tops) - Math.min(...tops);
            return {
              tops,
              transforms,
              diff
            };
          })()
        `);

        await page.setReducedMotion(false);

        if (rmCheck.diff > 1) {
          throw new Error(`Vertical displacement animated despite prefers-reduced-motion: diff = ${rmCheck.diff.toFixed(2)}px (tops: ${rmCheck.tops.join(', ')})`);
        }

        results.push({
          name: testName,
          passed: true,
          details: `Under prefers-reduced-motion: reduce, diff = ${rmCheck.diff.toFixed(2)}px (all tops identical, displacement disabled)`
        });
      } catch (err: any) {
        await page.setReducedMotion(false);
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 6: Dual-Theme Contrast & Card Readability Audit (via Canvas sRGB)
    // -------------------------------------------------------------------------
    for (const theme of ['insource-dark', 'winter'] as const) {
      const testName = `[Dual Theme / ${theme}] Contrast Ratios & Readability Audit`;
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(baseUrl, 600);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
        await page.sleep(400);

        const contrastResult = await page.evaluate(`
          (() => {
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });

            function colorToRgb(colorStr, bgRgb = [0, 0, 0]) {
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = "rgb(" + bgRgb.join(",") + ")";
              ctx.fillRect(0, 0, 1, 1);
              ctx.fillStyle = colorStr;
              ctx.fillRect(0, 0, 1, 1);
              const data = ctx.getImageData(0, 0, 1, 1).data;
              return [data[0], data[1], data[2]];
            }

            function lum(rgb) {
              const a = rgb.map(v => {
                v /= 255;
                return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
              });
              return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
            }

            function ratio(rgb1, rgb2) {
              const l1 = lum(rgb1);
              const l2 = lum(rgb2);
              return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            }

            const bodyStyle = window.getComputedStyle(document.body);
            const bodyBgRgb = colorToRgb(bodyStyle.backgroundColor);

            const card = document.querySelector("#trust-metrics-bar .metric-card");
            const counter = document.querySelector("#trust-metrics-bar .stat-counter");
            const label = document.querySelector("#trust-metrics-bar .metric-card span");

            const cardBgStr = window.getComputedStyle(card).backgroundColor;
            const cardEffectiveRgb = colorToRgb(cardBgStr, bodyBgRgb);

            const counterColorStr = window.getComputedStyle(counter).color;
            const counterEffectiveRgb = colorToRgb(counterColorStr, cardEffectiveRgb);

            const labelColorStr = window.getComputedStyle(label).color;
            const labelEffectiveRgb = colorToRgb(labelColorStr, cardEffectiveRgb);

            return {
              counterContrast: ratio(counterEffectiveRgb, cardEffectiveRgb),
              labelContrast: ratio(labelEffectiveRgb, cardEffectiveRgb),
              cardRgb: cardEffectiveRgb,
              counterRgb: counterEffectiveRgb,
              labelRgb: labelEffectiveRgb
            };
          })()
        `);

        // Check WCAG AA limits:
        // Large bold counter: >= 3.0:1
        // Normal text label: >= 4.5:1
        if (contrastResult.counterContrast < 3.0) {
          throw new Error(`Stat counter contrast ratio too low in ${theme}: ${contrastResult.counterContrast.toFixed(2)}:1 (minimum 3.0:1)`);
        }
        if (contrastResult.labelContrast < 4.5) {
          throw new Error(`Label contrast ratio too low in ${theme}: ${contrastResult.labelContrast.toFixed(2)}:1 (minimum 4.5:1)`);
        }

        results.push({
          name: testName,
          passed: true,
          details: `Card RGB: [${contrastResult.cardRgb.join(', ')}], Counter contrast: ${contrastResult.counterContrast.toFixed(2)}:1 (>= 3.0:1), Label contrast: ${contrastResult.labelContrast.toFixed(2)}:1 (>= 4.5:1)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // TEST 7: Continuous Dynamic Scroll Overflow Check (Mobile & Desktop)
    // -------------------------------------------------------------------------
    for (const vp of [{ name: 'Mobile 375px', width: 375, height: 812, mobile: true }, { name: 'Desktop 1440px', width: 1440, height: 900, mobile: false }]) {
      const testName = `[Continuous Scroll Stress / ${vp.name}] Zero Horizontal Overflow across scroll offsets`;
      try {
        await page.setViewport(vp.width, vp.height, vp.mobile);
        await page.navigate(baseUrl, 600);

        // Test at scroll positions: 0, 150, 300, 450, 600, 750, 900, 1200
        const scrollOffsets = [0, 150, 300, 450, 600, 750, 900, 1200];
        for (const scrollY of scrollOffsets) {
          await page.evaluate(`window.scrollTo(0, ${scrollY})`);
          await page.sleep(60);

          const overflow = await page.evaluate(`
            (() => {
              const scrollW = document.documentElement.scrollWidth;
              const innerW = window.innerWidth;
              return {
                scrollW,
                innerW,
                hasOverflow: scrollW > innerW
              };
            })()
          `);

          if (overflow.hasOverflow) {
            throw new Error(`Overflow detected at scrollY=${scrollY}: scrollWidth=${overflow.scrollW}px > innerWidth=${overflow.innerW}px`);
          }
        }

        results.push({
          name: testName,
          passed: true,
          details: `Zero horizontal overflow verified across 8 scroll offsets (0px to 1200px)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

  } finally {
    await browser.close();
  }

  // Print Summary
  console.log('\n' + '='.repeat(80));
  console.log(' EMPIRICAL CHALLENGER STRESS SUITE RESULTS');
  console.log('='.repeat(80));

  let allPassed = true;
  for (const r of results) {
    if (r.passed) {
      console.log(`  ✓ PASS: ${r.name}`);
      if (r.details) console.log(`         ${r.details}`);
    } else {
      console.log(`  ✗ FAIL: ${r.name}`);
      console.log(`         ERROR: ${r.error}`);
      allPassed = false;
    }
  }

  console.log('-'.repeat(80));
  console.log(`Total: ${results.length} | Passed: ${results.filter(r => r.passed).length} | Failed: ${results.filter(r => !r.passed).length}`);
  console.log('='.repeat(80));

  if (!allPassed) {
    process.exit(1);
  }
}

runEmpiricalStressSuite().catch((err) => {
  console.error('Fatal suite error:', err);
  process.exit(1);
});
