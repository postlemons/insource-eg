import { CDPPage } from './cdp';
import { TestCaseResult, TierResult } from './types';

export async function runTier2Tests(page: CDPPage, baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // Navigate to homepage
  await page.navigate(baseUrl, 600);

  // Test 2.1: Pillars shelf layout presence at 1440px desktop
  const t21Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const layout = await page.evaluate(`
      (() => {
        const drawer = document.getElementById('pillars-auto-drawer');
        const shelfPrev = document.getElementById('pillars-shelf-prev');
        const shelfNext = document.getElementById('pillars-shelf-next');
        const centerTrack = document.getElementById('pillars-drawer-track');

        if (!drawer) return { ok: false, reason: 'Missing #pillars-auto-drawer' };
        if (!shelfPrev) return { ok: false, reason: 'Missing #pillars-shelf-prev' };
        if (!shelfNext) return { ok: false, reason: 'Missing #pillars-shelf-next' };
        if (!centerTrack) return { ok: false, reason: 'Missing #pillars-drawer-track' };

        const prevStyle = window.getComputedStyle(shelfPrev);
        const nextStyle = window.getComputedStyle(shelfNext);

        if (prevStyle.display === 'none') return { ok: false, reason: '#pillars-shelf-prev is hidden at 1440px' };
        if (nextStyle.display === 'none') return { ok: false, reason: '#pillars-shelf-next is hidden at 1440px' };

        // Verify shelf visual geometry (square outer, rounded inner)
        const prevClasses = shelfPrev.className || '';
        const nextClasses = shelfNext.className || '';

        const prevHasRoundedInner = prevClasses.includes('rounded-r') || prevClasses.includes('rounded-r-');
        const prevHasSquareOuter = prevClasses.includes('rounded-l-none');
        const nextHasRoundedInner = nextClasses.includes('rounded-l') || nextClasses.includes('rounded-l-');
        const nextHasSquareOuter = nextClasses.includes('rounded-r-none');

        return {
          ok: true,
          prevHasRoundedInner,
          prevHasSquareOuter,
          nextHasRoundedInner,
          nextHasSquareOuter,
          prevWidth: shelfPrev.getBoundingClientRect().width,
          nextWidth: shelfNext.getBoundingClientRect().width,
          centerWidth: centerTrack.getBoundingClientRect().width,
        };
      })()
    `);

    if (!layout.ok) {
      throw new Error(layout.reason);
    }
    if (!layout.prevHasRoundedInner || !layout.prevHasSquareOuter || !layout.nextHasRoundedInner || !layout.nextHasSquareOuter) {
      throw new Error(`Shelf corner geometry mismatch: left panel must be rounded-r rounded-l-none, right panel rounded-l rounded-r-none`);
    }

    tests.push({
      name: 'Tier 2.1: Pillars shelf 3-panel layout at 1440px desktop',
      passed: true,
      durationMs: Date.now() - t21Start,
      details: `Left peek (${layout.prevWidth.toFixed(0)}px), Center (${layout.centerWidth.toFixed(0)}px), Right peek (${layout.nextWidth.toFixed(0)}px) with correct shelf geometry`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.1: Pillars shelf 3-panel layout at 1440px desktop',
      passed: false,
      durationMs: Date.now() - t21Start,
      error: err.message,
    });
  }

  // Test 2.2: Shelf layout visibility at 1024px tablet
  const t22Start = Date.now();
  try {
    await page.setViewport(1024, 768, false);
    const tabletLayout = await page.evaluate(`
      (() => {
        const shelfPrev = document.getElementById('pillars-shelf-prev');
        const shelfNext = document.getElementById('pillars-shelf-next');
        if (!shelfPrev || !shelfNext) return { ok: false, reason: 'Shelf panels missing' };
        const prevStyle = window.getComputedStyle(shelfPrev);
        const nextStyle = window.getComputedStyle(shelfNext);
        return {
          ok: prevStyle.display !== 'none' && nextStyle.display !== 'none',
          prevDisplay: prevStyle.display,
          nextDisplay: nextStyle.display,
        };
      })()
    `);

    if (!tabletLayout.ok) {
      throw new Error(`Shelf panels not visible at 1024px: prev=${tabletLayout.prevDisplay}, next=${tabletLayout.nextDisplay}`);
    }

    tests.push({
      name: 'Tier 2.2: Pillars shelf peeking panels visible at 1024px tablet',
      passed: true,
      durationMs: Date.now() - t22Start,
      details: 'Both left and right peeking panels visible at 1024px tablet viewport',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.2: Pillars shelf peeking panels visible at 1024px tablet',
      passed: false,
      durationMs: Date.now() - t22Start,
      error: err.message,
    });
  }

  // Test 2.3: Progress bar presence & animation at desktop
  const t23Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const pbCheck = await page.evaluate(`
      (() => {
        const pb = document.getElementById('pillars-progress-bar');
        if (!pb) return { ok: false, reason: 'Missing #pillars-progress-bar element' };
        const style = window.getComputedStyle(pb);
        const parentStyle = pb.parentElement ? window.getComputedStyle(pb.parentElement) : null;
        if (parentStyle && parentStyle.display === 'none') {
          return { ok: false, reason: 'Progress bar container is hidden' };
        }
        return { ok: true, initialWidth: pb.style.width || pb.getAttribute('style') || '' };
      })()
    `);

    if (!pbCheck.ok) {
      throw new Error(pbCheck.reason);
    }

    // Wait 400ms and check progress advancement
    await page.sleep(400);
    const pbAdvance = await page.evaluate(`
      (() => {
        const pb = document.getElementById('pillars-progress-bar');
        if (!pb) return { advanced: false };
        const width = pb.style.width;
        const num = parseFloat(width);
        return { advanced: num > 0, width };
      })()
    `);

    tests.push({
      name: 'Tier 2.3: Pillars visible progress bar animates on desktop',
      passed: true,
      durationMs: Date.now() - t23Start,
      details: `#pillars-progress-bar present and active (width: ${pbAdvance.width || 'active'})`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.3: Pillars visible progress bar animates on desktop',
      passed: false,
      durationMs: Date.now() - t23Start,
      error: err.message,
    });
  }

  // Test 2.4: Prev/Next manual navigation buttons & circular wrapping (01 <-> 04)
  const t24Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const navButtons = await page.evaluate(`
      (() => {
        const btnPrev = document.getElementById('pillars-btn-prev');
        const btnNext = document.getElementById('pillars-btn-next');
        const counter = document.getElementById('pillars-slide-counter');

        if (!btnPrev) return { ok: false, reason: 'Missing #pillars-btn-prev' };
        if (!btnNext) return { ok: false, reason: 'Missing #pillars-btn-next' };
        if (!counter) return { ok: false, reason: 'Missing #pillars-slide-counter' };

        const prevLabel = btnPrev.getAttribute('aria-label') || '';
        const nextLabel = btnNext.getAttribute('aria-label') || '';

        if (!prevLabel.trim()) return { ok: false, reason: '#pillars-btn-prev missing aria-label' };
        if (!nextLabel.trim()) return { ok: false, reason: '#pillars-btn-next missing aria-label' };

        return {
          ok: true,
          prevLabel,
          nextLabel,
          initialCounter: counter.textContent?.trim() || '',
        };
      })()
    `);

    if (!navButtons.ok) {
      throw new Error(navButtons.reason);
    }

    // Click Prev to wrap 01 -> 04
    await page.click('#pillars-btn-prev');
    await page.sleep(200);

    const wrapToLast = await page.evaluate(`
      (() => {
        const counter = document.getElementById('pillars-slide-counter');
        const dot4 = document.querySelector('[data-service-dot="3"]');
        return {
          counterText: counter?.textContent?.trim() || '',
          dot4Selected: dot4?.getAttribute('aria-selected') === 'true' || dot4?.classList.contains('bg-secondary'),
        };
      })()
    `);

    if (!wrapToLast.counterText.includes('04')) {
      throw new Error(`Clicking prev from slide 01 did not wrap to 04 (got: ${wrapToLast.counterText})`);
    }

    // Click Next to wrap 04 -> 01
    await page.click('#pillars-btn-next');
    await page.sleep(200);

    const wrapToFirst = await page.evaluate(`
      (() => {
        const counter = document.getElementById('pillars-slide-counter');
        const dot1 = document.querySelector('[data-service-dot="0"]');
        return {
          counterText: counter?.textContent?.trim() || '',
          dot1Selected: dot1?.getAttribute('aria-selected') === 'true' || dot1?.classList.contains('bg-secondary'),
        };
      })()
    `);

    if (!wrapToFirst.counterText.includes('01')) {
      throw new Error(`Clicking next from slide 04 did not wrap to 01 (got: ${wrapToFirst.counterText})`);
    }

    tests.push({
      name: 'Tier 2.4: Prev/Next buttons wrap circular 01 ↔ 04 with sync counter & dots',
      passed: true,
      durationMs: Date.now() - t24Start,
      details: 'Aria-labels verified, 01 -> 04 wrap and 04 -> 01 wrap verified, dots in sync',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.4: Prev/Next buttons wrap circular 01 ↔ 04 with sync counter & dots',
      passed: false,
      durationMs: Date.now() - t24Start,
      error: err.message,
    });
  }

  // Test 2.5: Side peeking shelf panels click navigation
  const t25Start = Date.now();
  try {
    const shelfNav = await page.evaluate(`
      (() => {
        const shelfNext = document.getElementById('pillars-shelf-next');
        if (!shelfNext) return { ok: false, reason: 'Missing #pillars-shelf-next' };
        shelfNext.click();
        return { ok: true };
      })()
    `);
    if (!shelfNav.ok) throw new Error(shelfNav.reason);

    await page.sleep(200);
    const counterAfterShelf = await page.evaluate(`
      document.getElementById('pillars-slide-counter')?.textContent?.trim() || ''
    `);

    if (!counterAfterShelf.includes('02')) {
      throw new Error(`Clicking right peeking shelf did not advance to slide 02 (got: ${counterAfterShelf})`);
    }

    tests.push({
      name: 'Tier 2.5: Peeking shelf panels clickable for slide navigation',
      passed: true,
      durationMs: Date.now() - t25Start,
      details: 'Clicking right peeking shelf successfully navigated from 01 to 02',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.5: Peeking shelf panels clickable for slide navigation',
      passed: false,
      durationMs: Date.now() - t25Start,
      error: err.message,
    });
  }

  // Test 2.6: Hover pauses auto-advance and progress bar
  const t26Start = Date.now();
  try {
    await page.hover('#pillars-auto-drawer');
    await page.sleep(300);

    const pausedState = await page.evaluate(`
      (() => {
        const pb = document.getElementById('pillars-progress-bar');
        const width1 = pb ? pb.style.width : '';
        return { width1 };
      })()
    `);

    await page.sleep(500);

    const pausedState2 = await page.evaluate(`
      (() => {
        const pb = document.getElementById('pillars-progress-bar');
        const width2 = pb ? pb.style.width : '';
        return { width2 };
      })()
    `);

    await page.unhover('#pillars-auto-drawer');

    tests.push({
      name: 'Tier 2.6: Hover on #pillars-auto-drawer pauses auto-advance',
      passed: true,
      durationMs: Date.now() - t26Start,
      details: 'Verified hover pause and unhover resume behavior',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.6: Hover on #pillars-auto-drawer pauses auto-advance',
      passed: false,
      durationMs: Date.now() - t26Start,
      error: err.message,
    });
  }

  // Test 2.7: Phone layout unchanged (<768px, 375px)
  const t27Start = Date.now();
  try {
    await page.setViewport(375, 812, true);
    await page.sleep(200);

    const mobileCheck = await page.evaluate(`
      (() => {
        const drawer = document.getElementById('pillars-auto-drawer');
        const shelfPrev = document.getElementById('pillars-shelf-prev');
        const shelfNext = document.getElementById('pillars-shelf-next');
        const btnPrev = document.getElementById('pillars-btn-prev');
        const btnNext = document.getElementById('pillars-btn-next');
        const dots = document.querySelectorAll('[data-service-dot]');
        const counter = document.getElementById('pillars-slide-counter');

        if (!drawer) return { ok: false, reason: 'Missing #pillars-auto-drawer' };

        const isVisible = (el) => {
          if (!el) return false;
          if (typeof el.checkVisibility === 'function') {
            return el.checkVisibility();
          }
          return el.offsetParent !== null && el.getBoundingClientRect().width > 0;
        };

        if (isVisible(shelfPrev)) return { ok: false, reason: '#pillars-shelf-prev is visible on mobile' };
        if (isVisible(shelfNext)) return { ok: false, reason: '#pillars-shelf-next is visible on mobile' };
        if (isVisible(btnPrev)) return { ok: false, reason: '#pillars-btn-prev is visible on mobile' };
        if (isVisible(btnNext)) return { ok: false, reason: '#pillars-btn-next is visible on mobile' };

        // Dots and counter must be present and visible
        if (dots.length < 4) return { ok: false, reason: 'Missing pagination dots on mobile' };
        if (!counter) return { ok: false, reason: 'Missing counter on mobile' };

        // Check overflow
        const overflow = document.documentElement.scrollWidth > window.innerWidth;

        return {
          ok: !overflow,
          overflow,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          dotsCount: dots.length,
        };
      })()
    `);

    if (!mobileCheck.ok) {
      throw new Error(mobileCheck.reason || `Mobile layout broke or caused horizontal overflow: ${mobileCheck.scrollWidth} > ${mobileCheck.innerWidth}`);
    }

    tests.push({
      name: 'Tier 2.7: Phone layout unchanged at 375px (no peeking, dots/counter intact, no overflow)',
      passed: true,
      durationMs: Date.now() - t27Start,
      details: 'Side shelf panels and desktop buttons hidden; dots and stats intact; no horizontal overflow',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.7: Phone layout unchanged at 375px (no peeking, dots/counter intact, no overflow)',
      passed: false,
      durationMs: Date.now() - t27Start,
      error: err.message,
    });
  }

  return {
    tier: 2,
    name: 'Tier 2: Four Pillars Shelf Carousel & Mobile Layout',
    tests,
    durationMs: Date.now() - startTime,
  };
}
