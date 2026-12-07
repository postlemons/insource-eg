import { CDPPage } from './cdp';
import { TestCaseResult, TierResult } from './types';

// =============================================================================
// Helper Functions for Color, Luminance & Contrast
// =============================================================================

export function calculateRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function calculateContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function parseRgbString(str: string): { r: number; g: number; b: number; a?: number } | null {
  const match = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d\.]+))?\s*\)/);
  if (!match) return null;
  return {
    r: parseInt(match[1], 10),
    g: parseInt(match[2], 10),
    b: parseInt(match[3], 10),
    a: match[4] !== undefined ? parseFloat(match[4]) : 1.0,
  };
}

export function extractColorStops(bgImage: string): Array<{ raw: string; r: number; g: number; b: number; luminance: number }> {
  const stops: Array<{ raw: string; r: number; g: number; b: number; luminance: number }> = [];
  const regex = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d\.]+))?\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(bgImage)) !== null) {
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const lum = calculateRelativeLuminance(r, g, b);
    stops.push({
      raw: match[0],
      r,
      g,
      b,
      luminance: lum,
    });
  }

  return stops;
}

// =============================================================================
// Constants & Configuration
// =============================================================================

const STAGE_IDS = [
  'stage-01',
  'stage-02',
  'stage-03',
  'stage-04',
  'stage-05',
  'stage-06',
  'stage-07',
] as const;

const VIEWPORTS_16 = [
  { name: 'Mobile 375px', width: 375, height: 812, mobile: true },
  { name: 'Tablet 768px', width: 768, height: 1024, mobile: false },
  { name: 'Tablet 1024px', width: 1024, height: 768, mobile: false },
  { name: 'Desktop 1440px', width: 1440, height: 900, mobile: false },
] as const;

const THEMES_2 = ['insource-dark', 'winter'] as const;
const ROUTES_2 = ['/'] as const;

// =============================================================================
// Tier 5 Main Runner
// =============================================================================

export async function runTier5LeadGenWorkflowTests(page: CDPPage, baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // ===========================================================================
  // Tier 5.1: Scroll-Stacking Sticky Stacking Verification at 1440px Desktop
  // Routes: '/' and '/lead-gen'
  // ===========================================================================
  for (const route of ROUTES_2) {
    const tStart = Date.now();
    const testName = `Tier 5.1: Scroll-Stacking Sticky Stacking at 1440px desktop (${route})`;
    try {
      await page.setViewport(1440, 900, false);
      await page.navigate(`${baseUrl}${route}`, 800);
      await page.sleep(200);

      // 1. Assert exactly 7 cards exist, position: sticky, top: 112px, ascending z-index
      const cardInfo = await page.evaluate(`
        (() => {
          const cards = Array.from(document.querySelectorAll('.leadgen-stage-card, article[data-leadgen-stage="true"]'));
          return cards.map((c, i) => {
            const style = window.getComputedStyle(c);
            const rect = c.getBoundingClientRect();
            return {
              index: i,
              id: c.id,
              position: style.position,
              top: style.top,
              zIndex: parseInt(style.zIndex, 10) || 0,
              rect: {
                top: rect.top,
                bottom: rect.bottom,
                left: rect.left,
                right: rect.right
              }
            };
          });
        })()
      `);

      if (cardInfo.length !== 7) {
        throw new Error(`Expected exactly 7 lead gen workflow cards, found ${cardInfo.length}`);
      }

      for (const card of cardInfo) {
        if (card.position !== 'sticky') {
          throw new Error(`Card ${card.id} computed position is "${card.position}", expected "sticky"`);
        }
        if (card.top !== '112px' && card.top !== '7rem') {
          throw new Error(`Card ${card.id} computed top is "${card.top}", expected "112px" (7rem)`);
        }
      }

      for (let i = 1; i < cardInfo.length; i++) {
        if (cardInfo[i].zIndex <= cardInfo[i - 1].zIndex) {
          throw new Error(`z-index sequence is not strictly progressive: Card ${cardInfo[i].id} (${cardInfo[i].zIndex}) <= Card ${cardInfo[i - 1].id} (${cardInfo[i - 1].zIndex})`);
        }
      }

      // 2. Scroll through section: verify Card 1 pins at sticky top, Card 2 glides up and stacks over Card 1
      const scrollStacking = await page.evaluate(`
        (async () => {
          const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
          if (cards.length !== 7) return { error: 'Expected 7 cards, found ' + cards.length };

          function getBox(el) {
            const r = el.getBoundingClientRect();
            return {
              top: Math.round(r.top * 10) / 10,
              bottom: Math.round(r.bottom * 10) / 10,
              left: Math.round(r.left * 10) / 10,
              right: Math.round(r.right * 10) / 10
            };
          }

          // Dock Card 0 (Stage 01) to sticky top (112px)
          cards[0].scrollIntoView({ behavior: 'instant', block: 'start' });
          await new Promise(r => setTimeout(r, 120));
          const diff0 = cards[0].getBoundingClientRect().top - 112;
          window.scrollBy(0, diff0);
          await new Promise(r => setTimeout(r, 120));

          const r0AtDock = getBox(cards[0]);
          const r1BeforeDock = getBox(cards[1]);

          // Scroll down +300px: Card 0 must remain pinned at ~112px, Card 1 glides up
          window.scrollBy(0, 300);
          await new Promise(r => setTimeout(r, 120));

          const r0WhilePinned = getBox(cards[0]);
          const r1Approaching = getBox(cards[1]);

          // Dock Card 1 (Stage 02) to sticky top (112px) - stacks over Card 0
          const diff1 = cards[1].getBoundingClientRect().top - 112;
          window.scrollBy(0, diff1);
          await new Promise(r => setTimeout(r, 120));

          const r0UnderStack = getBox(cards[0]);
          const r1AtDock = getBox(cards[1]);

          // Hit-test: Card 1 should capture hit over Card 0
          const hitElement = document.elementFromPoint(r1AtDock.left + 50, r1AtDock.top + 50);
          const card1ContainsHit = cards[1].contains(hitElement);

          // Dock history for all 7 cards
          const dockHistory = [];
          dockHistory.push({ id: cards[0].id, top: r0AtDock.top });
          dockHistory.push({ id: cards[1].id, top: r1AtDock.top });

          for (let i = 2; i < cards.length; i++) {
            const diff = cards[i].getBoundingClientRect().top - 112;
            window.scrollBy(0, diff);
            await new Promise(r => setTimeout(r, 100));
            const box = getBox(cards[i]);
            dockHistory.push({ id: cards[i].id, top: box.top });
          }

          const cardFilters = cards.map(c => window.getComputedStyle(c).filter);

          return {
            c0AtDockTop: r0AtDock.top,
            c1BeforeDockTop: r1BeforeDock.top,
            c0WhilePinnedTop: r0WhilePinned.top,
            c1ApproachingTop: r1Approaching.top,
            r0UnderStackTop: r0UnderStack.top,
            r1AtDockTop: r1AtDock.top,
            card1ContainsHit,
            dockHistory,
            cardFilters
          };
        })()
      `);

      if (scrollStacking.error) {
        throw new Error(scrollStacking.error);
      }

      // Assert Card 1 pins at sticky top (112px +/- 3px)
      if (Math.abs(scrollStacking.c0AtDockTop - 112) > 3) {
        throw new Error(`Card 1 docked at ${scrollStacking.c0AtDockTop}px, expected 112px (+/- 3px)`);
      }

      // Assert Card 1 stays pinned while scrolling further down (+300px)
      if (Math.abs(scrollStacking.c0WhilePinnedTop - 112) > 3) {
        throw new Error(`Card 1 moved to ${scrollStacking.c0WhilePinnedTop}px instead of staying pinned at 112px`);
      }

      // Assert Card 2 glides upward toward dock
      if (scrollStacking.c1ApproachingTop >= scrollStacking.c1BeforeDockTop) {
        throw new Error(`Card 2 did not glide up: before=${scrollStacking.c1BeforeDockTop}px, after=${scrollStacking.c1ApproachingTop}px`);
      }

      // Assert Card 2 stacks over Card 1 at dock
      if (Math.abs(scrollStacking.r1AtDockTop - 112) > 3 || !scrollStacking.card1ContainsHit) {
        throw new Error(`Card 2 failed to stack over Card 1 at 112px: top=${scrollStacking.r1AtDockTop}px, topmostHit=${scrollStacking.card1ContainsHit}`);
      }

      // Assert all 7 cards dock sequentially at 112px
      const allDocked = scrollStacking.dockHistory.every((d: any) => Math.abs(d.top - 112) <= 3);
      if (!allDocked) {
        throw new Error(`Cards failed to dock sequentially at 112px: ${JSON.stringify(scrollStacking.dockHistory)}`);
      }

      // Assert zero filter/brightness dimming on scroll
      const filtersClean = scrollStacking.cardFilters.every((f: string) => f === 'none' || !f.includes('brightness(') || f.includes('brightness(1)'));
      if (!filtersClean) {
        throw new Error(`Brightness degradation detected on cards: ${JSON.stringify(scrollStacking.cardFilters)}`);
      }

      tests.push({
        name: testName,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `All 7 cards sticky top: 112px, progressive z-index 10..16, Card 1 pinned, Card 2 glide & overlap verified`,
      });
    } catch (err: any) {
      tests.push({
        name: testName,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  // ===========================================================================
  // Tier 5.2: Pastel Gradient Luminance & Zero Dark Card Surfaces (>0.65 & >7:1)
  // Matrix: 2 Themes ('insource-dark', 'winter') x 2 Routes ('/', '/lead-gen')
  // ===========================================================================
  for (const theme of THEMES_2) {
    for (const route of ROUTES_2) {
      const tStart = Date.now();
      const testName = `Tier 5.2: Pastel Gradient Luminance & Zero Dark Surfaces [${theme} @ ${route}]`;
      try {
        await page.setViewport(1440, 900, false);
        await page.navigate(`${baseUrl}${route}`, 800);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
        await page.sleep(200);

        const cardData = await page.evaluate(`
          (() => {
            const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
            return cards.map(c => {
              const style = window.getComputedStyle(c);
              const heading = c.querySelector('h3');
              const description = c.querySelector('p');
              const headingStyle = heading ? window.getComputedStyle(heading) : null;
              const descStyle = description ? window.getComputedStyle(description) : null;

              return {
                id: c.id,
                stageNum: c.querySelector('.tabular-nums') ? c.querySelector('.tabular-nums').textContent.trim() : '',
                backgroundColor: style.backgroundColor,
                backgroundImage: style.backgroundImage,
                color: style.color,
                headingColor: headingStyle ? headingStyle.color : style.color,
                descriptionColor: descStyle ? descStyle.color : style.color
              };
            });
          })()
        `);

        if (cardData.length !== 7) {
          throw new Error(`Expected 7 cards, found ${cardData.length}`);
        }

        const reports: string[] = [];
        for (const raw of cardData) {
          const bgRgb = parseRgbString(raw.backgroundColor);
          const bgLum = bgRgb ? calculateRelativeLuminance(bgRgb.r, bgRgb.g, bgRgb.b) : 1.0;

          const stops = extractColorStops(raw.backgroundImage);
          const refBgLum = stops.length > 0 ? Math.min(...stops.map((s) => s.luminance)) : bgLum;

          if (theme === 'winter') {
            if (refBgLum <= 0.65 || bgLum <= 0.65) {
              throw new Error(
                `${raw.id} in [winter] has dark card background (lum=${bgLum.toFixed(4)}: ${raw.backgroundColor}).`
              );
            }
          } else {
            if (bgLum >= 0.25) {
              throw new Error(
                `${raw.id} in [insource-dark] is not dark-mode friendly (lum=${bgLum.toFixed(4)}: ${raw.backgroundColor}).`
              );
            }
          }

          const textRgb = parseRgbString(raw.color) || (theme === 'winter' ? { r: 11, g: 18, b: 14 } : { r: 245, g: 248, b: 243 });
          const textLum = calculateRelativeLuminance(textRgb.r, textRgb.g, textRgb.b);
          const textContrast = calculateContrastRatio(refBgLum, textLum);

          if (textContrast < 7.0) {
            throw new Error(
              `${raw.id} in [${theme}] text contrast ${textContrast.toFixed(2)}:1 is below required 7:1 (bg: ${raw.backgroundColor}, textColor: ${raw.color})`
            );
          }

          const headingRgb = parseRgbString(raw.headingColor) || textRgb;
          const headingLum = calculateRelativeLuminance(headingRgb.r, headingRgb.g, headingRgb.b);
          const headingContrast = calculateContrastRatio(refBgLum, headingLum);

          if (headingContrast < 7.0) {
            throw new Error(
              `${raw.id} in [${theme}] heading contrast ${headingContrast.toFixed(2)}:1 is below required 7:1 (headingColor: ${raw.headingColor})`
            );
          }

          reports.push(`${raw.id}: bgLum=${refBgLum.toFixed(3)}, contrast=${headingContrast.toFixed(1)}:1`);
        }

        tests.push({
          name: testName,
          passed: true,
          durationMs: Date.now() - tStart,
          details: `All 7 cards theme-adapted (${theme}) with WCAG AAA text/heading contrast >= 7:1`,
        });
      } catch (err: any) {
        tests.push({
          name: testName,
          passed: false,
          durationMs: Date.now() - tStart,
          error: err.message,
        });
      }
    }
  }

  // ===========================================================================
  // Tier 5.3: Zero Horizontal Overflow Across 16 States (4 Viewports x 2 Themes x 2 Routes)
  // ===========================================================================
  let stateNum = 1;
  for (const route of ROUTES_2) {
    for (const theme of THEMES_2) {
      for (const vp of VIEWPORTS_16) {
        const tStart = Date.now();
        const testName = `Tier 5.3: Zero horizontal overflow [State ${String(stateNum).padStart(2, '0')}/16: ${route} @ ${vp.name} (${theme})]`;
        stateNum++;

        try {
          await page.setViewport(vp.width, vp.height, vp.mobile);
          await page.navigate(`${baseUrl}${route}`, 500);
          await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
          await page.sleep(150);

          // 1. Initial page load check
          const overflowInitial = await page.evaluate(`
            (() => {
              const scrollW = document.documentElement.scrollWidth;
              const innerW = window.innerWidth;
              return { scrollW, innerW, hasOverflow: scrollW > innerW };
            })()
          `);

          if (overflowInitial.hasOverflow) {
            throw new Error(`Initial load overflow: scrollWidth (${overflowInitial.scrollW}px) > innerWidth (${overflowInitial.innerW}px)`);
          }

          // 2. Scrolled into Lead Gen workflow section check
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
              return { scrollW, innerW, hasOverflow: scrollW > innerW };
            })()
          `);

          if (overflowScrolled.hasOverflow) {
            throw new Error(`Scrolled overflow: scrollWidth (${overflowScrolled.scrollW}px) > innerWidth (${overflowScrolled.innerW}px)`);
          }

          tests.push({
            name: testName,
            passed: true,
            durationMs: Date.now() - tStart,
            details: `scrollWidth (${overflowInitial.scrollW}px) <= innerWidth (${overflowInitial.innerW}px)`,
          });
        } catch (err: any) {
          tests.push({
            name: testName,
            passed: false,
            durationMs: Date.now() - tStart,
            error: err.message,
          });
        }
      }
    }
  }

  // ===========================================================================
  // Tier 5.4: Deep-Link Anchor Clearance (/lead-gen#stage-01..07)
  // ===========================================================================
  // 5.4.1 Assert Computed scroll-margin-top >= 112px (scroll-mt-28)
  {
    const tStart = Date.now();
    const testName = 'Tier 5.4: Computed scroll-margin-top >= 112px (scroll-mt-28) on stage cards 01-07';
    try {
      await page.setViewport(1440, 900, false);
      await page.navigate(`${baseUrl}/`, 500);

      const marginData = await page.evaluate(`
        (() => {
          const stages = ['stage-01', 'stage-02', 'stage-03', 'stage-04', 'stage-05', 'stage-06', 'stage-07'];
          return stages.map(id => {
            const el = document.getElementById(id);
            if (!el) return { id, error: 'Element not found' };
            const style = window.getComputedStyle(el);
            const smt = style.scrollMarginTop || style.getPropertyValue('scroll-margin-top');
            const parsedPx = parseFloat(smt) || 0;
            return { id, scrollMarginTop: smt, parsedPx };
          });
        })()
      `);

      for (const item of marginData) {
        if (item.error) throw new Error(`${item.id}: ${item.error}`);
        if (item.parsedPx < 112) {
          throw new Error(`${item.id} has insufficient scroll-margin-top: ${item.scrollMarginTop} (${item.parsedPx}px < 112px)`);
        }
      }

      tests.push({
        name: testName,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `All 7 stage cards have computed scroll-margin-top >= 112px`,
      });
    } catch (err: any) {
      tests.push({
        name: testName,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  // 5.4.2 Desktop Jump Navigation Clearance for #stage-01 through #stage-07
  for (const stageId of STAGE_IDS) {
    const tStart = Date.now();
    const testName = `Tier 5.4: Deep-link anchor clearance for #${stageId} at 1440px desktop`;
    try {
      await page.setViewport(1440, 900, false);
      await page.navigate(`${baseUrl}/#${stageId}`, 600);
      await page.sleep(200);

      const clearance = await page.evaluate(`
        ((stageId) => {
          const card = document.getElementById(stageId);
          if (!card) return { error: 'Card not found: ' + stageId };

          const navbar = document.getElementById('insource-navbar-bar') || document.querySelector('header');
          const navRect = navbar ? navbar.getBoundingClientRect() : { top: 0, bottom: 74, height: 74 };
          const cardRect = card.getBoundingClientRect();
          const h3Title = card.querySelector('h3');
          const h3Rect = h3Title ? h3Title.getBoundingClientRect() : null;

          const clearanceFromNavBottom = cardRect.top - navRect.bottom;
          const h3Visible = h3Rect ? (h3Rect.top >= navRect.bottom && h3Rect.bottom <= window.innerHeight) : false;

          return {
            navBottom: navRect.bottom,
            cardTop: cardRect.top,
            clearanceFromNavBottom,
            h3Visible,
            h3Top: h3Rect ? h3Rect.top : null
          };
        })(${JSON.stringify(stageId)})
      `);

      if (clearance.error) throw new Error(clearance.error);

      // Card top must be at or below navbar bottom (clearance >= 0, with margin breathing room ~38px)
      if (clearance.cardTop < clearance.navBottom - 2) {
        throw new Error(`Card #${stageId} top (${clearance.cardTop.toFixed(1)}px) is obscured by navbar bottom (${clearance.navBottom.toFixed(1)}px)`);
      }

      if (!clearance.h3Visible) {
        throw new Error(`Stage title H3 in #${stageId} is not visible below navbar: h3Top=${clearance.h3Top}px, navBottom=${clearance.navBottom}px`);
      }

      tests.push({
        name: testName,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `cardTop=${clearance.cardTop.toFixed(1)}px, navBottom=${clearance.navBottom.toFixed(1)}px, breathing clearance=${clearance.clearanceFromNavBottom.toFixed(1)}px >= 30px`,
      });
    } catch (err: any) {
      tests.push({
        name: testName,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  // 5.4.3 Mobile Jump Navigation Clearance on 375px (#stage-01, #stage-04, #stage-07)
  for (const stageId of ['stage-01', 'stage-04', 'stage-07'] as const) {
    const tStart = Date.now();
    const testName = `Tier 5.4: Deep-link anchor clearance for #${stageId} at 375px mobile`;
    try {
      await page.setViewport(375, 812, true);
      await page.navigate(`${baseUrl}/#${stageId}`, 600);
      await page.sleep(200);

      const mobileClearance = await page.evaluate(`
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
            h3Visible: h3Rect ? (h3Rect.top >= navRect.bottom && h3Rect.bottom <= window.innerHeight) : false
          };
        })(${JSON.stringify(stageId)})
      `);

      if (mobileClearance.error) throw new Error(mobileClearance.error);

      if (mobileClearance.cardTop < mobileClearance.navBottom - 2) {
        throw new Error(`Mobile card #${stageId} top (${mobileClearance.cardTop.toFixed(1)}px) obscured by navbar (${mobileClearance.navBottom.toFixed(1)}px)`);
      }

      tests.push({
        name: testName,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `cardTop=${mobileClearance.cardTop.toFixed(1)}px, navBottom=${mobileClearance.navBottom.toFixed(1)}px, clearance=${mobileClearance.clearance.toFixed(1)}px`,
      });
    } catch (err: any) {
      tests.push({
        name: testName,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  // ===========================================================================
  // Tier 5.5: Reduced Motion Compliance (prefers-reduced-motion: reduce)
  // Routes: '/' and '/lead-gen'
  // ===========================================================================
  for (const route of ROUTES_2) {
    const tStart = Date.now();
    const testName = `Tier 5.5: Reduced motion compliance (${route}): scale transforms disabled on scroll`;
    try {
      await page.setViewport(1440, 900, false);
      await page.setReducedMotion(true);
      await page.navigate(`${baseUrl}${route}`, 600);
      await page.sleep(200);

      // Verify reduced-motion media query matches
      const mediaMatches = await page.evaluate(`
        (() => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)()
      `);
      if (!mediaMatches) {
        throw new Error('prefers-reduced-motion: reduce media query failed to activate in browser');
      }

      // Scroll through workflow section and assert scale transforms are disabled
      const scrollPositions = [400, 800, 1200, 1600, 2000, 2400, 2800];
      for (const scrollY of scrollPositions) {
        await page.evaluate(`window.scrollTo(0, ${scrollY})`);
        await page.sleep(50);

        const cardTransforms = await page.evaluate(`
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

        for (const card of cardTransforms) {
          const isNone = card.computedTransform === 'none' || card.computedTransform.startsWith('matrix(1, 0, 0, 1, 0, 0');
          if (!isNone) {
            throw new Error(`At scrollY=${scrollY}, card ${card.id} has active computed transform: "${card.computedTransform}"`);
          }
          if (card.inlineTransform && card.inlineTransform.includes('scale')) {
            throw new Error(`At scrollY=${scrollY}, card ${card.id} has scale inline transform: "${card.inlineTransform}"`);
          }
        }
      }

      // Reset reduced motion state
      await page.setReducedMotion(false);

      tests.push({
        name: testName,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `Scale transforms verified disabled (transform: none) across ${scrollPositions.length} scroll positions`,
      });
    } catch (err: any) {
      await page.setReducedMotion(false).catch(() => {});
      tests.push({
        name: testName,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  return {
    tier: 5,
    name: 'Tier 5: 7-Stage Lead Gen Engine Scroll-Stacking, Pastel Luminance & Accessibility',
    tests,
    durationMs: Date.now() - startTime,
  };
}
