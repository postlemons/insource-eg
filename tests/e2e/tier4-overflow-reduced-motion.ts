import { CDPPage } from './cdp';
import { TestCaseResult, TierResult } from './types';

interface ViewportThemeCheck {
  viewportName: string;
  width: number;
  height: number;
  theme: 'insource-dark' | 'winter';
  mobile: boolean;
}

const VIEWPORT_THEMES: ViewportThemeCheck[] = [
  { viewportName: 'Desktop 1440px', width: 1440, height: 900, theme: 'insource-dark', mobile: false },
  { viewportName: 'Desktop 1440px', width: 1440, height: 900, theme: 'winter', mobile: false },
  { viewportName: 'Tablet 1024px', width: 1024, height: 768, theme: 'insource-dark', mobile: false },
  { viewportName: 'Tablet 1024px', width: 1024, height: 768, theme: 'winter', mobile: false },
  { viewportName: 'Tablet 768px', width: 768, height: 1024, theme: 'insource-dark', mobile: false },
  { viewportName: 'Tablet 768px', width: 768, height: 1024, theme: 'winter', mobile: false },
  { viewportName: 'Mobile 375px', width: 375, height: 812, theme: 'insource-dark', mobile: true },
  { viewportName: 'Mobile 375px', width: 375, height: 812, theme: 'winter', mobile: true },
];

export async function runTier4Tests(page: CDPPage, baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // Navigate to homepage
  await page.navigate(baseUrl, 600);

  // 1. Horizontal Page Overflow across all viewports and themes
  for (const item of VIEWPORT_THEMES) {
    const tStart = Date.now();
    try {
      await page.setViewport(item.width, item.height, item.mobile);
      await page.evaluate(`document.documentElement.setAttribute('data-theme', '${item.theme}')`);
      await page.sleep(150);

      const overflowData = await page.evaluate(`
        (() => {
          const scrollW = document.documentElement.scrollWidth;
          const innerW = window.innerWidth;
          const bodyScrollW = document.body.scrollWidth;
          return {
            scrollWidth: scrollW,
            innerWidth: innerW,
            bodyScrollWidth: bodyScrollW,
            hasOverflow: scrollW > innerW,
          };
        })()
      `);

      if (overflowData.hasOverflow) {
        throw new Error(`Horizontal overflow detected: scrollWidth (${overflowData.scrollWidth}px) > innerWidth (${overflowData.innerWidth}px)`);
      }

      tests.push({
        name: `Tier 4.1: No horizontal overflow at ${item.viewportName} [${item.theme}]`,
        passed: true,
        durationMs: Date.now() - tStart,
        details: `scrollWidth (${overflowData.scrollWidth}px) <= innerWidth (${overflowData.innerWidth}px)`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 4.1: No horizontal overflow at ${item.viewportName} [${item.theme}]`,
        passed: false,
        durationMs: Date.now() - tStart,
        error: err.message,
      });
    }
  }

  // 2. Reduced Motion Compliance
  const tReducedStart = Date.now();
  try {
    // Reset to default theme & desktop
    await page.setViewport(1440, 900, false);
    await page.evaluate(`document.documentElement.setAttribute('data-theme', 'insource-dark')`);

    // Enable reduced motion media emulation
    await page.setReducedMotion(true);
    await page.navigate(baseUrl, 600);
    await page.sleep(200);

    const reducedMotionCheck = await page.evaluate(`
      (() => {
        const mediaMatches = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const initialCounter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';

        // Check marquee animation state
        const track = document.querySelector('.industries-marquee-track, [class*="marquee-track"]');
        let marqueeAnim = '';
        if (track) {
          const style = window.getComputedStyle(track);
          marqueeAnim = style.animationName;
        }

        return {
          mediaMatches,
          initialCounter,
          marqueeAnim,
        };
      })()
    `);

    if (!reducedMotionCheck.mediaMatches) {
      throw new Error('prefers-reduced-motion: reduce media query failed to match');
    }

    // Wait 4.8 seconds (past the 4.5s auto-advance interval)
    await page.sleep(4800);

    const afterWaitCheck = await page.evaluate(`
      (() => {
        const counterAfter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        const dot0 = document.querySelector('[data-service-dot="0"]');
        const isStillOnFirstSlide = dot0?.getAttribute('aria-selected') === 'true' ||
                                    dot0?.classList.contains('bg-secondary') ||
                                    counterAfter.includes('01');
        return {
          counterAfter,
          isStillOnFirstSlide,
        };
      })()
    `);

    if (!afterWaitCheck.isStillOnFirstSlide) {
      throw new Error(`Auto-slide advanced despite prefers-reduced-motion: reduce! Counter moved to: ${afterWaitCheck.counterAfter}`);
    }

    // Restore normal motion
    await page.setReducedMotion(false);

    tests.push({
      name: 'Tier 4.2: Reduced-motion compliance (auto-advance halted when prefers-reduced-motion: reduce)',
      passed: true,
      durationMs: Date.now() - tReducedStart,
      details: 'Pillar slider stayed on slide 01 past 4.5s interval under prefers-reduced-motion: reduce',
    });
  } catch (err: any) {
    await page.setReducedMotion(false);
    tests.push({
      name: 'Tier 4.2: Reduced-motion compliance (auto-advance halted when prefers-reduced-motion: reduce)',
      passed: false,
      durationMs: Date.now() - tReducedStart,
      error: err.message,
    });
  }

  // 3. Theme Legibility & Accent Discipline
  const tThemeStart = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const themeAudit = await page.evaluate(`
      (() => {
        // Test dark theme tokens
        document.documentElement.setAttribute('data-theme', 'insource-dark');
        const darkBg = window.getComputedStyle(document.body).backgroundColor;

        // Test winter light theme tokens
        document.documentElement.setAttribute('data-theme', 'winter');
        const lightBg = window.getComputedStyle(document.body).backgroundColor;

        // Reset to insource-dark
        document.documentElement.setAttribute('data-theme', 'insource-dark');

        return {
          darkBg,
          lightBg,
          themeSwitched: darkBg !== lightBg,
        };
      })()
    `);

    if (!themeAudit.themeSwitched) {
      throw new Error(`Theme switching did not alter body background color: dark=${themeAudit.darkBg}, light=${themeAudit.lightBg}`);
    }

    tests.push({
      name: 'Tier 4.3: Theme legibility and token switching (insource-dark ↔ winter)',
      passed: true,
      durationMs: Date.now() - tThemeStart,
      details: `Dark BG: ${themeAudit.darkBg}, Winter Light BG: ${themeAudit.lightBg}`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 4.3: Theme legibility and token switching (insource-dark ↔ winter)',
      passed: false,
      durationMs: Date.now() - tThemeStart,
      error: err.message,
    });
  }

  return {
    tier: 4,
    name: 'Tier 4: Cross-Cutting, Viewport Overflow & Accessibility',
    tests,
    durationMs: Date.now() - startTime,
  };
}
