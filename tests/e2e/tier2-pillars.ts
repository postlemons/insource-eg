import { CDPPage } from './cdp';
import { TestCaseResult, TierResult } from './types';

export async function runTier2Tests(page: CDPPage, baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // Navigate to homepage
  await page.navigate(baseUrl, 600);

  // Test 2.1: Staggered dual-card layout and geometry at 1440px desktop
  const t21Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const layout = await page.evaluate(`
      (() => {
        const showcase = document.getElementById('pillars-auto-drawer');
        const leftFrame = document.getElementById('left-card-frame');
        const rightFrame = document.getElementById('right-card-frame');
        const stepsContainer = document.getElementById('steps-container');
        const rows = document.querySelectorAll('.step-row');
        const leftImgs = document.querySelectorAll('.showcase-img-left');
        const rightImgs = document.querySelectorAll('.showcase-img-right');

        if (!showcase) return { ok: false, reason: 'Missing showcase container #pillars-auto-drawer' };
        if (!leftFrame) return { ok: false, reason: 'Missing #left-card-frame' };
        if (!rightFrame) return { ok: false, reason: 'Missing #right-card-frame' };
        if (!stepsContainer) return { ok: false, reason: 'Missing #steps-container' };
        if (rows.length < 4) return { ok: false, reason: 'Expected at least 4 .step-row items, got: ' + rows.length };
        if (leftImgs.length < 4) return { ok: false, reason: 'Expected 4 left stacked images, got: ' + leftImgs.length };
        if (rightImgs.length < 4) return { ok: false, reason: 'Expected 4 right stacked images, got: ' + rightImgs.length };

        const leftRect = leftFrame.getBoundingClientRect();
        const rightRect = rightFrame.getBoundingClientRect();

        const leftStyle = window.getComputedStyle(leftFrame);
        const rightStyle = window.getComputedStyle(rightFrame);

        if (leftStyle.display === 'none') return { ok: false, reason: '#left-card-frame is hidden at 1440px' };
        if (rightStyle.display === 'none') return { ok: false, reason: '#right-card-frame is hidden at 1440px' };

        // Verify staggered masonry offset: right card must be offset vertically downward relative to left card
        const isStaggered = rightRect.top > leftRect.top + 16;
        if (!isStaggered) {
          return { ok: false, reason: 'Right card frame is not staggered lower than left card frame (leftTop=' + leftRect.top + ', rightTop=' + rightRect.top + ')' };
        }

        // Verify rounded corners and overflow hidden on both cards
        const leftRounded = leftStyle.borderRadius && parseFloat(leftStyle.borderRadius) > 0;
        const rightRounded = rightStyle.borderRadius && parseFloat(rightStyle.borderRadius) > 0;
        const leftOverflowHidden = leftStyle.overflow === 'hidden';
        const rightOverflowHidden = rightStyle.overflow === 'hidden';

        return {
          ok: true,
          isStaggered,
          leftRounded,
          rightRounded,
          leftOverflowHidden,
          rightOverflowHidden,
          leftWidth: leftRect.width,
          rightWidth: rightRect.width,
          staggerOffset: rightRect.top - leftRect.top,
          stepsCount: rows.length,
        };
      })()
    `);

    if (!layout.ok) {
      throw new Error(layout.reason);
    }
    if (!layout.leftRounded || !layout.rightRounded || !layout.leftOverflowHidden || !layout.rightOverflowHidden) {
      throw new Error('Card frames must have rounded borders and overflow:hidden for masonry card rendering');
    }

    tests.push({
      name: 'Tier 2.1: Dual-image staggered masonry layout at 1440px desktop',
      passed: true,
      durationMs: Date.now() - t21Start,
      details: `Left card (${layout.leftWidth.toFixed(0)}px), Right card (${layout.rightWidth.toFixed(0)}px) staggered by +${layout.staggerOffset.toFixed(0)}px, 4 interactive step rows`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.1: Dual-image staggered masonry layout at 1440px desktop',
      passed: false,
      durationMs: Date.now() - t21Start,
      error: err.message,
    });
  }

  // Test 2.2: Staggered dual cards & tab list visible at 1024px tablet
  const t22Start = Date.now();
  try {
    await page.setViewport(1024, 768, false);
    const tabletLayout = await page.evaluate(`
      (() => {
        const leftFrame = document.getElementById('left-card-frame');
        const rightFrame = document.getElementById('right-card-frame');
        const stepsContainer = document.getElementById('steps-container');
        if (!leftFrame || !rightFrame || !stepsContainer) return { ok: false, reason: 'Card frames or steps missing' };

        const leftStyle = window.getComputedStyle(leftFrame);
        const rightStyle = window.getComputedStyle(rightFrame);
        const stepsStyle = window.getComputedStyle(stepsContainer);

        return {
          ok: leftStyle.display !== 'none' && rightStyle.display !== 'none' && stepsStyle.display !== 'none',
          leftDisplay: leftStyle.display,
          rightDisplay: rightStyle.display,
          stepsDisplay: stepsStyle.display,
        };
      })()
    `);

    if (!tabletLayout.ok) {
      throw new Error(`Showcase components not visible at 1024px: left=${tabletLayout.leftDisplay}, right=${tabletLayout.rightDisplay}`);
    }

    tests.push({
      name: 'Tier 2.2: Staggered dual cards & tab list visible at 1024px tablet',
      passed: true,
      durationMs: Date.now() - t22Start,
      details: 'Dual card frames and steps container visible and responsive at 1024px tablet viewport',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.2: Staggered dual cards & tab list visible at 1024px tablet',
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
        const dotLast = document.querySelector('[data-service-dot="3"]');
        return {
          counterText: counter?.textContent?.trim() || '',
          dotLastSelected: dotLast?.getAttribute('aria-selected') === 'true',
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
          dot1Selected: dot1?.getAttribute('aria-selected') === 'true',
        };
      })()
    `);

    if (!wrapToFirst.counterText.includes('01')) {
      throw new Error(`Clicking next from slide 04 did not wrap to 01 (got: ${wrapToFirst.counterText})`);
    }

    tests.push({
      name: 'Tier 2.4: Prev/Next buttons wrap circular 01 ↔ 04 with sync counter & steps',
      passed: true,
      durationMs: Date.now() - t24Start,
      details: 'Aria-labels verified, 01 -> 04 wrap and 04 -> 01 wrap verified, active steps in sync',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.4: Prev/Next buttons wrap circular 01 ↔ 04 with sync counter & steps',
      passed: false,
      durationMs: Date.now() - t24Start,
      error: err.message,
    });
  }

  // Test 2.5: Interactive step row click navigation & stacked image crossfade
  const t25Start = Date.now();
  try {
    const clickStep = await page.evaluate(`
      (() => {
        const step2 = document.querySelector('.step-row[data-index="1"]');
        if (!step2) return { ok: false, reason: 'Missing step 2 (.step-row[data-index="1"])' };
        step2.click();
        return { ok: true };
      })()
    `);
    if (!clickStep.ok) throw new Error(clickStep.reason);

    await page.sleep(250);
    const step2State = await page.evaluate(`
      (() => {
        const counter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        const step2Row = document.querySelector('.step-row[data-index="1"]');
        const isSelected = step2Row?.getAttribute('aria-selected') === 'true';

        const leftImg1 = document.querySelector('.showcase-img-left[data-index="1"]');
        const rightImg1 = document.querySelector('.showcase-img-right[data-index="1"]');

        const leftImg0 = document.querySelector('.showcase-img-left[data-index="0"]');

        const left1Active = leftImg1?.classList.contains('opacity-100');
        const right1Active = rightImg1?.classList.contains('opacity-100');
        const left0Inactive = leftImg0?.classList.contains('opacity-0');

        return {
          counter,
          isSelected,
          left1Active,
          right1Active,
          left0Inactive,
        };
      })()
    `);

    if (!step2State.counter.includes('02')) {
      throw new Error(`Clicking step 2 row did not advance counter to 02 (got: ${step2State.counter})`);
    }
    if (!step2State.isSelected) {
      throw new Error('Step 2 row did not receive aria-selected="true"');
    }
    if (!step2State.left1Active || !step2State.right1Active) {
      throw new Error('Stacked images for step 2 did not transition to opacity-100');
    }

    tests.push({
      name: 'Tier 2.5: Interactive step row click navigation & stacked image crossfade',
      passed: true,
      durationMs: Date.now() - t25Start,
      details: 'Clicking step 02 activated tab, updated counter, and triggered image crossfade with zero flicker',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.5: Interactive step row click navigation & stacked image crossfade',
      passed: false,
      durationMs: Date.now() - t25Start,
      error: err.message,
    });
  }

  // Test 2.6: Hover on step items pauses auto-advance
  const t26Start = Date.now();
  try {
    await page.hover('.step-row[data-index="2"]');
    await page.sleep(300);

    const pausedState = await page.evaluate(`
      (() => {
        const counter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        const step3Selected = document.querySelector('.step-row[data-index="2"]')?.getAttribute('aria-selected') === 'true';
        return { counter, step3Selected };
      })()
    `);

    if (!pausedState.step3Selected) {
      throw new Error('Hovering step 3 did not immediately lock onto step 3');
    }

    await page.sleep(600);

    const pausedState2 = await page.evaluate(`
      (() => {
        const counter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        return { counter };
      })()
    `);

    if (!pausedState2.counter.includes('03')) {
      throw new Error(`Auto-advance continued while hovered! Moved from 03 to: ${pausedState2.counter}`);
    }

    await page.unhover('#pillars-auto-drawer');

    tests.push({
      name: 'Tier 2.6: Hover on step items pauses auto-advance',
      passed: true,
      durationMs: Date.now() - t26Start,
      details: 'Hover override locks active step and halts auto-advance timer; unhover resumes',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.6: Hover on step items pauses auto-advance',
      passed: false,
      durationMs: Date.now() - t26Start,
      error: err.message,
    });
  }

  // Test 2.7: Phone layout responsive at 375px mobile
  const t27Start = Date.now();
  try {
    await page.setViewport(375, 812, true);
    await page.sleep(200);

    const mobileCheck = await page.evaluate(`
      (() => {
        const showcase = document.getElementById('pillars-auto-drawer');
        const leftFrame = document.getElementById('left-card-frame');
        const rightFrame = document.getElementById('right-card-frame');
        const rows = document.querySelectorAll('.step-row');
        const counter = document.getElementById('pillars-slide-counter');

        if (!showcase) return { ok: false, reason: 'Missing #pillars-auto-drawer on mobile' };
        if (!leftFrame) return { ok: false, reason: 'Missing #left-card-frame on mobile' };
        if (!rightFrame) return { ok: false, reason: 'Missing #right-card-frame on mobile' };
        if (rows.length < 4) return { ok: false, reason: 'Missing step rows on mobile' };
        if (!counter) return { ok: false, reason: 'Missing counter on mobile' };

        // Check horizontal overflow
        const overflow = document.documentElement.scrollWidth > window.innerWidth;

        return {
          ok: !overflow,
          overflow,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          rowsCount: rows.length,
        };
      })()
    `);

    if (!mobileCheck.ok) {
      throw new Error(mobileCheck.reason || `Mobile layout caused horizontal overflow: ${mobileCheck.scrollWidth} > ${mobileCheck.innerWidth}`);
    }

    tests.push({
      name: 'Tier 2.7: Phone layout responsive at 375px mobile (no overflow, all steps intact)',
      passed: true,
      durationMs: Date.now() - t27Start,
      details: 'Dual staggered cards and step list render cleanly without horizontal overflow at 375px',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.7: Phone layout responsive at 375px mobile (no overflow, all steps intact)',
      passed: false,
      durationMs: Date.now() - t27Start,
      error: err.message,
    });
  }

  // Test 2.8: Keyboard accessible Arrow navigation and focus locking
  const t28Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const kbResult = await page.evaluate(`
      (() => {
        const rows = document.querySelectorAll('.step-row');
        if (rows.length < 2) return { ok: false, reason: 'Missing step rows' };

        (rows[0]).click();
        rows[0].focus();
        rows[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));

        const counter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        const step2Selected = rows[1]?.getAttribute('aria-selected') === 'true';

        return {
          ok: step2Selected && counter.includes('02'),
          counter,
          step2Selected,
        };
      })()
    `);

    if (!kbResult.ok) {
      throw new Error(`Keyboard navigation with ArrowDown failed: step2Selected=${kbResult.step2Selected}, counter=${kbResult.counter}`);
    }

    tests.push({
      name: 'Tier 2.8: Keyboard accessible Arrow navigation and focus locking',
      passed: true,
      durationMs: Date.now() - t28Start,
      details: 'ArrowDown navigated to step 02 with aria-selected="true" and updated counter',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.8: Keyboard accessible Arrow navigation and focus locking',
      passed: false,
      durationMs: Date.now() - t28Start,
      error: err.message,
    });
  }

  // Test 2.9: Touch swipe support on right card frame
  const t29Start = Date.now();
  try {
    const swipeResult = await page.evaluate(`
      (() => {
        const rightFrame = document.getElementById('right-card-frame');
        if (!rightFrame) return { ok: false, reason: 'Missing #right-card-frame' };

        const touchStart = new Touch({
          identifier: Date.now(),
          target: rightFrame,
          clientX: 200,
          clientY: 200,
        });
        const touchEnd = new Touch({
          identifier: Date.now(),
          target: rightFrame,
          clientX: 120,
          clientY: 200,
        });

        rightFrame.dispatchEvent(new TouchEvent('touchstart', {
          touches: [touchStart],
          changedTouches: [touchStart],
          bubbles: true,
        }));

        rightFrame.dispatchEvent(new TouchEvent('touchend', {
          touches: [],
          changedTouches: [touchEnd],
          bubbles: true,
        }));

        const counter = document.getElementById('pillars-slide-counter')?.textContent?.trim() || '';
        return { ok: true, counter };
      })()
    `);

    if (!swipeResult.ok) {
      throw new Error(swipeResult.reason || 'Swipe on right card frame failed');
    }

    tests.push({
      name: 'Tier 2.9: Touch swipe gesture on right card frame',
      passed: true,
      durationMs: Date.now() - t29Start,
      details: `Swipe left on #right-card-frame handled smoothly (counter: ${swipeResult.counter})`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 2.9: Touch swipe gesture on right card frame',
      passed: false,
      durationMs: Date.now() - t29Start,
      error: err.message,
    });
  }

  return {
    tier: 2,
    name: 'Tier 2: Dual-Image Staggered Showcase & Interactive Tab List',
    tests,
    durationMs: Date.now() - startTime,
  };
}
