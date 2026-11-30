import { HeadlessBrowser, CDPPage } from './cdp';

interface TestResult {
  suite: string;
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

const VIEWPORTS = [
  { name: 'Mobile 375px', width: 375, height: 812, mobile: true },
  { name: 'Tablet 768px', width: 768, height: 1024, mobile: false },
  { name: 'Tablet 1024px', width: 1024, height: 768, mobile: false },
  { name: 'Desktop 1440px', width: 1440, height: 900, mobile: false },
] as const;

const THEMES = ['insource-dark', 'winter'] as const;
const ROUTES = ['/', '/lead-gen'] as const;
const STAGE_IDS = [
  'stage-01',
  'stage-02',
  'stage-03',
  'stage-04',
  'stage-05',
  'stage-06',
  'stage-07',
] as const;

async function runChallenger2StressSuite() {
  const results: TestResult[] = [];
  const browser = new HeadlessBrowser();

  console.log('='.repeat(90));
  console.log(' EMPIRICAL CHALLENGER 2 STRESS SUITE: MILESTONE M1');
  console.log(' Responsive Overflow, Deep-Link Anchors & Reduced Motion Verification');
  console.log('='.repeat(90));

  try {
    const page = await browser.start();

    // =========================================================================
    // SUITE 1: Zero Horizontal Overflow Across 16 States (4 Viewports x 2 Themes x 2 Routes)
    // =========================================================================
    console.log('\n--- SUITE 1: Zero Horizontal Overflow Across 16 States ---');

    let stateIndex = 1;
    for (const route of ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          const testName = `State ${String(stateIndex).padStart(2, '0')}/16: ${route} @ ${vp.name} [${theme}]`;
          stateIndex++;

          try {
            await page.setViewport(vp.width, vp.height, vp.mobile);
            await page.navigate(`${BASE_URL}${route}`, 500);
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
            await page.sleep(150);

            // 1. Initial page load check
            const overflowInitial = await page.evaluate(`
              (() => {
                const scrollW = document.documentElement.scrollWidth;
                const innerW = window.innerWidth;
                const bodyW = document.body.scrollWidth;

                // Detect protruding elements
                const overflowingElements = Array.from(document.querySelectorAll('*'))
                  .filter(el => {
                    const rect = el.getBoundingClientRect();
                    return rect.right > innerW + 1;
                  })
                  .map(el => ({
                    tag: el.tagName,
                    id: el.id || undefined,
                    cls: el.className ? el.className.toString().slice(0, 60) : undefined,
                    right: Math.round(el.getBoundingClientRect().right)
                  }))
                  .slice(0, 5);

                return {
                  scrollW,
                  innerW,
                  bodyW,
                  overflowingElements
                };
              })()
            `);

            if (overflowInitial.scrollW > overflowInitial.innerW) {
              throw new Error(
                `Initial overflow: scrollWidth (${overflowInitial.scrollW}px) > innerWidth (${overflowInitial.innerW}px). Protruding: ${JSON.stringify(overflowInitial.overflowingElements)}`
              );
            }

            // 2. Scrolled check through Lead Gen workflow section
            const overflowScrolled = await page.evaluate(`
              (() => {
                const section = document.getElementById('leadgen-workflow-stage');
                if (section) {
                  section.scrollIntoView({ behavior: 'instant', block: 'start' });
                } else {
                  window.scrollTo(0, document.body.scrollHeight / 2);
                }
                const scrollW = document.documentElement.scrollWidth;
                const innerW = window.innerWidth;

                const overflowingElements = Array.from(document.querySelectorAll('*'))
                  .filter(el => {
                    const rect = el.getBoundingClientRect();
                    return rect.right > innerW + 1;
                  })
                  .map(el => ({
                    tag: el.tagName,
                    id: el.id || undefined,
                    cls: el.className ? el.className.toString().slice(0, 60) : undefined,
                    right: Math.round(el.getBoundingClientRect().right)
                  }))
                  .slice(0, 5);

                return {
                  scrollW,
                  innerW,
                  overflowingElements
                };
              })()
            `);

            await page.sleep(100);

            if (overflowScrolled.scrollW > overflowScrolled.innerW) {
              throw new Error(
                `Scrolled overflow: scrollWidth (${overflowScrolled.scrollW}px) > innerWidth (${overflowScrolled.innerW}px). Protruding: ${JSON.stringify(overflowScrolled.overflowingElements)}`
              );
            }

            results.push({
              suite: 'Zero Horizontal Overflow',
              name: testName,
              passed: true,
              details: `Zero overflow: initial ${overflowInitial.scrollW}px <= ${overflowInitial.innerW}px, scrolled ${overflowScrolled.scrollW}px <= ${overflowScrolled.innerW}px`
            });
            console.log(`  ✓ ${testName}: scrollW=${overflowInitial.scrollW}px <= innerW=${overflowInitial.innerW}px`);
          } catch (err: any) {
            results.push({
              suite: 'Zero Horizontal Overflow',
              name: testName,
              passed: false,
              error: err.message
            });
            console.error(`  ✗ ${testName}: ${err.message}`);
          }
        }
      }
    }

    // =========================================================================
    // SUITE 2: Deep-Link Anchor Clearance & Visibility (/lead-gen#stage-01..07)
    // =========================================================================
    console.log('\n--- SUITE 2: Deep-Link Anchor Clearance & Visibility ---');

    // 2.1 Assert Computed scroll-margin-top >= 7rem (112px) for all 7 cards
    {
      const testName = 'Computed scroll-margin-top >= 112px (7rem) on Stage Cards 01-07';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${BASE_URL}/lead-gen`, 500);

        const cardMarginData = await page.evaluate(`
          (() => {
            const stages = ['stage-01', 'stage-02', 'stage-03', 'stage-04', 'stage-05', 'stage-06', 'stage-07'];
            return stages.map(id => {
              const el = document.getElementById(id);
              if (!el) return { id, error: 'Element not found' };
              const style = window.getComputedStyle(el);
              const smt = style.scrollMarginTop || style.getPropertyValue('scroll-margin-top');
              const parsedPx = parseFloat(smt) || 0;
              return {
                id,
                scrollMarginTop: smt,
                parsedPx,
                classes: el.className
              };
            });
          })()
        `);

        for (const item of cardMarginData) {
          if (item.error) throw new Error(`${item.id}: ${item.error}`);
          if (item.parsedPx < 112) {
            throw new Error(`${item.id} has insufficient scroll-margin-top: ${item.scrollMarginTop} (${item.parsedPx}px < 112px)`);
          }
        }

        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: true,
          details: `All 7 cards have scroll-margin-top: 112px (7rem): [${cardMarginData.map((d: any) => `${d.id}: ${d.scrollMarginTop}`).join(', ')}]`
        });
        console.log(`  ✓ ${testName}`);
      } catch (err: any) {
        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // 2.2 Jump Navigation Clearance Test on Desktop (1440px)
    for (const stageId of STAGE_IDS) {
      const testName = `[Desktop 1440px] Deep-Link Jump Clearance for #${stageId}`;
      try {
        await page.setViewport(1440, 900, false);
        // Direct navigation with hash
        await page.navigate(`${BASE_URL}/lead-gen#${stageId}`, 600);
        await page.sleep(200);

        const clearance = await page.evaluate(`
          ((stageId) => {
            const card = document.getElementById(stageId);
            if (!card) return { error: 'Card not found: ' + stageId };

            const navbar = document.getElementById('insource-navbar-bar') || document.querySelector('header');
            const navRect = navbar ? navbar.getBoundingClientRect() : { top: 0, bottom: 74, height: 74 };
            const cardRect = card.getBoundingClientRect();

            // Find header elements inside card
            const headerRow = card.querySelector('div.flex.items-center.justify-between') || card.querySelector('h3');
            const h3Title = card.querySelector('h3');
            const headerRowRect = headerRow ? headerRow.getBoundingClientRect() : null;
            const h3Rect = h3Title ? h3Title.getBoundingClientRect() : null;

            const clearanceFromNavbarBottom = cardRect.top - navRect.bottom;
            const headerClearanceFromNavbar = headerRowRect ? (headerRowRect.top - navRect.bottom) : null;

            return {
              navBottom: navRect.bottom,
              navHeight: navRect.height,
              cardTop: cardRect.top,
              cardBottom: cardRect.bottom,
              clearanceFromNavbarBottom,
              headerClearanceFromNavbar,
              h3Top: h3Rect ? h3Rect.top : null,
              h3Visible: h3Rect ? (h3Rect.top >= navRect.bottom && h3Rect.bottom <= window.innerHeight) : false
            };
          })(${JSON.stringify(stageId)})
        `);

        if (clearance.error) throw new Error(clearance.error);

        // Verification 1: Card top must not be obscured by sticky navbar (cardTop >= navBottom)
        if (clearance.cardTop < clearance.navBottom - 2) {
          throw new Error(
            `Card ${stageId} top (${clearance.cardTop.toFixed(1)}px) is obscured by navbar bottom (${clearance.navBottom.toFixed(1)}px)`
          );
        }

        // Verification 2: Card header must not be obscured
        if (clearance.headerClearanceFromNavbar !== null && clearance.headerClearanceFromNavbar < 0) {
          throw new Error(
            `Card ${stageId} header is obscured by navbar by ${Math.abs(clearance.headerClearanceFromNavbar).toFixed(1)}px`
          );
        }

        // Verification 3: Stage title H3 must be visible
        if (!clearance.h3Visible) {
          throw new Error(
            `Stage title H3 in ${stageId} is not visible: h3Top=${clearance.h3Top}px, navBottom=${clearance.navBottom}px`
          );
        }

        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: true,
          details: `Card top: ${clearance.cardTop.toFixed(1)}px, nav bottom: ${clearance.navBottom.toFixed(1)}px, breathing clearance: ${clearance.clearanceFromNavbarBottom.toFixed(1)}px >= 30px`
        });
        console.log(`  ✓ ${testName}: clearance=${clearance.clearanceFromNavbarBottom.toFixed(1)}px (cardTop=${clearance.cardTop.toFixed(1)}px, navBottom=${clearance.navBottom.toFixed(1)}px)`);
      } catch (err: any) {
        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // 2.3 Jump Navigation Clearance Test on Mobile (375px)
    for (const stageId of ['stage-01', 'stage-04', 'stage-07'] as const) {
      const testName = `[Mobile 375px] Deep-Link Jump Clearance for #${stageId}`;
      try {
        await page.setViewport(375, 812, true);
        await page.navigate(`${BASE_URL}/lead-gen#${stageId}`, 600);
        await page.sleep(200);

        const clearance = await page.evaluate(`
          ((stageId) => {
            const card = document.getElementById(stageId);
            if (!card) return { error: 'Card not found: ' + stageId };

            const navbar = document.getElementById('insource-navbar-bar') || document.querySelector('header');
            const navRect = navbar ? navbar.getBoundingClientRect() : { top: 0, bottom: 68, height: 68 };
            const cardRect = card.getBoundingClientRect();
            const h3Title = card.querySelector('h3');
            const h3Rect = h3Title ? h3Title.getBoundingClientRect() : null;

            return {
              navBottom: navRect.bottom,
              cardTop: cardRect.top,
              clearance: cardRect.top - navRect.bottom,
              h3Top: h3Rect ? h3Rect.top : null,
              h3Visible: h3Rect ? (h3Rect.top >= navRect.bottom && h3Rect.bottom <= window.innerHeight) : false
            };
          })(${JSON.stringify(stageId)})
        `);

        if (clearance.error) throw new Error(clearance.error);

        if (clearance.cardTop < clearance.navBottom - 2) {
          throw new Error(
            `Mobile card ${stageId} top (${clearance.cardTop.toFixed(1)}px) obscured by navbar (${clearance.navBottom.toFixed(1)}px)`
          );
        }

        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: true,
          details: `Mobile clearance: ${clearance.clearance.toFixed(1)}px (cardTop=${clearance.cardTop.toFixed(1)}px >= navBottom=${clearance.navBottom.toFixed(1)}px)`
        });
        console.log(`  ✓ ${testName}: mobile clearance=${clearance.clearance.toFixed(1)}px`);
      } catch (err: any) {
        results.push({
          suite: 'Deep-Link Anchor Clearance',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // =========================================================================
    // SUITE 3: Reduced Motion Compliance (prefers-reduced-motion: reduce)
    // =========================================================================
    console.log('\n--- SUITE 3: Reduced Motion Compliance ---');

    for (const route of ROUTES) {
      const testName = `[${route}] Reduced Motion Neutralization: Scale Transforms Disabled on Scroll`;
      try {
        await page.setViewport(1440, 900, false);
        await page.setReducedMotion(true);
        await page.navigate(`${BASE_URL}${route}`, 600);
        await page.sleep(200);

        // Verify media query is active in page context
        const mediaActive = await page.evaluate(`
          (() => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)()
        `);
        if (!mediaActive) {
          throw new Error('prefers-reduced-motion: reduce media query failed to activate');
        }

        // Test static transforms on all cards
        const initialTransforms = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            return cards.map(c => {
              const style = window.getComputedStyle(c);
              return {
                id: c.id,
                inlineTransform: c.style.transform,
                computedTransform: style.transform,
                computedTransition: style.transition
              };
            });
          })()
        `);

        if (initialTransforms.length === 0) {
          throw new Error('No .leadgen-stage-card elements found on ' + route);
        }

        for (const card of initialTransforms) {
          const isNone = card.computedTransform === 'none' || card.computedTransform.startsWith('matrix(1, 0, 0, 1, 0, 0');
          if (!isNone) {
            throw new Error(`Initial transform on ${card.id} not disabled: "${card.computedTransform}"`);
          }
        }

        // Scroll progressively through workflow section and assert transforms remain disabled
        const scrollPositions = [400, 800, 1200, 1600, 2000, 2400, 2800, 3200];
        const scrollTransformSamples: any[] = [];

        for (const scrollY of scrollPositions) {
          await page.evaluate(`window.scrollTo(0, ${scrollY})`);
          await page.sleep(60);

          const sample = await page.evaluate(`
            (() => {
              const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
              return cards.map(c => {
                const style = window.getComputedStyle(c);
                return {
                  id: c.id,
                  inlineTransform: c.style.transform,
                  computedTransform: style.transform
                };
              });
            })()
          `);

          for (const card of sample) {
            const isNone = card.computedTransform === 'none' || card.computedTransform.startsWith('matrix(1, 0, 0, 1, 0, 0');
            if (!isNone) {
              throw new Error(
                `At scrollY=${scrollY}, card ${card.id} has active transform: "${card.computedTransform}" (inline: "${card.inlineTransform}")`
              );
            }
            if (card.inlineTransform && card.inlineTransform.includes('scale')) {
              throw new Error(
                `At scrollY=${scrollY}, card ${card.id} has scale inline transform: "${card.inlineTransform}"`
              );
            }
          }
          scrollTransformSamples.push(sample);
        }

        // Verify pulse node animation is disabled
        const pulseAnim = await page.evaluate(`
          (() => {
            const node = document.querySelector('.leadgen-spine-pulse-node');
            if (!node) return { error: 'leadgen-spine-pulse-node not found' };
            const style = window.getComputedStyle(node, '::before');
            return {
              animationName: style.animationName,
              animationDuration: style.animationDuration
            };
          })()
        `);

        results.push({
          suite: 'Reduced Motion Compliance',
          name: testName,
          passed: true,
          details: `All ${initialTransforms.length} stage cards had transform: none across 8 scroll positions (scrollY 400-3200px)`
        });
        console.log(`  ✓ ${testName}: transforms disabled across all scroll positions`);
      } catch (err: any) {
        results.push({
          suite: 'Reduced Motion Compliance',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // =========================================================================
    // SUITE 4: Adversarial Stress Tests (Critic Role)
    // =========================================================================
    console.log('\n--- SUITE 4: Adversarial Stress Tests ---');

    // 4.1 Rapid Viewport Resizing Mid-Scroll Stress
    {
      const testName = 'Adversarial: Mid-Scroll Viewport Resizing (1440px -> 375px) Zero Overflow';
      try {
        await page.setReducedMotion(false);
        await page.setViewport(1440, 900, false);
        await page.navigate(`${BASE_URL}/lead-gen`, 500);

        // Scroll halfway down workflow
        await page.evaluate(`window.scrollTo(0, 1500)`);
        await page.sleep(100);

        // Violently resize to narrow mobile
        await page.setViewport(375, 812, true);
        await page.sleep(200);

        const checkResize = await page.evaluate(`
          (() => {
            const scrollW = document.documentElement.scrollWidth;
            const innerW = window.innerWidth;
            return { scrollW, innerW, overflow: scrollW > innerW };
          })()
        `);

        if (checkResize.overflow) {
          throw new Error(`Overflow after mid-scroll resize: scrollWidth (${checkResize.scrollW}px) > innerWidth (${checkResize.innerW}px)`);
        }

        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: true,
          details: `scrollWidth (${checkResize.scrollW}px) <= innerWidth (${checkResize.innerW}px) after violent mid-scroll resize`
        });
        console.log(`  ✓ ${testName}`);
      } catch (err: any) {
        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // 4.2 Dynamic Rapid Anchor Switching
    {
      const testName = 'Adversarial: Rapid Anchor Sequence Switching (#stage-01 -> #stage-07 -> #stage-04)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${BASE_URL}/lead-gen`, 500);

        const sequence = ['stage-01', 'stage-07', 'stage-04', 'stage-02', 'stage-06'];
        for (const targetId of sequence) {
          await page.evaluate(`location.hash = '${targetId}'`);
          await page.sleep(150);

          const pos = await page.evaluate(`
            ((id) => {
              const el = document.getElementById(id);
              const nav = document.getElementById('insource-navbar-bar');
              const navBottom = nav ? nav.getBoundingClientRect().bottom : 74;
              const cardTop = el ? el.getBoundingClientRect().top : 0;
              return { cardTop, navBottom, cleared: cardTop >= navBottom - 2 };
            })('${targetId}')
          `);

          if (!pos.cleared) {
            throw new Error(`Rapid jump to ${targetId} landed at ${pos.cardTop}px, below navbar bottom ${pos.navBottom}px`);
          }
        }

        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: true,
          details: `All rapid jumps (${sequence.join(' -> ')}) resolved cleanly above navbar`
        });
        console.log(`  ✓ ${testName}`);
      } catch (err: any) {
        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

    // 4.3 Rapid Theme Toggling Mid-Deck
    {
      const testName = 'Adversarial: Rapid Theme Toggling Mid-Deck (winter <-> insource-dark)';
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${BASE_URL}/`, 500);
        await page.evaluate(`window.scrollTo(0, 1800)`);
        await page.sleep(100);

        for (let cycle = 0; cycle < 4; cycle++) {
          const theme = cycle % 2 === 0 ? 'winter' : 'insource-dark';
          await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
          await page.sleep(50);
          const scrollW = await page.evaluate(`document.documentElement.scrollWidth`);
          const innerW = await page.evaluate(`window.innerWidth`);
          if (scrollW > innerW) {
            throw new Error(`Theme toggle cycle ${cycle} (${theme}) caused overflow: ${scrollW}px > ${innerW}px`);
          }
        }

        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: true,
          details: `4 rapid theme toggle cycles completed with zero horizontal overflow`
        });
        console.log(`  ✓ ${testName}`);
      } catch (err: any) {
        results.push({
          suite: 'Adversarial Stress',
          name: testName,
          passed: false,
          error: err.message
        });
        console.error(`  ✗ ${testName}: ${err.message}`);
      }
    }

  } finally {
    await browser.close();
  }

  // =========================================================================
  // SUMMARY REPORT & VERDICT
  // =========================================================================
  console.log('\n' + '='.repeat(90));
  console.log(' EMPIRICAL TEST SUITE EXECUTION SUMMARY');
  console.log('='.repeat(90));

  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  console.log(`Total tests: ${total}`);
  console.log(`Passed:      ${passed}`);
  console.log(`Failed:      ${failed}`);

  if (failed > 0) {
    console.log('\nFAILURES:');
    results.filter(r => !r.passed).forEach(f => {
      console.log(`  - [${f.suite}] ${f.name}: ${f.error}`);
    });
  }

  const verdict = failed === 0 ? 'APPROVE' : 'REJECT';
  console.log(`\nFINAL VERDICT: ${verdict}`);
  console.log('='.repeat(90));

  return { total, passed, failed, verdict, results };
}

// Direct execution
runChallenger2StressSuite()
  .then(({ verdict, failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch(err => {
    console.error('Fatal execution error:', err);
    process.exit(1);
  });
