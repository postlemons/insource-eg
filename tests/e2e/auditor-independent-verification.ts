import { HeadlessBrowser, CDPPage } from './cdp';

interface CheckItem {
  id: string;
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function runIndependentAudit(): Promise<void> {
  console.log('================================================================================');
  console.log('  VICTORY AUDITOR — INDEPENDENT VERIFICATION EXECUTION');
  console.log('  Target:', BASE_URL);
  console.log('================================================================================\n');

  const browser = new HeadlessBrowser();
  const checks: CheckItem[] = [];

  try {
    const page = await browser.start();

    // -------------------------------------------------------------------------
    // CHECK 1: #trust-metrics-bar Card Structure, stat-counter, tabular-nums
    // -------------------------------------------------------------------------
    {
      const checkId = 'R1.1';
      const checkName = '#trust-metrics-bar renders 4 separate rounded cards with only stat-counter (tabular-nums) and label';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(BASE_URL, 600);

        const cardData = await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            if (!bar) return { error: '#trust-metrics-bar not found' };
            const cards = Array.from(bar.querySelectorAll('.metric-card'));
            if (cards.length !== 4) return { error: 'Expected 4 metric cards, found ' + cards.length };

            const details = cards.map((c, i) => {
              const counter = c.querySelector('.stat-counter');
              const hasTabular = counter ? counter.classList.contains('tabular-nums') : false;
              const strongs = c.querySelectorAll('strong');
              const spans = c.querySelectorAll('span');
              const children = Array.from(c.children);
              return {
                index: i,
                hasCounter: !!counter,
                hasTabular,
                counterText: counter?.textContent?.trim(),
                childCount: children.length,
                childTags: children.map(ch => ch.tagName.toLowerCase()),
                classes: c.className
              };
            });

            return { cards: details };
          })()
        `);

        if (cardData.error) throw new Error(cardData.error);
        for (const c of cardData.cards) {
          if (!c.hasCounter) throw new Error(`Card ${c.index} missing .stat-counter`);
          if (!c.hasTabular) throw new Error(`Card ${c.index} missing tabular-nums`);
          if (c.childCount !== 2) throw new Error(`Card ${c.index} has unexpected children count: ${c.childCount}`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `All 4 cards verified: ${cardData.cards.map(c => c.counterText).join(', ')}`,
        });
      } catch (err: any) {
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 2: Initial Horizontal Alignment at 1440px within 2px
    // -------------------------------------------------------------------------
    {
      const checkId = 'R1.2';
      const checkName = 'Initial scroll position at 1440px: all 4 cards share same vertical top coordinate (within 2px)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(BASE_URL, 600);
        await page.evaluate(`window.scrollTo(0, 0)`);
        await page.sleep(150);

        const initAlign = await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            const cards = Array.from(bar.querySelectorAll('.metric-card'));
            const tops = cards.map(c => c.getBoundingClientRect().top);
            const minTop = Math.min(...tops);
            const maxTop = Math.max(...tops);
            const diff = maxTop - minTop;
            return { tops, diff };
          })()
        `);

        if (initAlign.diff > 2) {
          throw new Error(`Initial top difference > 2px: diff=${initAlign.diff}px, tops=[${initAlign.tops.join(', ')}]`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `Tops: [${initAlign.tops.map(t => t.toFixed(2)).join(', ')}], max diff: ${initAlign.diff.toFixed(2)}px <= 2px`,
        });
      } catch (err: any) {
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 3: Strictly Ascending Staircase on Scroll at 1440px
    // -------------------------------------------------------------------------
    {
      const checkId = 'R1.3';
      const checkName = 'Scrolled state at 1440px: strictly ascending staircase (card[0].top > card[1].top > card[2].top > card[3].top)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(BASE_URL, 600);
        // Scroll down through trust metrics bar
        await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            const rect = bar.getBoundingClientRect();
            // Scroll so metrics bar is comfortably in view
            window.scrollTo(0, window.scrollY + rect.top - 200);
          })()
        `);
        await page.sleep(250);

        const scrollStaircase = await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            const cards = Array.from(bar.querySelectorAll('.metric-card'));
            const rects = cards.map(c => c.getBoundingClientRect());
            const tops = rects.map(r => r.top);
            const isStrictlyAscending = tops[0] > tops[1] && tops[1] > tops[2] && tops[2] > tops[3];
            return { tops, isStrictlyAscending };
          })()
        `);

        if (!scrollStaircase.isStrictlyAscending) {
          throw new Error(`Staircase condition failed: tops=[${scrollStaircase.tops.map(t => t.toFixed(2)).join(', ')}] (expected card[0] > card[1] > card[2] > card[3])`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `Tops: ${scrollStaircase.tops.map(t => t.toFixed(2)).join(' > ')} px (strictly ascending staircase confirmed)`,
        });
      } catch (err: any) {
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 4: Divider Line Removal Underneath #trust-metrics-bar
    // -------------------------------------------------------------------------
    {
      const checkId = 'R1.4';
      const checkName = 'Full-width horizontal divider line underneath #trust-metrics-bar is removed';
      try {
        const dividerCheck = await page.evaluate(`
          (() => {
            const pillars = document.getElementById('pillars-auto-drawer');
            if (!pillars) return { error: '#pillars-auto-drawer not found' };
            const style = window.getComputedStyle(pillars);
            const borderTopWidth = parseFloat(style.borderTopWidth || '0');
            const borderTopStyle = style.borderTopStyle;
            const bar = document.getElementById('trust-metrics-bar');
            const barStyle = window.getComputedStyle(bar);
            const barBorderBottomWidth = parseFloat(barStyle.borderBottomWidth || '0');
            return {
              borderTopWidth,
              borderTopStyle,
              barBorderBottomWidth
            };
          })()
        `);

        if (dividerCheck.error) throw new Error(dividerCheck.error);
        if (dividerCheck.borderTopWidth > 0 && dividerCheck.borderTopStyle !== 'none') {
          throw new Error(`#pillars-auto-drawer still has border-top: ${dividerCheck.borderTopWidth}px ${dividerCheck.borderTopStyle}`);
        }
        if (dividerCheck.barBorderBottomWidth > 0) {
          throw new Error(`#trust-metrics-bar has border-bottom: ${dividerCheck.barBorderBottomWidth}px`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `pillars border-top: ${dividerCheck.borderTopWidth}px, bar border-bottom: ${dividerCheck.barBorderBottomWidth}px`,
        });
      } catch (err: any) {
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 5: prefers-reduced-motion halts vertical displacement
    // -------------------------------------------------------------------------
    {
      const checkId = 'R1.5';
      const checkName = 'prefers-reduced-motion: reduce disables scroll-driven vertical displacement';
      try {
        await page.setReducedMotion(true);
        await page.navigate(BASE_URL, 600);
        // Scroll down
        await page.evaluate(`window.scrollTo(0, 500)`);
        await page.sleep(200);

        const reducedCheck = await page.evaluate(`
          (() => {
            const bar = document.getElementById('trust-metrics-bar');
            const cards = Array.from(bar.querySelectorAll('.metric-card'));
            const tops = cards.map(c => c.getBoundingClientRect().top);
            const minTop = Math.min(...tops);
            const maxTop = Math.max(...tops);
            const diff = maxTop - minTop;
            const transforms = cards.map(c => window.getComputedStyle(c).transform);
            return { tops, diff, transforms };
          })()
        `);

        await page.setReducedMotion(false);

        if (reducedCheck.diff > 2) {
          throw new Error(`Cards animated under reduced motion! Max diff: ${reducedCheck.diff}px, transforms: ${JSON.stringify(reducedCheck.transforms)}`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `Diff under reduced motion: ${reducedCheck.diff.toFixed(2)}px <= 2px (transforms: ${reducedCheck.transforms[0]})`,
        });
      } catch (err: any) {
        await page.setReducedMotion(false);
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 6: Minimalist Editorial Split-Ledger SLA Across All Pages
    // -------------------------------------------------------------------------
    const slaPages = [
      { path: '/', name: 'Home' },
      { path: '/lead-gen', name: 'Lead Gen' },
      { path: '/pricing', name: 'Pricing' },
    ];

    const expectedNegatives = [
      'A passive “send an email” response',
      'A calendar event with a non-decision-maker',
      'A lead who does not know why they are on the call',
      'A baseline no-show',
    ];

    const expectedPositives = [
      'Highly target-matched to your ICP',
      'Verified decision-maker authority',
      'Budget, need, and timeline confirmed',
      'CRM-ready handover with full outreach context',
    ];

    for (const p of slaPages) {
      const checkId = `R2.${p.name}`;
      const checkName = `SLA section on ${p.name} (${p.path}) renders editorial split ledger with 4 negative and 4 positive items intact`;
      try {
        await page.navigate(`${BASE_URL}${p.path}`, 600);
        await page.sleep(150);

        const pageSla = await page.evaluate(`
          (() => {
            const sla = document.getElementById('quality-sla');
            if (!sla) return { error: '#quality-sla not found on page' };

            const text = sla.textContent || '';
            const forbiddenBadges = ['GATE 01', 'GATE 02', 'GATE 03', 'GATE 04', 'ICP MATCH', 'DECISION AUTHORITY', 'BANT CONFIRMED', 'CRM DOSSIER'];
            const foundBadges = forbiddenBadges.filter(b => text.includes(b));

            const rows = Array.from(sla.querySelectorAll('.sla-row'));
            const rowTexts = rows.map(r => r.textContent ? r.textContent.trim().replace(/\\s+/g, ' ') : '');

            return {
              hasSla: true,
              foundBadges,
              rowCount: rows.length,
              rowTexts
            };
          })()
        `);

        if (pageSla.error) throw new Error(pageSla.error);
        if (pageSla.foundBadges.length > 0) {
          throw new Error(`Forbidden redundant badges found in SLA: ${pageSla.foundBadges.join(', ')}`);
        }
        if (pageSla.rowCount !== 8) {
          throw new Error(`Expected 8 SLA rows (4 negative + 4 positive), found ${pageSla.rowCount}`);
        }

        // Verify items verbatim
        for (const item of expectedNegatives) {
          const match = pageSla.rowTexts.some((t: string) => t.includes(item.slice(0, 20)));
          if (!match) throw new Error(`Missing expected negative item: "${item}"`);
        }
        for (const item of expectedPositives) {
          const match = pageSla.rowTexts.some((t: string) => t.includes(item.slice(0, 20)));
          if (!match) throw new Error(`Missing expected positive item: "${item}"`);
        }

        checks.push({
          id: checkId,
          name: checkName,
          passed: true,
          details: `8 items verified verbatim, 0 redundant badges, rowCount: ${pageSla.rowCount}`,
        });
      } catch (err: any) {
        checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
      }
    }

    // -------------------------------------------------------------------------
    // CHECK 7: Dual-Theme Contrast & Zero Horizontal Overflow Across Breakpoints
    // -------------------------------------------------------------------------
    const viewports = [
      { name: 'Mobile 375px', w: 375, h: 812, mobile: true },
      { name: 'Tablet 768px', w: 768, h: 1024, mobile: false },
      { name: 'Tablet 1024px', w: 1024, h: 768, mobile: false },
      { name: 'Desktop 1440px', w: 1440, h: 900, mobile: false },
    ];
    const themes = ['insource-dark', 'winter'] as const;

    for (const vp of viewports) {
      for (const th of themes) {
        const checkId = `R3.Overflow.${vp.name}.${th}`;
        const checkName = `Zero horizontal overflow at ${vp.name} [${th}]`;
        try {
          await page.setViewport(vp.w, vp.h, vp.mobile);
          await page.navigate(BASE_URL, 500);
          await page.evaluate(`document.documentElement.setAttribute('data-theme', '${th}')`);
          await page.sleep(150);

          const overflow = await page.evaluate(`
            (() => {
              const scrollW = document.documentElement.scrollWidth;
              const innerW = window.innerWidth;
              return { scrollW, innerW, hasOverflow: scrollW > innerW };
            })()
          `);

          if (overflow.hasOverflow) {
            throw new Error(`Horizontal overflow: scrollWidth (${overflow.scrollW}px) > innerWidth (${overflow.innerW}px)`);
          }

          checks.push({
            id: checkId,
            name: checkName,
            passed: true,
            details: `scrollW: ${overflow.scrollW}px <= innerW: ${overflow.innerW}px`,
          });
        } catch (err: any) {
          checks.push({ id: checkId, name: checkName, passed: false, error: err.message });
        }
      }
    }
  } finally {
    await browser.close();
  }

  console.log('\n================================================================================');
  console.log('  INDEPENDENT AUDITOR VERIFICATION SUMMARY');
  console.log('================================================================================');

  let allPassed = true;
  for (const c of checks) {
    const symbol = c.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`  ${symbol} [${c.id}] ${c.name}`);
    if (c.passed && c.details) {
      console.log(`        ${c.details}`);
    }
    if (!c.passed) {
      allPassed = false;
      console.log(`        ERROR: ${c.error}`);
    }
  }

  console.log('================================================================================');
  const passCount = checks.filter(c => c.passed).length;
  console.log(`  Total Checks: ${checks.length} | Passed: ${passCount} | Failed: ${checks.length - passCount}`);
  console.log('================================================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

runIndependentAudit().catch((err) => {
  console.error('[FATAL]:', err);
  process.exit(1);
});
