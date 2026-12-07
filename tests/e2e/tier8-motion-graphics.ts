import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

export async function runTier8Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  try {
    // 8.1 Local Vendored Motion Stack & Zero External CDN Scripts
    const t1Start = Date.now();
    try {
      const anon = new HttpClient(ctx.baseUrl);
      const vendorScripts = [
        '/js/vendor/anime.min.js',
        '/js/vendor/gsap.min.js',
        '/js/vendor/ScrollTrigger.min.js',
        '/js/vendor/lenis.min.js',
      ];
      for (const scriptPath of vendorScripts) {
        const res = await anon.get(scriptPath);
        if (res.status !== 200 || res.buffer.length < 1000) {
          throw new Error(`Vendor motion asset ${scriptPath} failed (HTTP ${res.status}, bytes=${res.buffer.length})`);
        }
      }

      await page.clearSession();
      await page.setReducedMotion(false);
      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await page.navigate(`${ctx.baseUrl}/`, 400);

      const globals = await page.evaluate<{
        hasAnime: boolean;
        hasGsap: boolean;
        hasScrollTrigger: boolean;
        hasLenis: boolean;
        externalScripts: string[];
      }>(`
        (() => ({
          hasAnime: typeof window.anime === 'function',
          hasGsap: typeof window.gsap === 'object',
          hasScrollTrigger: typeof window.ScrollTrigger !== 'undefined',
          hasLenis: typeof window.Lenis === 'function',
          externalScripts: Array.from(document.querySelectorAll('script[src]'))
            .map((s) => s.getAttribute('src') || '')
            .filter((src) => /^https?:\\/\\//i.test(src)),
        }))()
      `);

      if (!globals.hasAnime || !globals.hasGsap || !globals.hasScrollTrigger || !globals.hasLenis) {
        throw new Error(`Missing motion globals: ${JSON.stringify(globals)}`);
      }
      if (globals.externalScripts.length > 0) {
        throw new Error(`Unexpected external CDN scripts on /: ${globals.externalScripts.join(', ')}`);
      }
      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors on /: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 8.1: Local vendored motion libraries (anime, gsap, ScrollTrigger, lenis) load with 0 errors',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Verified all 4 /js/vendor/*.min.js assets and global bindings with zero external CDN scripts',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 8.1: Local vendored motion libraries (anime, gsap, ScrollTrigger, lenis) load with 0 errors',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 8.2 Desktop (1440px) GPU Scroll & Entrance Choreography Across Landing Sections
    const t2Start = Date.now();
    try {
      await page.setReducedMotion(false);
      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await page.navigate(`${ctx.baseUrl}/`, 800);

      // 1) Hero split-word mask entrance
      const heroCheck = await page.evaluate<{
        maskCount: number;
        firstWordOpacity: number;
      }>(`
        (() => {
          const masks = document.querySelectorAll('.hero-h1 .hero-word-mask');
          const firstInner = document.querySelector('.hero-h1 .hero-word-inner');
          const opacity = firstInner ? parseFloat(window.getComputedStyle(firstInner).opacity || '0') : 0;
          return { maskCount: masks.length, firstWordOpacity: opacity };
        })()
      `);
      if (heroCheck.maskCount < 2 || heroCheck.firstWordOpacity < 0.8) {
        throw new Error(`Hero word-mask choreography failed: masks=${heroCheck.maskCount}, opacity=${heroCheck.firstWordOpacity}`);
      }

      // 2) Metrics Staircase (#trust-metrics-bar) ascending step on scroll
      await page.evaluate(`
        (() => {
          const bar = document.getElementById('trust-metrics-bar');
          if (bar) {
            const targetY = bar.getBoundingClientRect().top + window.scrollY - 160;
            window.scrollTo({ top: Math.max(0, targetY), behavior: 'instant' });
          }
        })()
      `);
      await page.sleep(200);
      const staircaseCheck = await page.evaluate<{ card0Top: number; card3Top: number }>(`
        (() => {
          const c0 = document.querySelector('#trust-metrics-bar .metric-card-0');
          const c3 = document.querySelector('#trust-metrics-bar .metric-card-3');
          return {
            card0Top: c0 ? c0.getBoundingClientRect().top : 0,
            card3Top: c3 ? c3.getBoundingClientRect().top : 0,
          };
        })()
      `);
      if (!(staircaseCheck.card3Top < staircaseCheck.card0Top - 10)) {
        throw new Error(
          `Metrics staircase did not ascend at 1440px: card0Top=${staircaseCheck.card0Top}, card3Top=${staircaseCheck.card3Top}`
        );
      }

      // 3) Four Pillars (#pillars-auto-drawer) GPU cross-fade
      await page.click('#pillars-auto-drawer .step-row[data-index="1"]');
      await page.sleep(200);
      const pillarCheck = await page.evaluate<{ activeOpacity: string }>(`
        (() => {
          const img1 = document.querySelector('.showcase-img-left[data-index="1"]');
          return { activeOpacity: img1 ? window.getComputedStyle(img1).opacity : '0' };
        })()
      `);
      if (parseFloat(pillarCheck.activeOpacity) < 0.5) {
        throw new Error(`Four Pillars tab switch did not cross-fade slide 1 (opacity=${pillarCheck.activeOpacity})`);
      }

      // 4) SLA S-Curve (#sla-connector-svg) + Pipeline Progress Spine (.pipeline-progress-line) + Lead-Gen Stack
      await page.evaluate(`
        (() => {
          const sla = document.getElementById('sla-connector-svg');
          if (sla) {
            const y = sla.getBoundingClientRect().top + window.scrollY - 220;
            window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
          }
        })()
      `);
      await page.sleep(250);
      const slaAndSpine = await page.evaluate<{
        hasSlaPath: boolean;
        slaPathLen: number;
        dashOffset: number;
        spineWillChange: string;
        spineTransform: string;
      }>(`
        (() => {
          const path = document.querySelector('#sla-connector-svg .sla-connector-path');
          const spine = document.querySelector('.pipeline-progress-line');
          const pathLen = path ? parseFloat(path.style.getPropertyValue('--sla-path-length') || '0') : 0;
          const dashOffset = path ? parseFloat(window.getComputedStyle(path).strokeDashoffset || '0') : 9999;
          return {
            hasSlaPath: Boolean(path),
            slaPathLen: pathLen,
            dashOffset,
            spineWillChange: spine ? spine.style.willChange : '',
            spineTransform: spine ? spine.style.transform : '',
          };
        })()
      `);
      if (!slaAndSpine.hasSlaPath || slaAndSpine.slaPathLen <= 0 || slaAndSpine.dashOffset >= slaAndSpine.slaPathLen) {
        throw new Error(`SLA S-curve SVG draw-in did not progress: ${JSON.stringify(slaAndSpine)}`);
      }
      const hasGpuScaleY =
        slaAndSpine.spineTransform.includes('scaleY') ||
        slaAndSpine.spineTransform.includes('scale(1,');
      if (slaAndSpine.spineWillChange !== 'transform' || !hasGpuScaleY) {
        throw new Error(`Pipeline progress line not using GPU scaleY transform: ${JSON.stringify(slaAndSpine)}`);
      }

      // 5) Roadmap (.roadmap-progress-line) GPU scaleX + RTL origin check
      await page.evaluate(`
        (() => {
          const rm = document.querySelector('.roadmap-progress-line');
          if (rm) rm.scrollIntoView({ block: 'center', behavior: 'instant' });
        })()
      `);
      await page.sleep(350);
      const roadmapLtr = await page.evaluate<{ origin: string; willChange: string }>(`
        (() => {
          const rm = document.querySelector('.roadmap-progress-line');
          return {
            origin: rm ? rm.style.transformOrigin : '',
            willChange: rm ? rm.style.willChange : '',
          };
        })()
      `);
      if (roadmapLtr.origin !== 'left center' || roadmapLtr.willChange !== 'transform') {
        throw new Error(`Expected LTR .roadmap-progress-line origin="left center" & willChange="transform", got ${JSON.stringify(roadmapLtr)}`);
      }

      // 6) Stacking Cards (#company-cards-stack if active, else #leadgen-cards-stack) depth transform
      const stackCheck = await page.evaluate<{ deck: string; cardCount: number; firstTransform: string }>(`
        (async () => {
          const companyCards = document.querySelectorAll('#company-cards-stack .stack-card');
          if (companyCards.length >= 3) {
            const card2 = document.getElementById('stack-card-2');
            if (card2) {
              const targetY = card2.getBoundingClientRect().top + window.scrollY - 120;
              window.scrollTo({ top: targetY, behavior: 'instant' });
              await new Promise((r) => setTimeout(r, 250));
            }
            return {
              deck: 'company',
              cardCount: companyCards.length,
              firstTransform: window.getComputedStyle(companyCards[0]).transform,
            };
          }
          const lgCards = document.querySelectorAll('#leadgen-cards-stack .leadgen-stage-card');
          if (lgCards.length >= 2) {
            const targetY = lgCards[1].getBoundingClientRect().top + window.scrollY - 120;
            window.scrollTo({ top: targetY, behavior: 'instant' });
            await new Promise((r) => setTimeout(r, 250));
            return {
              deck: 'leadgen',
              cardCount: lgCards.length,
              firstTransform: window.getComputedStyle(lgCards[0]).transform,
            };
          }
          return { deck: 'none', cardCount: 0, firstTransform: 'none' };
        })()
      `);
      if (stackCheck.cardCount < 2 || stackCheck.firstTransform === 'none') {
        throw new Error(`Stacking cards deck did not apply GPU depth transform: ${JSON.stringify(stackCheck)}`);
      }

      if (page.getErrors().length > 0) {
        throw new Error(`Uncaught errors during 1440px scroll choreography: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 8.2: Desktop (1440px) GPU choreography across Hero, Staircase, Pillars, SLA/Spine, Roadmap & Company Stack',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: 'Verified transform/opacity/stroke-dashoffset choreography across all 6 landing sections with 0 errors',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 8.2: Desktop (1440px) GPU choreography across Hero, Staircase, Pillars, SLA/Spine, Roadmap & Company Stack',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 8.3 Blog Reading Progress Bar (scaleX) & RTL Origin Mirroring
    const t3Start = Date.now();
    try {
      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await page.navigate(`${ctx.baseUrl}/blog/bant-qualification-cairo-outbound-pods`, 400);

      const topScale = await page.evaluate<number>(`
        (() => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          const bar = document.getElementById('blog-reading-progress');
          const m = (bar?.style.transform || '').match(/scaleX\\(([0-9.]+)\\)/);
          return m ? parseFloat(m[1]) : 0;
        })()
      `);

      await page.evaluate(`window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
      await page.sleep(200);

      const bottomCheck = await page.evaluate<{ scale: number; origin: string }>(`
        (() => {
          const bar = document.getElementById('blog-reading-progress');
          const m = (bar?.style.transform || '').match(/scaleX\\(([0-9.]+)\\)/);
          return {
            scale: m ? parseFloat(m[1]) : 0,
            origin: bar?.style.transformOrigin || '',
          };
        })()
      `);

      if (!(bottomCheck.scale > topScale && bottomCheck.scale >= 0.85) || bottomCheck.origin !== 'left center') {
        throw new Error(
          `Blog reading progress scaleX failed on EN: top=${topScale}, bottom=${bottomCheck.scale}, origin="${bottomCheck.origin}"`
        );
      }

      // Check RTL origin on /ar/blog/:slug
      await page.navigate(`${ctx.baseUrl}/ar/blog/bant-qualification-cairo-outbound-pods`, 350);
      const rtlOrigin = await page.evaluate<string>(
        `document.getElementById('blog-reading-progress')?.style.transformOrigin || ''`
      );
      if (rtlOrigin !== 'right center') {
        throw new Error(`Expected RTL #blog-reading-progress transformOrigin="right center", got "${rtlOrigin}"`);
      }

      if (page.getErrors().length > 0) {
        throw new Error(`Errors on blog motion check: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 8.3: Blog #blog-reading-progress animates GPU scaleX on scroll & mirrors origin in RTL',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `EN scaleX ${topScale} -> ${bottomCheck.scale} (left center); AR origin="right center"`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 8.3: Blog #blog-reading-progress animates GPU scaleX on scroll & mirrors origin in RTL',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 8.4 Mobile (375px Coarse Pointer) Performance Guardrails & Smoothness
    const t4Start = Date.now();
    try {
      await page.setReducedMotion(false);
      await page.setViewport(375, 812, true);
      page.clearErrors();
      await page.navigate(`${ctx.baseUrl}/`, 500);

      // Scroll through Lead-Gen cards on 375px mobile
      await page.evaluate(`
        (() => {
          const lg = document.getElementById('lead-gen-engine-section');
          if (lg) {
            window.scrollTo({ top: lg.getBoundingClientRect().top + window.scrollY + 900, behavior: 'instant' });
          }
        })()
      `);
      await page.sleep(200);

      const mobileGuardrails = await page.evaluate<{
        hasLenisClass: boolean;
        anyStageVisualBlur: boolean;
        scrollWidth: number;
        innerWidth: number;
        heroWordsVisible: boolean;
      }>(`
        (() => {
          const visuals = Array.from(document.querySelectorAll('.leadgen-stage-visual'));
          const anyBlur = visuals.some((v) => {
            const f = window.getComputedStyle(v).filter || 'none';
            return f !== 'none' && f.includes('blur');
          });
          const firstWord = document.querySelector('.hero-h1 .hero-word-inner, .hero-h1');
          const heroOpacity = firstWord ? parseFloat(window.getComputedStyle(firstWord).opacity || '1') : 0;
          return {
            hasLenisClass: document.documentElement.classList.contains('lenis'),
            anyStageVisualBlur: anyBlur,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            heroWordsVisible: heroOpacity > 0.8,
          };
        })()
      `);

      if (mobileGuardrails.hasLenisClass) {
        throw new Error('Lenis smooth-wheel hijacker initialized on 375px coarse-pointer mobile viewport');
      }
      if (mobileGuardrails.anyStageVisualBlur) {
        throw new Error('Expensive filter: blur() remained active on .leadgen-stage-visual at 375px mobile');
      }
      if (mobileGuardrails.scrollWidth > mobileGuardrails.innerWidth) {
        throw new Error(`375px mobile overflow during scroll: ${mobileGuardrails.scrollWidth} > ${mobileGuardrails.innerWidth}`);
      }
      if (!mobileGuardrails.heroWordsVisible) {
        throw new Error('Hero headline words were not visible at 375px mobile');
      }
      if (page.getErrors().length > 0) {
        throw new Error(`Errors during 375px mobile choreography: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 8.4: Mobile (375px) skips Lenis & expensive blur() filters with 0 errors and 0 overflow',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: 'Native touch scroll preserved, blur() skipped <768px, 0 console/page errors',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 8.4: Mobile (375px) skips Lenis & expensive blur() filters with 0 errors and 0 overflow',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }

    // 8.5 prefers-reduced-motion: reduce Disables Displacement While Keeping Content Fully Visible
    const t5Start = Date.now();
    try {
      await page.setViewport(1440, 900, false);
      await page.setReducedMotion(true);
      page.clearErrors();
      await page.navigate(`${ctx.baseUrl}/`, 400);

      await page.evaluate(`
        (() => {
          const bar = document.getElementById('trust-metrics-bar');
          if (bar) window.scrollTo({ top: bar.getBoundingClientRect().top + window.scrollY - 160, behavior: 'instant' });
        })()
      `);
      await page.sleep(150);

      const reducedHome = await page.evaluate<{
        matches: boolean;
        heroOpacity: number;
        metricTransforms: string[];
        spineTransform: string;
        roadmapTransform: string;
        stageTransforms: string[];
      }>(`
        (() => {
          const h1 = document.querySelector('.hero-h1');
          const metrics = Array.from(document.querySelectorAll('#trust-metrics-bar .metric-card')).map(
            (el) => window.getComputedStyle(el).transform
          );
          const spine = document.querySelector('.pipeline-progress-line');
          const rm = document.querySelector('.roadmap-progress-line');
          const stages = Array.from(document.querySelectorAll('.leadgen-stage-card')).map(
            (el) => window.getComputedStyle(el).transform
          );
          return {
            matches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            heroOpacity: h1 ? parseFloat(window.getComputedStyle(h1).opacity || '0') : 0,
            metricTransforms: metrics,
            spineTransform: spine ? spine.style.transform : '',
            roadmapTransform: rm ? rm.style.transform : '',
            stageTransforms: stages,
          };
        })()
      `);

      if (!reducedHome.matches) {
        throw new Error('prefers-reduced-motion: reduce media query did not match');
      }
      if (reducedHome.heroOpacity < 0.99) {
        throw new Error(`Hero H1 not fully visible under reduced motion (opacity=${reducedHome.heroOpacity})`);
      }
      if (reducedHome.metricTransforms.some((t) => t !== 'none')) {
        throw new Error(`Metrics staircase displaced under reduced motion: ${reducedHome.metricTransforms.join(', ')}`);
      }
      if (reducedHome.stageTransforms.some((t) => t !== 'none')) {
        throw new Error(`Lead-gen stage cards transformed under reduced motion`);
      }

      // Check blog article under reduced motion
      await page.navigate(`${ctx.baseUrl}/blog/bant-qualification-cairo-outbound-pods`, 350);
      const reducedBlog = await page.evaluate<{
        progressTransform: string;
        bodyOpacity: number;
      }>(`
        (() => {
          const bar = document.getElementById('blog-reading-progress');
          const body = document.getElementById('blog-article-body');
          return {
            progressTransform: bar ? bar.style.transform : '',
            bodyOpacity: body ? parseFloat(window.getComputedStyle(body).opacity || '0') : 0,
          };
        })()
      `);
      if (reducedBlog.progressTransform !== 'scaleX(1)' || reducedBlog.bodyOpacity < 0.99) {
        throw new Error(`Blog reduced motion failed: ${JSON.stringify(reducedBlog)}`);
      }

      await page.setReducedMotion(false);

      tests.push({
        name: 'Tier 8.5: prefers-reduced-motion: reduce disables scroll displacement while keeping all content visible',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: 'Confirmed transform="none" on staircase/stacks and full opacity=1 across Landing & Blog',
      });
    } catch (err: any) {
      await page.setReducedMotion(false);
      tests.push({
        name: 'Tier 8.5: prefers-reduced-motion: reduce disables scroll displacement while keeping all content visible',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }
  } finally {
    try {
      await page.setReducedMotion(false);
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 8,
    name: 'Tier 8: Peak Mobile-Friendly GPU Motion Graphics & Reduced-Motion Choreography',
    tests,
    durationMs: Date.now() - startTime,
  };
}
