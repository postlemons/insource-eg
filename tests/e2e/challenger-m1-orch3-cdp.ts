import { HeadlessBrowser, CDPPage } from './cdp';

interface ColorStop {
  raw: string;
  r: number;
  g: number;
  b: number;
  a?: number;
  luminance: number;
}

interface CardLuminanceReport {
  id: string;
  stageNum: string;
  backgroundColor: string;
  bgLuminance: number;
  backgroundImage: string;
  colorStops: ColorStop[];
  minStopLuminance: number;
  textColor: string;
  textLuminance: number;
  contrastRatio: number;
  headingColor: string;
  headingContrast: number;
  descriptionColor: string;
  descriptionContrast: number;
}

interface TestAssertion {
  category: string;
  name: string;
  passed: boolean;
  details?: string;
  error?: string;
}

// WCAG 2.1 Relative Luminance Calculation
export function calculateRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// WCAG Contrast Ratio
export function calculateContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Parse RGB/RGBA strings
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

// Extract all color stops from linear-gradient or background-image
export function extractColorStops(bgImage: string): ColorStop[] {
  const stops: ColorStop[] = [];
  const regex = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d\.]+))?\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(bgImage)) !== null) {
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const a = match[4] !== undefined ? parseFloat(match[4]) : 1.0;
    const lum = calculateRelativeLuminance(r, g, b);
    stops.push({
      raw: match[0],
      r,
      g,
      b,
      a,
      luminance: lum,
    });
  }

  return stops;
}

export async function runChallengerM1CDPSuite(): Promise<{
  allPassed: boolean;
  assertions: TestAssertion[];
  cardReports: Record<string, CardLuminanceReport[]>;
  summary: { total: number; passed: number; failed: number };
}> {
  const assertions: TestAssertion[] = [];
  const cardReports: Record<string, CardLuminanceReport[]> = {};
  const browser = new HeadlessBrowser();
  const baseUrl = 'http://localhost:3000';

  console.log('='.repeat(80));
  console.log('  EMPIRICAL CHALLENGER 1 (M1): CDP VERIFICATION SUITE');
  console.log('  Scroll-Stacking Sticky Mechanics & Pastel Luminance (>0.65)');
  console.log('='.repeat(80));

  function assert(category: string, name: string, condition: boolean, details?: string, errorMsg?: string) {
    if (condition) {
      assertions.push({ category, name, passed: true, details });
      console.log(`  [PASS] [${category}] ${name}`);
      if (details) console.log(`         INFO: ${details}`);
    } else {
      assertions.push({ category, name, passed: false, error: errorMsg || 'Assertion failed', details });
      console.log(`  [FAIL] [${category}] ${name}`);
      console.log(`         ERROR: ${errorMsg || 'Assertion failed'}`);
    }
  }

  try {
    const page = await browser.start();

    // =========================================================================
    // PART 1: Scroll-Stacking Sticky Mechanics at 1440px Desktop
    // Routes: '/' and '/lead-gen'
    // =========================================================================
    const routes = ['/', '/lead-gen'];

    for (const route of routes) {
      console.log(`\n>>> Testing Scroll-Stacking Sticky Mechanics on "${route}" (1440x900)...`);
      await page.navigate(`${baseUrl}${route}`, 800);
      await page.setViewport(1440, 900, false);
      await page.sleep(200);

      // 1.1 Card Count Assertion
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
              display: style.display,
              rect: {
                top: rect.top,
                bottom: rect.bottom,
                left: rect.left,
                right: rect.right,
                width: rect.width,
                height: rect.height
              }
            };
          });
        })()
      `);

      assert(
        `Sticky Mechanics [${route}]`,
        'Exactly 7 lead gen workflow cards exist in DOM',
        cardInfo.length === 7,
        `Found ${cardInfo.length} cards: ${cardInfo.map((c: any) => c.id).join(', ')}`,
        `Expected 7 cards, found ${cardInfo.length}`
      );

      // 1.2 Computed position: sticky & top docking
      for (const card of cardInfo) {
        assert(
          `Sticky Mechanics [${route}]`,
          `Card ${card.id} has computed position: sticky`,
          card.position === 'sticky',
          `position=${card.position}, top=${card.top}, zIndex=${card.zIndex}`,
          `Card ${card.id} computed position is "${card.position}", expected "sticky"`
        );

        assert(
          `Sticky Mechanics [${route}]`,
          `Card ${card.id} has valid sticky top docking offset (112px / 7rem)`,
          card.top === '112px' || card.top === '7rem',
          `computed top: ${card.top}`,
          `Card ${card.id} sticky top is "${card.top}", expected "112px"`
        );
      }

      // 1.3 Ascending z-index for natural stacking
      let zIndexAscending = true;
      for (let i = 1; i < cardInfo.length; i++) {
        if (cardInfo[i].zIndex <= cardInfo[i - 1].zIndex) {
          zIndexAscending = false;
        }
      }
      assert(
        `Sticky Mechanics [${route}]`,
        'Cards have strictly ascending z-index ordering for stacking',
        zIndexAscending,
        `z-index sequence: ${cardInfo.map((c: any) => c.zIndex).join(' -> ')}`,
        `z-index sequence is not strictly ascending: ${cardInfo.map((c: any) => c.zIndex).join(', ')}`
      );

      // 1.4 Dynamic Scroll Pinning & Gliding Mechanics
      console.log(`    Testing dynamic scroll pinning and stacking transitions on "${route}"...`);

      const scrollPinningResults = await page.evaluate(`
        (async () => {
          const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
          if (cards.length !== 7) return { error: 'Expected 7 cards, found ' + cards.length };

          function getBox(el) {
            const r = el.getBoundingClientRect();
            return {
              top: Math.round(r.top * 10) / 10,
              bottom: Math.round(r.bottom * 10) / 10,
              left: Math.round(r.left * 10) / 10,
              right: Math.round(r.right * 10) / 10,
              width: Math.round(r.width * 10) / 10,
              height: Math.round(r.height * 10) / 10
            };
          }

          // 1. Dock Card 0 (Stage 01) to sticky top: 112px
          cards[0].scrollIntoView({ behavior: 'instant', block: 'start' });
          await new Promise(r => setTimeout(r, 150));
          const diff0 = cards[0].getBoundingClientRect().top - 112;
          window.scrollBy(0, diff0);
          await new Promise(r => setTimeout(r, 150));

          const r0AtDock = getBox(cards[0]);
          const r1BeforeDock = getBox(cards[1]);

          // 2. Scroll further down by 300px: Card 0 must remain pinned at ~112px, Card 1 moves 300px closer
          window.scrollBy(0, 300);
          await new Promise(r => setTimeout(r, 150));

          const r0WhilePinned = getBox(cards[0]);
          const r1Approaching = getBox(cards[1]);

          // 3. Dock Card 1 (Stage 02) to sticky top: 112px (stacks over Card 0)
          const diff1 = cards[1].getBoundingClientRect().top - 112;
          window.scrollBy(0, diff1);
          await new Promise(r => setTimeout(r, 150));

          const r0UnderStack = getBox(cards[0]);
          const r1AtDock = getBox(cards[1]);

          // Element from point hit-test: Is Card 1 on top?
          const hitElement = document.elementFromPoint(r1AtDock.left + 50, r1AtDock.top + 50);
          const card1ContainsHit = cards[1].contains(hitElement);

          // 4. Progressively dock each remaining card (Stages 03 to 07)
          const dockHistory = [];
          dockHistory.push({ id: cards[0].id, top: r0AtDock.top });
          dockHistory.push({ id: cards[1].id, top: r1AtDock.top });

          for (let i = 2; i < cards.length; i++) {
            const diff = cards[i].getBoundingClientRect().top - 112;
            window.scrollBy(0, diff);
            await new Promise(r => setTimeout(r, 150));
            const box = getBox(cards[i]);
            dockHistory.push({ id: cards[i].id, top: box.top });
          }

          // 5. Check computed filter/brightness on all cards during scroll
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

      if (scrollPinningResults.error) {
        assert(`Sticky Mechanics [${route}]`, 'Dynamic scroll execution', false, '', scrollPinningResults.error);
      } else {
        // Assert Card 0 pins at sticky offset (112px +/- 3px)
        const isPinnedAtDock = Math.abs(scrollPinningResults.c0AtDockTop - 112) <= 3;
        assert(
          `Sticky Mechanics [${route}]`,
          'Card 1 pins at sticky top (112px +/- 3px) when scrolled into view',
          isPinnedAtDock,
          `Card 0 top=${scrollPinningResults.c0AtDockTop}px (target: 112px)`,
          `Card 0 top=${scrollPinningResults.c0AtDockTop}px, did not dock near 112px`
        );

        // Assert Card 0 remains pinned while scrolling down (+300px)
        const isPinnedWhileScrolling = Math.abs(scrollPinningResults.c0WhilePinnedTop - 112) <= 3;
        assert(
          `Sticky Mechanics [${route}]`,
          'Card 1 stays pinned at sticky top while scrolling further down (+300px)',
          isPinnedWhileScrolling,
          `Card 0 top=${scrollPinningResults.c0WhilePinnedTop}px (pinned offset)`,
          `Card 0 top changed to ${scrollPinningResults.c0WhilePinnedTop}px instead of staying pinned at 112px`
        );

        // Assert Card 1 glides up from below towards dock
        const card1GlidesUp = scrollPinningResults.c1ApproachingTop < scrollPinningResults.c1BeforeDockTop;
        assert(
          `Sticky Mechanics [${route}]`,
          'Subsequent Card 2 glides upward toward sticky dock during scroll',
          card1GlidesUp,
          `Card 1 top moved from ${scrollPinningResults.c1BeforeDockTop}px to ${scrollPinningResults.c1ApproachingTop}px`,
          `Card 1 did not glide up: before=${scrollPinningResults.c1BeforeDockTop}, after=${scrollPinningResults.c1ApproachingTop}`
        );

        // Assert Card 2 stacks over Card 1 at dock
        const card1StacksOverCard0 =
          Math.abs(scrollPinningResults.r1AtDockTop - 112) <= 3 && scrollPinningResults.card1ContainsHit;
        assert(
          `Sticky Mechanics [${route}]`,
          'Card 2 stacks over Card 1 at dock (top: 112px) and captures topmost hit-test',
          card1StacksOverCard0,
          `Card 1 docked at ${scrollPinningResults.r1AtDockTop}px, hit-test contains Card 2: ${scrollPinningResults.card1ContainsHit}`,
          `Card 2 failed to stack over Card 1 properly`
        );

        // Assert all 7 stages dock sequentially at ~112px
        const allDockedCleanly = scrollPinningResults.dockHistory.every(
          (d: any) => Math.abs(d.top - 112) <= 3
        );
        assert(
          `Sticky Mechanics [${route}]`,
          'All 7 cards dock sequentially at sticky top offset (112px +/- 3px)',
          allDockedCleanly,
          `Dock tops: ${scrollPinningResults.dockHistory.map((d: any) => `${d.id}=${d.top}px`).join(', ')}`,
          `Some cards failed to dock near 112px: ${JSON.stringify(scrollPinningResults.dockHistory)}`
        );

        // Assert no brightness dimming / filter corruption occurred
        const allFiltersClean = scrollPinningResults.cardFilters.every(
          (f: string) => f === 'none' || !f.includes('brightness(') || f.includes('brightness(1)')
        );
        assert(
          `Sticky Mechanics [${route}]`,
          'Pastel cards have ZERO filter/brightness darkening applied on scroll',
          allFiltersClean,
          `Filters: ${JSON.stringify(scrollPinningResults.cardFilters)}`,
          `Brightness darkening detected on pastel cards: ${JSON.stringify(scrollPinningResults.cardFilters)}`
        );
      }
    }

    // =========================================================================
    // PART 2: Pastel Luminance & Zero Dark Card Backgrounds
    // Matrix: 2 Themes ('insource-dark', 'winter') x 2 Routes ('/', '/lead-gen')
    // =========================================================================
    const themes = ['insource-dark', 'winter'] as const;

    for (const theme of themes) {
      for (const route of routes) {
        const matrixKey = `${theme} @ ${route}`;
        console.log(`\n>>> Testing Pastel Luminance & Contrast Matrix [${matrixKey}]...`);

        await page.navigate(`${baseUrl}${route}`, 800);
        await page.setViewport(1440, 900, false);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
        await page.sleep(200);

        // Extract style details from all 7 cards in the browser
        const rawCardData = await page.evaluate(`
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

        const reports: CardLuminanceReport[] = [];

        for (const raw of rawCardData) {
          // Parse backgroundColor
          const bgRgb = parseRgbString(raw.backgroundColor);
          const bgLum = bgRgb ? calculateRelativeLuminance(bgRgb.r, bgRgb.g, bgRgb.b) : 1.0;

          // Parse backgroundImage color stops
          const stops = extractColorStops(raw.backgroundImage);
          const minStopLum = stops.length > 0 ? Math.min(...stops.map((s) => s.luminance)) : bgLum;

          // Parse text colors
          const textRgb = parseRgbString(raw.color) || { r: 11, g: 18, b: 14 };
          const textLum = calculateRelativeLuminance(textRgb.r, textRgb.g, textRgb.b);
          const textContrast = calculateContrastRatio(minStopLum, textLum);

          const headingRgb = parseRgbString(raw.headingColor) || textRgb;
          const headingLum = calculateRelativeLuminance(headingRgb.r, headingRgb.g, headingRgb.b);
          const headingContrast = calculateContrastRatio(minStopLum, headingLum);

          const descRgb = parseRgbString(raw.descriptionColor) || textRgb;
          const descLum = calculateRelativeLuminance(descRgb.r, descRgb.g, descRgb.b);
          const descContrast = calculateContrastRatio(minStopLum, descLum);

          reports.push({
            id: raw.id,
            stageNum: raw.stageNum,
            backgroundColor: raw.backgroundColor,
            bgLuminance: bgLum,
            backgroundImage: raw.backgroundImage,
            colorStops: stops,
            minStopLuminance: minStopLum,
            textColor: raw.color,
            textLuminance: textLum,
            contrastRatio: textContrast,
            headingColor: raw.headingColor,
            headingContrast,
            descriptionColor: raw.descriptionColor,
            descriptionContrast: descContrast,
          });

          // 2.1 Assert Every Color Stop Luminance > 0.65 (Zero Dark Card Backgrounds)
          assert(
            `Luminance [${matrixKey}]`,
            `${raw.id}: All gradient color stops have relative luminance > 0.65`,
            minStopLum > 0.65,
            `Min luminance=${minStopLum.toFixed(4)} (stops: ${stops.map((s) => s.luminance.toFixed(3)).join(', ')})`,
            `${raw.id} has dark color stop with luminance <= 0.65: ${minStopLum.toFixed(4)}`
          );

          // 2.2 Assert Background Color Luminance > 0.65
          assert(
            `Luminance [${matrixKey}]`,
            `${raw.id}: Fallback backgroundColor has relative luminance > 0.65`,
            bgLum > 0.65,
            `bgLum=${bgLum.toFixed(4)} (${raw.backgroundColor})`,
            `${raw.id} fallback backgroundColor is dark: lum=${bgLum.toFixed(4)}`
          );

          // 2.3 Assert Text Contrast Ratio > 7:1 against pastel surface
          assert(
            `Contrast [${matrixKey}]`,
            `${raw.id}: Heading text contrast ratio > 7:1 (AAA compliance)`,
            headingContrast > 7.0,
            `Contrast=${headingContrast.toFixed(2)}:1 (heading lum=${headingLum.toFixed(4)} vs surface min lum=${minStopLum.toFixed(4)})`,
            `${raw.id} heading contrast ${headingContrast.toFixed(2)}:1 is below 7:1 threshold`
          );

          assert(
            `Contrast [${matrixKey}]`,
            `${raw.id}: Description text contrast ratio > 7:1`,
            descContrast > 7.0,
            `Contrast=${descContrast.toFixed(2)}:1 (desc lum=${descLum.toFixed(4)} vs surface min lum=${minStopLum.toFixed(4)})`,
            `${raw.id} description contrast ${descContrast.toFixed(2)}:1 is below 7:1 threshold`
          );
        }

        cardReports[matrixKey] = reports;
      }
    }

    // =========================================================================
    // PART 3: Adversarial Stress Tests
    // 3.1 Mobile (375px) Zero Overflow Check
    // 3.2 Prefers-reduced-motion Enforcement
    // =========================================================================
    console.log('\n>>> Running Adversarial Stress Tests...');

    // 3.1 Mobile 375px zero overflow check on both routes
    for (const route of routes) {
      await page.setViewport(375, 812, true);
      await page.navigate(`${baseUrl}${route}`, 800);
      await page.sleep(150);

      const overflow = await page.evaluate(`
        (() => {
          const scrollW = document.documentElement.scrollWidth;
          const innerW = window.innerWidth;
          const cardCount = document.querySelectorAll('.leadgen-stage-card').length;
          return { scrollW, innerW, cardCount, hasOverflow: scrollW > innerW };
        })()
      `);

      assert(
        `Stress Test: Mobile 375px [${route}]`,
        'No horizontal overflow at 375px viewport with 7 leadgen cards',
        !overflow.hasOverflow,
        `scrollWidth=${overflow.scrollW}px, innerWidth=${overflow.innerW}px, cards=${overflow.cardCount}`,
        `Horizontal overflow detected: scrollWidth (${overflow.scrollW}px) > innerWidth (${overflow.innerW}px)`
      );
    }

    // 3.2 Reduced motion compliance
    await page.setViewport(1440, 900, false);
    await page.navigate(`${baseUrl}/`, 800);
    await page.setReducedMotion(true);
    await page.sleep(200);

    const reducedMotionState = await page.evaluate(`
      (() => {
        const cards = Array.from(document.querySelectorAll('.leadgen-stage-card'));
        return cards.map(c => {
          const style = window.getComputedStyle(c);
          return {
            id: c.id,
            transform: style.transform,
            filter: style.filter
          };
        });
      })()
    `);

    const transformsNeutralized = reducedMotionState.every((c: any) => c.transform === 'none' && c.filter === 'none');
    assert(
      'Stress Test: Reduced Motion',
      'Cards neutralize transform and filter to "none" under prefers-reduced-motion',
      transformsNeutralized,
      `All 7 cards report transform: none and filter: none`,
      `Some cards have active transforms under reduced motion: ${JSON.stringify(reducedMotionState)}`
    );

    // Reset reduced motion
    await page.setReducedMotion(false);
    await browser.close();

    const passedCount = assertions.filter((a) => a.passed).length;
    const failedCount = assertions.filter((a) => !a.passed).length;
    const allPassed = failedCount === 0;

    console.log('\n' + '='.repeat(80));
    console.log(`  SUITE SUMMARY: ${allPassed ? 'ALL TESTS PASSED' : 'TESTS FAILED'}`);
    console.log(`  Total: ${assertions.length} | Passed: ${passedCount} | Failed: ${failedCount}`);
    console.log('='.repeat(80));

    return {
      allPassed,
      assertions,
      cardReports,
      summary: { total: assertions.length, passed: passedCount, failed: failedCount },
    };
  } catch (err: any) {
    await browser.close();
    console.error('Fatal test runner error:', err);
    throw err;
  }
}

if (require.main === module) {
  runChallengerM1CDPSuite()
    .then((res) => {
      process.exit(res.allPassed ? 0 : 1);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
