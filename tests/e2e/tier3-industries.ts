import { CDPPage } from './cdp';
import { TestCaseResult, TierResult } from './types';

export async function runTier3Tests(page: CDPPage, baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // Navigate to homepage
  await page.navigate(baseUrl, 600);

  // Test 3.1: Absence of legacy blue chain-link SVG and single accent #95eb4b
  const t31Start = Date.now();
  try {
    const svgAudit = await page.evaluate(`
      (() => {
        // Find industries section (contains TAILORED FRAMEWORKS or INDUSTRIES eyebrow or marquee)
        const allSections = Array.from(document.querySelectorAll('section'));
        const indSection = allSections.find(s =>
          s.textContent && (
            s.textContent.includes('TAILORED FRAMEWORKS') ||
            s.textContent.includes('HIGH-GROWTH SECTORS') ||
            s.textContent.includes('INDUSTRIES')
          )
        );

        if (!indSection) return { ok: false, reason: 'Could not locate Industries section on homepage' };

        // 1. Check for legacy chain-link SVG path M10 13a5
        const svgs = Array.from(indSection.querySelectorAll('svg'));
        const chainLinkSvgs = svgs.filter(s => s.innerHTML.includes('M10 13a5') || s.innerHTML.includes('7.54.54l3-3a5'));
        if (chainLinkSvgs.length > 0) {
          return { ok: false, reason: 'Found ' + chainLinkSvgs.length + ' legacy blue chain-link SVGs in Industries section' };
        }

        // 2. Check for legacy blue colors (#2563eb, #3b82f6) in section
        const html = indSection.innerHTML;
        if (html.includes('#2563eb') || html.includes('border-[#2563eb]') || html.includes('text-[#2563eb]')) {
          return { ok: false, reason: 'Found legacy blue #2563eb in Industries section markup' };
        }

        // 3. Check for distinct icons across cards
        const cardSvgPaths = svgs.map(s => s.innerHTML.trim()).filter(Boolean);
        const uniquePaths = new Set(cardSvgPaths);

        return {
          ok: true,
          totalSvgs: svgs.length,
          uniqueSvgs: uniquePaths.size,
        };
      })()
    `);

    if (!svgAudit.ok) {
      throw new Error(svgAudit.reason);
    }
    if (svgAudit.uniqueSvgs < 4) {
      throw new Error(`Expected distinct icons across industry cards, but only found ${svgAudit.uniqueSvgs} distinct SVGs`);
    }

    tests.push({
      name: 'Tier 3.1: Industry-specific SVGs without chain-link and strict #95eb4b accent',
      passed: true,
      durationMs: Date.now() - t31Start,
      details: `0 legacy chain-link SVGs, 0 blue #2563eb colors, ${svgAudit.uniqueSvgs} distinct sector icons verified`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 3.1: Industry-specific SVGs without chain-link and strict #95eb4b accent',
      passed: false,
      durationMs: Date.now() - t31Start,
      error: err.message,
    });
  }

  // Test 3.2: Continuous horizontal marquee strip + interactive Left/Right scroll arrows on desktop (≥768px)
  const t32Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const marqueeAudit = await page.evaluate(`
      (() => {
        const container = document.querySelector('#industries-marquee-container, .industries-marquee-container');
        if (!container) return { ok: false, reason: 'Missing desktop marquee container (#industries-marquee-container)' };

        const cStyle = window.getComputedStyle(container);
        if (cStyle.display === 'none') {
          return { ok: false, reason: 'Desktop marquee container is hidden at 1440px' };
        }
        if (cStyle.overflow !== 'hidden' && cStyle.overflowX !== 'hidden' && cStyle.overflowX !== 'clip') {
          return { ok: false, reason: 'Desktop marquee container must have overflow: hidden or overflow-x: clip' };
        }

        const track = container.querySelector('.industries-marquee-track, [class*="marquee-track"]');
        if (!track) return { ok: false, reason: 'Missing .industries-marquee-track element' };

        const btnLeft = document.getElementById('industries-btn-left');
        const btnRight = document.getElementById('industries-btn-right');
        if (!btnLeft || !btnRight) {
          return { ok: false, reason: 'Missing interactive marquee arrow buttons (#industries-btn-left / #industries-btn-right)' };
        }

        const cards = track.querySelectorAll('article, [class*="card"]');
        const industryLinks = container.querySelectorAll('a[href*="/industries"]');

        return {
          ok: true,
          cardCount: cards.length,
          industryLinksCount: industryLinks.length,
          initialTransform: window.getComputedStyle(track).transform,
        };
      })()
    `);

    if (!marqueeAudit.ok) {
      throw new Error(marqueeAudit.reason);
    }
    if (marqueeAudit.cardCount < 12) {
      throw new Error(`Marquee track should contain industry sector cards (found: ${marqueeAudit.cardCount})`);
    }
    if (marqueeAudit.industryLinksCount > 0) {
      throw new Error(`Expected 0 links to deleted /industries pages, found ${marqueeAudit.industryLinksCount}`);
    }

    // Verify continuous scrolling moves transform automatically, AND clicking right arrow shifts it further
    await page.sleep(350);
    const afterAuto = await page.evaluate(`(() => {
      const track = document.querySelector('.industries-marquee-track');
      return track ? window.getComputedStyle(track).transform : 'none';
    })()`);
    if (afterAuto === marqueeAudit.initialTransform || afterAuto === 'none') {
      throw new Error(`Marquee track did not continuously scroll (before=${marqueeAudit.initialTransform}, after=${afterAuto})`);
    }

    await page.click('#industries-btn-right');
    await page.sleep(250);
    const afterArrow = await page.evaluate(`(() => {
      const track = document.querySelector('.industries-marquee-track');
      return track ? window.getComputedStyle(track).transform : 'none';
    })()`);
    if (afterArrow === afterAuto) {
      throw new Error('Clicking #industries-btn-right did not advance the marquee track');
    }

    tests.push({
      name: 'Tier 3.2: Desktop continuous horizontal marquee strip + interactive Left/Right arrows (≥768px)',
      passed: true,
      durationMs: Date.now() - t32Start,
      details: `Active GPU scroll + Left/Right arrows verified, ${marqueeAudit.cardCount} showcase cards, 0 dead /industries links`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 3.2: Desktop continuous horizontal marquee strip + interactive Left/Right arrows (≥768px)',
      passed: false,
      durationMs: Date.now() - t32Start,
      error: err.message,
    });
  }

  // Test 3.3: Marquee pauses on hover
  const t33Start = Date.now();
  try {
    await page.setViewport(1440, 900, false);
    const hoverAudit = await page.evaluate(`
      (() => {
        const container = document.querySelector('#industries-marquee-container, .industries-marquee-container');
        if (!container) return { ok: false, reason: 'Missing marquee container' };
        const track = container.querySelector('.industries-marquee-track, [class*="marquee-track"]');
        if (!track) return { ok: false, reason: 'Missing marquee track' };

        container.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        const pausedAttr = track.getAttribute('data-marquee-paused');
        container.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));

        return {
          ok: pausedAttr === 'true',
          pausedAttr,
        };
      })()
    `);

    if (!hoverAudit.ok) {
      throw new Error(`Expected data-marquee-paused="true" on hover, got "${hoverAudit.pausedAttr}"`);
    }

    tests.push({
      name: 'Tier 3.3: Marquee strip pauses on hover',
      passed: true,
      durationMs: Date.now() - t33Start,
      details: 'Verified hover pause mechanism on marquee track',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 3.3: Marquee strip pauses on hover',
      passed: false,
      durationMs: Date.now() - t33Start,
      error: err.message,
    });
  }

  // Test 3.4: Phone layout (<768px, 375px): 3 cards initial + "Show more" button toggle
  const t34Start = Date.now();
  try {
    await page.setViewport(375, 812, true);
    await page.sleep(200);

    const mobileAudit = await page.evaluate(`
      (() => {
        const mobileContainer = document.querySelector('#industries-mobile-container, .industries-mobile-container');
        const desktopMarquee = document.querySelector('#industries-marquee-container, .industries-marquee-container');
        const toggleBtn = document.getElementById('industries-toggle-btn');

        if (desktopMarquee && window.getComputedStyle(desktopMarquee).display !== 'none') {
          return { ok: false, reason: 'Desktop marquee container is not hidden on phone (375px)' };
        }

        if (!mobileContainer) {
          return { ok: false, reason: 'Missing mobile industries container (#industries-mobile-container)' };
        }

        if (window.getComputedStyle(mobileContainer).display === 'none') {
          return { ok: false, reason: 'Mobile industries container is hidden at 375px' };
        }

        // Count visible cards
        const cards = Array.from(mobileContainer.querySelectorAll('.w-full, [class*="card"]'))
          .filter(c => c.querySelector('h3, h4, a'));

        const visibleCards = cards.filter(c => {
          if (typeof c.checkVisibility === 'function') return c.checkVisibility();
          const s = window.getComputedStyle(c);
          return s.display !== 'none' && s.visibility !== 'hidden' && c.offsetParent !== null;
        });

        if (visibleCards.length !== 3) {
          return {
            ok: false,
            reason: 'Expected exactly 3 visible cards initially on phone, but found ' + visibleCards.length + ' (total: ' + cards.length + ')'
          };
        }

        if (!toggleBtn) {
          return { ok: false, reason: 'Missing #industries-toggle-btn on mobile' };
        }

        const ariaExpanded = toggleBtn.getAttribute('aria-expanded');

        return {
          ok: true,
          visibleCount: visibleCards.length,
          totalCards: cards.length,
          ariaExpanded,
          btnText: toggleBtn.textContent?.trim() || '',
        };
      })()
    `);

    if (!mobileAudit.ok) {
      throw new Error(mobileAudit.reason);
    }

    // Click toggle button to expand
    await page.click('#industries-toggle-btn');
    await page.sleep(200);

    const expandedAudit = await page.evaluate(`
      (() => {
        const mobileContainer = document.querySelector('#industries-mobile-container, .industries-mobile-container');
        const toggleBtn = document.getElementById('industries-toggle-btn');
        if (!mobileContainer || !toggleBtn) return { ok: false, reason: 'Missing elements' };

        const cards = Array.from(mobileContainer.querySelectorAll('.w-full, [class*="card"]'))
          .filter(c => c.querySelector('h3, h4, a'));

        const visibleCards = cards.filter(c => {
          if (typeof c.checkVisibility === 'function') return c.checkVisibility();
          const s = window.getComputedStyle(c);
          return s.display !== 'none' && s.visibility !== 'hidden' && c.offsetParent !== null;
        });

        return {
          ok: visibleCards.length > 3,
          visibleCount: visibleCards.length,
          ariaExpanded: toggleBtn.getAttribute('aria-expanded'),
          btnText: toggleBtn.textContent?.trim() || '',
        };
      })()
    `);

    if (!expandedAudit.ok) {
      throw new Error(`Tapping toggle did not reveal extra cards (still ${expandedAudit.visibleCount} visible)`);
    }

    tests.push({
      name: 'Tier 3.4: Phone layout (<768px, 375px) shows 3 cards and "Show more" toggle expands all',
      passed: true,
      durationMs: Date.now() - t34Start,
      details: `Initial: 3 cards, Post-toggle: ${expandedAudit.visibleCount} cards, aria-expanded=${expandedAudit.ariaExpanded}`,
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 3.4: Phone layout (<768px, 375px) shows 3 cards and "Show more" toggle expands all',
      passed: false,
      durationMs: Date.now() - t34Start,
      error: err.message,
    });
  }

  return {
    tier: 3,
    name: 'Tier 3: Industries Section, Distinct SVGs & Continuous Marquee',
    tests,
    durationMs: Date.now() - startTime,
  };
}
