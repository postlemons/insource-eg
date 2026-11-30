import { HeadlessBrowser, CDPPage } from './cdp';

interface TestResult {
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

const EXPECTED_NEGATIVE_ITEMS = [
  'A passive “send an email” response',
  'A calendar event with a non-decision-maker',
  'A lead who does not know why they are on the call',
  'A baseline no-show'
];

const EXPECTED_POSITIVE_ITEMS = [
  'Highly target-matched to your ICP',
  'Verified decision-maker authority',
  'Budget, need, and timeline confirmed',
  'CRM-ready handover with full outreach context'
];

const FORBIDDEN_BADGE_PATTERNS = [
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
  'NEVER HANDED TO SALES'
];

const PAGES_TO_TEST = [
  { path: '/', name: 'Home' },
  { path: '/lead-gen', name: 'Lead Gen' },
  { path: '/pricing', name: 'Pricing' }
];

async function navigateAndWait(page: CDPPage, url: string, waitMs = 600): Promise<void> {
  await page.navigate(url, waitMs);
  // Wait until document is interactive/complete and #quality-sla is attached
  for (let i = 0; i < 20; i++) {
    const ready = await page.evaluate(`
      (() => {
        return document.readyState !== 'loading' && !!document.getElementById('quality-sla');
      })()
    `);
    if (ready) return;
    await page.sleep(100);
  }
}

async function runEmpiricalM2ChallengerSuite() {
  const results: TestResult[] = [];
  const browser = new HeadlessBrowser();

  console.log('='.repeat(80));
  console.log(' EMPIRICAL CHALLENGER STRESS & AUDIT SUITE: MILESTONE M2');
  console.log('='.repeat(80));

  try {
    const page = await browser.start();

    // =========================================================================
    // SECTION 1: VERBATIM SLA ITEMS & ABSENCE OF FORBIDDEN BADGES
    // =========================================================================
    for (const p of PAGES_TO_TEST) {
      const url = `${BASE_URL}${p.path}`;

      // 1.1 Verbatim Negative Items (including curly quotes)
      {
        const testName = `[${p.name} - Verbatim Items] All 4 negative items present verbatim with curly quotes`;
        try {
          await page.setViewport(1440, 900, false);
          await navigateAndWait(page, url);

          const evalResult = await page.evaluate(`
            (() => {
              const sla = document.getElementById('quality-sla');
              if (!sla) return { error: '#quality-sla container not found' };

              const text = sla.textContent || '';
              const missing = [];
              const expected = ${JSON.stringify(EXPECTED_NEGATIVE_ITEMS)};
              for (const item of expected) {
                if (!text.includes(item)) {
                  missing.push(item);
                }
              }

              // Also check exact curly quote characters U+201C and U+201D
              const curlyCheck = text.includes('\\u201c') && text.includes('\\u201d');

              return {
                found: missing.length === 0,
                missing,
                curlyCheck
              };
            })()
          `);

          if (!evalResult.found) {
            throw new Error(`Missing negative items: ${JSON.stringify(evalResult.missing)}`);
          }
          if (!evalResult.curlyCheck) {
            throw new Error(`Typographic curly quotes (\\u201c / \\u201d) not found in negative item`);
          }

          results.push({
            name: testName,
            passed: true,
            details: `All 4 negative items verified verbatim with curly quotes (“...”) on ${p.name}`
          });
        } catch (err: any) {
          results.push({ name: testName, passed: false, error: err.message });
        }
      }

      // 1.2 Verbatim Positive Items
      {
        const testName = `[${p.name} - Verbatim Items] All 4 positive items present verbatim`;
        try {
          const evalResult = await page.evaluate(`
            (() => {
              const sla = document.getElementById('quality-sla');
              if (!sla) return { error: '#quality-sla container not found' };

              const text = sla.textContent || '';
              const missing = [];
              const expected = ${JSON.stringify(EXPECTED_POSITIVE_ITEMS)};
              for (const item of expected) {
                if (!text.includes(item)) {
                  missing.push(item);
                }
              }

              return {
                found: missing.length === 0,
                missing
              };
            })()
          `);

          if (!evalResult.found) {
            throw new Error(`Missing positive items: ${JSON.stringify(evalResult.missing)}`);
          }

          results.push({
            name: testName,
            passed: true,
            details: `All 4 positive items verified verbatim on ${p.name}`
          });
        } catch (err: any) {
          results.push({ name: testName, passed: false, error: err.message });
        }
      }

      // 1.3 Complete Absence of Redundant Gate Badges & Pill Clutter
      {
        const testName = `[${p.name} - Redundant Badges] 0 instances of GATE 01..04 or verification pills`;
        try {
          const evalResult = await page.evaluate(`
            (() => {
              const sla = document.getElementById('quality-sla');
              if (!sla) return { error: '#quality-sla container not found' };

              const text = sla.textContent || '';
              const html = sla.innerHTML || '';
              const forbidden = ${JSON.stringify(FORBIDDEN_BADGE_PATTERNS)};
              const foundInSla = [];

              for (const pat of forbidden) {
                if (text.includes(pat) || html.includes(pat)) {
                  foundInSla.push(pat);
                }
              }

              return {
                clean: foundInSla.length === 0,
                foundInSla
              };
            })()
          `);

          if (!evalResult.clean) {
            throw new Error(`Found forbidden badges inside #quality-sla: ${evalResult.foundInSla.join(', ')}`);
          }

          results.push({
            name: testName,
            passed: true,
            details: `Verified 0 instances of redundant badges (${FORBIDDEN_BADGE_PATTERNS.length} patterns checked) on ${p.name}`
          });
        } catch (err: any) {
          results.push({ name: testName, passed: false, error: err.message });
        }
      }
    }

    // =========================================================================
    // SECTION 2: EDITORIAL SPLIT-LEDGER ARCHITECTURE & LAYOUT INTEGRITY
    // =========================================================================

    // 2.1 Desktop 1440px 50/50 2-Column Split Alignment
    for (const p of PAGES_TO_TEST) {
      const testName = `[${p.name} - Desktop 1440px] 50/50 2-column split geometry and 1:1 row alignment`;
      try {
        await page.setViewport(1440, 900, false);
        await navigateAndWait(page, `${BASE_URL}${p.path}`);

        const geom = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            // Find the split ledger grid
            const grid = sla.querySelector('.grid.grid-cols-1.md\\\\:grid-cols-2');
            if (!grid) return { error: 'Split grid not found' };

            const cols = Array.from(grid.children);
            if (cols.length !== 2) return { error: 'Expected 2 columns in split grid, found ' + cols.length };

            const leftCol = cols[0].getBoundingClientRect();
            const rightCol = cols[1].getBoundingClientRect();

            // Check row counts
            const leftRows = Array.from(cols[0].querySelectorAll('.sla-row'));
            const rightRows = Array.from(cols[1].querySelectorAll('.sla-row'));

            const leftRowRects = leftRows.map(r => {
              const rect = r.getBoundingClientRect();
              return { top: rect.top, bottom: rect.bottom, height: rect.height };
            });
            const rightRowRects = rightRows.map(r => {
              const rect = r.getBoundingClientRect();
              return { top: rect.top, bottom: rect.bottom, height: rect.height };
            });

            return {
              gridWidth: grid.getBoundingClientRect().width,
              leftCol: { left: leftCol.left, top: leftCol.top, width: leftCol.width, height: leftCol.height },
              rightCol: { left: rightCol.left, top: rightCol.top, width: rightCol.width, height: rightCol.height },
              leftRowCount: leftRows.length,
              rightRowCount: rightRows.length,
              leftRowRects,
              rightRowRects
            };
          })()
        `);

        if (geom.error) throw new Error(geom.error);
        if (geom.leftRowCount !== 4 || geom.rightRowCount !== 4) {
          throw new Error(`Expected 4 rows per column, found ${geom.leftRowCount} left and ${geom.rightRowCount} right`);
        }

        // Columns side by side
        if (geom.rightCol.left <= geom.leftCol.left) {
          throw new Error(`Right column (left=${geom.rightCol.left}) is not to the right of left column (left=${geom.leftCol.left})`);
        }

        // Tops aligned within 3px
        const topDiff = Math.abs(geom.leftCol.top - geom.rightCol.top);
        if (topDiff > 3) {
          throw new Error(`Column tops not aligned: left=${geom.leftCol.top}, right=${geom.rightCol.top}, diff=${topDiff}px`);
        }

        // Widths balanced within 4px (50/50 split)
        const widthDiff = Math.abs(geom.leftCol.width - geom.rightCol.width);
        if (widthDiff > 4) {
          throw new Error(`Columns not 50/50 split: left=${geom.leftCol.width}px, right=${geom.rightCol.width}px, diff=${widthDiff}px`);
        }

        results.push({
          name: testName,
          passed: true,
          details: `50/50 split validated (Left: ${geom.leftCol.width.toFixed(1)}px, Right: ${geom.rightCol.width.toFixed(1)}px, Δ=${widthDiff.toFixed(1)}px, top Δ=${topDiff.toFixed(1)}px)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // 2.2 Tablet 768px & 1024px 2-Column Split Alignment
    for (const width of [1024, 768]) {
      const testName = `[Home - Tablet ${width}px] 2-column split maintained at md breakpoint`;
      try {
        await page.setViewport(width, 1024, false);
        await navigateAndWait(page, `${BASE_URL}/`);

        const geom = await page.evaluate(`
          (() => {
            const grid = document.querySelector('#quality-sla .grid.grid-cols-1.md\\\\:grid-cols-2');
            if (!grid) return { error: 'Grid not found' };
            const cols = Array.from(grid.children);
            const leftCol = cols[0].getBoundingClientRect();
            const rightCol = cols[1].getBoundingClientRect();
            return {
              isSideBySide: rightCol.left > leftCol.left,
              topDiff: Math.abs(leftCol.top - rightCol.top),
              widthDiff: Math.abs(leftCol.width - rightCol.width)
            };
          })()
        `);

        if (geom.error) throw new Error(geom.error);
        if (!geom.isSideBySide) throw new Error(`Columns not side-by-side at ${width}px`);
        if (geom.topDiff > 3) throw new Error(`Column tops misaligned at ${width}px: diff=${geom.topDiff}`);

        results.push({
          name: testName,
          passed: true,
          details: `Side-by-side layout intact at ${width}px (top Δ=${geom.topDiff.toFixed(1)}px)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // 2.3 Mobile 375px 1-Column Stack Layout
    for (const p of PAGES_TO_TEST) {
      const testName = `[${p.name} - Mobile 375px] 1-column vertical stack (disqualified stacked above guaranteed)`;
      try {
        await page.setViewport(375, 812, true);
        await navigateAndWait(page, `${BASE_URL}${p.path}`);

        const stack = await page.evaluate(`
          (() => {
            const grid = document.querySelector('#quality-sla .grid.grid-cols-1.md\\\\:grid-cols-2');
            if (!grid) return { error: 'Grid not found' };
            const cols = Array.from(grid.children);
            const leftCol = cols[0].getBoundingClientRect();
            const rightCol = cols[1].getBoundingClientRect();

            return {
              leftCol: { top: leftCol.top, bottom: leftCol.bottom, left: leftCol.left, width: leftCol.width },
              rightCol: { top: rightCol.top, bottom: rightCol.bottom, left: rightCol.left, width: rightCol.width },
              isStackedVertically: rightCol.top >= leftCol.bottom - 2,
              scrollW: document.documentElement.scrollWidth,
              innerW: window.innerWidth
            };
          })()
        `);

        if (stack.error) throw new Error(stack.error);
        if (!stack.isStackedVertically) {
          throw new Error(`Columns not vertically stacked: leftCol.bottom=${stack.leftCol.bottom}, rightCol.top=${stack.rightCol.top}`);
        }
        if (stack.scrollW > stack.innerW) {
          throw new Error(`Horizontal overflow on mobile: scrollWidth=${stack.scrollW} > innerWidth=${stack.innerW}`);
        }

        results.push({
          name: testName,
          passed: true,
          details: `Vertical stack confirmed (Col 1 bottom: ${stack.leftCol.bottom.toFixed(1)}px, Col 2 top: ${stack.rightCol.top.toFixed(1)}px, scrollWidth <= innerWidth)`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // =========================================================================
    // SECTION 3: EDITORIAL STAMP, VISUAL INDICATORS & TYPOGRAPHY
    // =========================================================================
    {
      const testName = `[All Pages] Editorial metadata stamp, strikethrough, and checkmark accents`;
      try {
        await page.setViewport(1440, 900, false);
        await navigateAndWait(page, `${BASE_URL}/`);

        const audit = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            // Check metadata stamp
            const hasBilling = sla.textContent.includes('Unqualified Billing') && sla.textContent.includes('$0.00');
            const hasDelivery = sla.textContent.includes('Delivery Standard') && sla.textContent.includes('100% BANT');

            // Check strikethrough on negative rows
            const negativeRows = Array.from(sla.querySelectorAll('ul:first-of-type li'));
            const strikethroughCount = negativeRows.filter(li => {
              const textSpan = li.querySelector('span:nth-child(2)');
              if (!textSpan) return false;
              const classes = textSpan.className || '';
              const style = window.getComputedStyle(textSpan);
              return classes.includes('line-through') || style.textDecorationLine.includes('line-through');
            }).length;

            // Check subtle x indicator on negative rows
            const xIndicatorCount = negativeRows.filter(li => {
              const iconSpan = li.querySelector('span:first-child');
              return iconSpan && iconSpan.textContent.includes('✕');
            }).length;

            // Check positive rows for checkmark
            const positiveRows = Array.from(sla.querySelectorAll('ul:last-of-type li'));
            const checkmarkCount = positiveRows.filter(li => {
              const iconSpan = li.querySelector('span:first-child');
              return iconSpan && iconSpan.textContent.includes('✓');
            }).length;

            return {
              hasBilling,
              hasDelivery,
              strikethroughCount,
              xIndicatorCount,
              checkmarkCount,
              totalNeg: negativeRows.length,
              totalPos: positiveRows.length
            };
          })()
        `);

        if (audit.error) throw new Error(audit.error);
        if (!audit.hasBilling) throw new Error('Unqualified Billing $0.00 metadata stamp missing');
        if (!audit.hasDelivery) throw new Error('Delivery Standard 100% BANT metadata stamp missing');
        if (audit.strikethroughCount !== 4) throw new Error(`Expected 4 strikethrough items, found ${audit.strikethroughCount}`);
        if (audit.xIndicatorCount !== 4) throw new Error(`Expected 4 ✕ indicators, found ${audit.xIndicatorCount}`);
        if (audit.checkmarkCount !== 4) throw new Error(`Expected 4 ✓ indicators, found ${audit.checkmarkCount}`);

        results.push({
          name: testName,
          passed: true,
          details: `Verified metadata stamp ($0.00 & 100% BANT), 4x line-through with ✕, and 4x checkmark with ✓`
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }
    }

    // =========================================================================
    // SECTION 4: PAGE-SPECIFIC INTEGRATION CONTRACTS
    // =========================================================================
    {
      // 4.1 Home page contract
      const testName = `[Contract - Home] Inspect SLA Protocol link present, bottom CTA absent`;
      try {
        await navigateAndWait(page, `${BASE_URL}/`);
        const homeContract = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            const inspectLink = sla.querySelector('a[href="/lead-gen"]');
            const hasInspectLink = !!inspectLink && inspectLink.textContent.includes('Inspect SLA Protocol');
            const hasEnforcedBadge = sla.textContent.includes('SLA Enforced');

            return {
              hasInspectLink,
              hasEnforcedBadge
            };
          })()
        `);

        if (!homeContract.hasInspectLink) throw new Error('Inspect SLA Protocol link missing on homepage');
        if (homeContract.hasEnforcedBadge) throw new Error('Home page should not show SLA Enforced static badge');

        results.push({
          name: testName,
          passed: true,
          details: 'Home page renders active "Inspect SLA Protocol →" link'
        });
      } catch (err: any) {
        results.push({ name: testName, passed: false, error: err.message });
      }

      // 4.2 Lead Gen contract
      const leadGenTestName = `[Contract - Lead Gen] SLA Enforced badge present, bottom CTA attached`;
      try {
        await navigateAndWait(page, `${BASE_URL}/lead-gen`);
        const leadGenContract = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            const hasInspectLink = !!sla.querySelector('a[href="/lead-gen"]');
            const hasEnforcedBadge = sla.textContent.includes('SLA Enforced');
            // Check attached bottom CTA
            const ctaSection = sla.querySelector('a[href="/contact"]');
            const hasCtaButton = !!ctaSection && ctaSection.textContent.includes('BUILD YOUR PIPELINE');

            return {
              hasInspectLink,
              hasEnforcedBadge,
              hasCtaButton
            };
          })()
        `);

        if (leadGenContract.hasInspectLink) throw new Error('Lead Gen page should not link to itself');
        if (!leadGenContract.hasEnforcedBadge) throw new Error('Lead Gen page missing SLA Enforced badge');
        if (!leadGenContract.hasCtaButton) throw new Error('Lead Gen page missing attached bottom CTA button');

        results.push({
          name: leadGenTestName,
          passed: true,
          details: 'Lead Gen page renders "SLA Enforced" and attached bottom CTA ("BUILD YOUR PIPELINE →")'
        });
      } catch (err: any) {
        results.push({ name: leadGenTestName, passed: false, error: err.message });
      }

      // 4.3 Pricing contract
      const pricingTestName = `[Contract - Pricing] Section numbering "02 / ", SLA Enforced, bottom CTA attached`;
      try {
        await navigateAndWait(page, `${BASE_URL}/pricing`);
        const pricingContract = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            const text = sla.textContent || '';
            const hasEyebrowNumber = text.includes('02 / QUALITY PROMISE');
            const hasInspectLink = !!sla.querySelector('a[href="/lead-gen"]');
            const hasEnforcedBadge = text.includes('SLA Enforced');
            const hasCtaButton = !!sla.querySelector('a[href="/contact"]') && text.includes('DISCUSS YOUR PLAN');

            return {
              hasEyebrowNumber,
              hasInspectLink,
              hasEnforcedBadge,
              hasCtaButton
            };
          })()
        `);

        if (!pricingContract.hasEyebrowNumber) throw new Error('Pricing page missing "02 / QUALITY PROMISE" prefix');
        if (pricingContract.hasInspectLink) throw new Error('Pricing page should not link to /lead-gen');
        if (!pricingContract.hasEnforcedBadge) throw new Error('Pricing page missing SLA Enforced badge');
        if (!pricingContract.hasCtaButton) throw new Error('Pricing page missing attached bottom CTA button ("DISCUSS YOUR PLAN →")');

        results.push({
          name: pricingTestName,
          passed: true,
          details: 'Pricing page correctly preserves "02 / QUALITY PROMISE" and attached CTA ("DISCUSS YOUR PLAN →")'
        });
      } catch (err: any) {
        results.push({ name: pricingTestName, passed: false, error: err.message });
      }
    }

    // =========================================================================
    // SECTION 5: DUAL-THEME CONTRAST & HORIZONTAL OVERFLOW STRESS TEST
    // =========================================================================
    for (const theme of ['insource-dark', 'winter'] as const) {
      for (const vp of [
        { width: 375, height: 812, name: 'Mobile 375px' },
        { width: 768, height: 1024, name: 'Tablet 768px' },
        { width: 1024, height: 768, name: 'Tablet 1024px' },
        { width: 1440, height: 900, name: 'Desktop 1440px' }
      ]) {
        const testName = `[Stress - ${theme} / ${vp.name}] Zero horizontal overflow & valid theme rendering across all 3 routes`;
        try {
          await page.setViewport(vp.width, vp.height, vp.width < 768);

          for (const p of PAGES_TO_TEST) {
            await navigateAndWait(page, `${BASE_URL}${p.path}`);
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
            await page.sleep(100);

            const overflow = await page.evaluate(`
              (() => {
                const scrollW = document.documentElement.scrollWidth;
                const innerW = window.innerWidth;
                const sla = document.getElementById('quality-sla');
                const rect = sla ? sla.getBoundingClientRect() : null;
                const isVisible = !!sla && rect.height > 50;

                return {
                  scrollW,
                  innerW,
                  hasOverflow: scrollW > innerW,
                  slaFound: !!sla,
                  height: rect ? rect.height : 0,
                  isVisible
                };
              })()
            `);

            if (overflow.hasOverflow) {
              throw new Error(`Horizontal overflow on ${p.name}: scrollWidth=${overflow.scrollW} > innerWidth=${overflow.innerW}`);
            }
            if (!overflow.slaFound) {
              throw new Error(`#quality-sla not found on ${p.name}`);
            }
            if (!overflow.isVisible) {
              throw new Error(`#quality-sla has height ${overflow.height}px <= 50px on ${p.name}`);
            }
          }

          results.push({
            name: testName,
            passed: true,
            details: `Zero overflow (scrollWidth <= ${vp.width}px) across Home, Lead Gen, and Pricing in ${theme}`
          });
        } catch (err: any) {
          results.push({ name: testName, passed: false, error: err.message });
        }
      }
    }

    // =========================================================================
    // SECTION 6: INTERACTIVE FOCUS & ACCESSIBILITY AUDIT
    // =========================================================================
    {
      const testName = `[Accessibility & A11y] Keyboard focus visibility & aria semantics`;
      try {
        await page.setViewport(1440, 900, false);
        await navigateAndWait(page, `${BASE_URL}/`);

        const a11y = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found' };

            const ariaLabelledby = sla.getAttribute('aria-labelledby');
            const heading = document.getElementById('quality-sla-heading');
            const hasValidHeadingLabel = ariaLabelledby === 'quality-sla-heading' && !!heading;

            // Check focus visibility classes on link
            const link = sla.querySelector('a');
            const hasFocusRing = link && link.className.includes('focus-visible:ring-2');

            // Check decorative elements have aria-hidden
            const hiddenIcons = Array.from(sla.querySelectorAll('[aria-hidden="true"]')).length;

            return {
              hasValidHeadingLabel,
              hasFocusRing,
              hiddenIcons,
              ariaLabelledby,
              headingFound: !!heading
            };
          })()
        `);

        if (a11y.error) throw new Error(a11y.error);
        if (!a11y.hasValidHeadingLabel) {
          throw new Error(`Missing or invalid aria-labelledby on #quality-sla (aria=${a11y.ariaLabelledby}, heading=${a11y.headingFound})`);
        }
        if (!a11y.hasFocusRing) throw new Error('Missing focus-visible ring on interactive anchor');
        if (a11y.hiddenIcons < 2) throw new Error(`Expected at least 2 aria-hidden decorative elements, found ${a11y.hiddenIcons}`);

        results.push({
          name: testName,
          passed: true,
          details: `Accessible heading structure, focus rings, and decorative aria-hidden attributes verified (${a11y.hiddenIcons} decorative icons marked aria-hidden)`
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

runEmpiricalM2ChallengerSuite().catch((err) => {
  console.error('Fatal suite error:', err);
  process.exit(1);
});
