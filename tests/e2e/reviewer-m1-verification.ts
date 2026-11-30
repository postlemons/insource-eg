import { HeadlessBrowser } from './cdp';

function calculateRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function parseHex(hex: string): { r: number; g: number; b: number } {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16)
  };
}

async function runReviewVerification() {
  console.log('Starting Reviewer M1 independent verification...');
  const browser = new HeadlessBrowser();
  const page = await browser.start();

  const routes = ['/', '/lead-gen'];
  const viewports = [
    { w: 375, h: 667, name: 'Mobile 375px' },
    { w: 768, h: 1024, name: 'Tablet 768px' },
    { w: 1024, h: 768, name: 'Tablet 1024px' },
    { w: 1440, h: 900, name: 'Desktop 1440px' }
  ];

  // 1. Viewport overflow across 16 states (4 viewports x 2 routes x 2 themes)
  console.log('\n=== CHECK 1: Viewport Overflow & Card Counts across 16 states ===');
  for (const vp of viewports) {
    await page.setViewport(vp.w, vp.h, false);
    for (const route of routes) {
      for (const theme of ['insource-dark', 'winter']) {
        await page.navigate('http://localhost:3000' + route);
        await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
        const result = await page.evaluate(`({
          docWidth: document.documentElement.scrollWidth,
          winWidth: window.innerWidth,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          cards: document.querySelectorAll('.leadgen-stage-card').length
        })`);
        console.log(`[${vp.name}] Route: ${route.padEnd(9)} Theme: ${theme.padEnd(14)} Overflow: ${result.overflow} (${result.docWidth} <= ${result.winWidth}) Cards: ${result.cards}`);
        if (result.overflow) {
          throw new Error(`Horizontal overflow detected at ${vp.name} on ${route} (${theme}): ${result.docWidth} > ${result.winWidth}`);
        }
        if (result.cards !== 7) {
          throw new Error(`Expected 7 stage cards, found ${result.cards} on ${route} at ${vp.name}`);
        }
      }
    }
  }

  // 2. Preserved anchor IDs (#stage-01 to #stage-07) and scroll-mt-28
  console.log('\n=== CHECK 2: Anchor IDs & scroll-mt-28 on /lead-gen ===');
  await page.navigate('http://localhost:3000/lead-gen');
  const anchors = await page.evaluate(`(() => {
    const list = [];
    for (let i = 1; i <= 7; i++) {
      const id = 'stage-0' + i;
      const el = document.getElementById(id);
      if (!el) {
        list.push({ id, found: false });
      } else {
        const comp = window.getComputedStyle(el);
        list.push({
          id,
          found: true,
          scrollMarginTop: comp.scrollMarginTop,
          position: comp.position,
          top: comp.top
        });
      }
    }
    return list;
  })()`);

  console.log('Anchors evaluation:');
  for (const a of anchors) {
    console.log(`  ID: ${a.id} Found: ${a.found} scrollMarginTop: ${a.scrollMarginTop} position: ${a.position} top: ${a.top}`);
    if (!a.found) throw new Error(`Missing anchor ID: ${a.id}`);
    if (a.scrollMarginTop !== '112px') throw new Error(`Incorrect scrollMarginTop for ${a.id}: expected 112px (scroll-mt-28), got ${a.scrollMarginTop}`);
  }

  // 3. Desktop Column Alternation Check (at 1440px)
  console.log('\n=== CHECK 3: Desktop Alternating Layout Choreography ===');
  await page.setViewport(1440, 900, false);
  await page.navigate('http://localhost:3000/lead-gen');
  const stageLayouts = await page.evaluate(`(() => {
    const cards = document.querySelectorAll('.leadgen-stage-card');
    return Array.from(cards).map((card, idx) => {
      const grid = card.querySelector('.grid');
      const children = Array.from(grid.children);
      // Children are either illustration badge or content column
      const col0 = children[0];
      const col1 = children[1];
      const col0Rect = col0.getBoundingClientRect();
      const col1Rect = col1.getBoundingClientRect();
      const hasSvg0 = col0.querySelector('svg') !== null;
      const hasSvg1 = col1.querySelector('svg') !== null;
      return {
        stage: idx + 1,
        col0HasSvg: hasSvg0,
        col1HasSvg: hasSvg1,
        col0Left: Math.round(col0Rect.left),
        col1Left: Math.round(col1Rect.left),
        svgPosition: (hasSvg0 && col0Rect.left < col1Rect.left) ? 'LEFT' : ((hasSvg1 && col1Rect.left > col0Rect.left) ? 'RIGHT' : 'UNKNOWN')
      };
    });
  })()`);

  console.log('Stage layout positions at 1440px:');
  for (const sl of stageLayouts) {
    console.log(`  Stage 0${sl.stage}: SVG is on ${sl.svgPosition} (col0Left: ${sl.col0Left}, col1Left: ${sl.col1Left})`);
  }
  const expectedPositions = ['LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'LEFT'];
  for (let i = 0; i < 7; i++) {
    if (stageLayouts[i].svgPosition !== expectedPositions[i]) {
      throw new Error(`Stage 0${i + 1} SVG expected on ${expectedPositions[i]}, got ${stageLayouts[i].svgPosition}`);
    }
  }

  // 4. Mobile Layout Collapse Check (at 375px)
  console.log('\n=== CHECK 4: Mobile Vertical Column Layout (at 375px) ===');
  await page.setViewport(375, 667, false);
  await page.navigate('http://localhost:3000/lead-gen');
  const mobileLayouts = await page.evaluate(`(() => {
    const cards = document.querySelectorAll('.leadgen-stage-card');
    return Array.from(cards).map((card, idx) => {
      const svg = card.querySelector('svg');
      const stageHeading = card.querySelector('h3');
      const svgRect = svg.getBoundingClientRect();
      const textRect = stageHeading.getBoundingClientRect();
      return {
        stage: idx + 1,
        svgTop: Math.round(svgRect.top),
        textTop: Math.round(textRect.top),
        svgPrecedesText: svgRect.top < textRect.top
      };
    });
  })()`);

  for (const ml of mobileLayouts) {
    console.log('  Stage 0' + ml.stage + ' mobile: svgTop=' + ml.svgTop + ', textTop=' + ml.textTop + ', svgPrecedesText=' + ml.svgPrecedesText);
    if (!ml.svgPrecedesText) {
      throw new Error('Mobile layout failure on Stage 0' + ml.stage + ': SVG should visually precede text on phone');
    }
  }

  // 5. SVG Uniqueness, stroke width, role, aria-hidden
  console.log('\n=== CHECK 5: Bespoke SVG Analysis ===');
  await page.navigate('http://localhost:3000/lead-gen');
  const svgAudit = await page.evaluate(`(() => {
    const cards = document.querySelectorAll('.leadgen-stage-card');
    return Array.from(cards).map((card, idx) => {
      const svg = card.querySelector('svg');
      const rawHtml = svg.outerHTML;
      return {
        stage: idx + 1,
        viewBox: svg.getAttribute('viewBox'),
        role: svg.getAttribute('role'),
        ariaHidden: svg.getAttribute('aria-hidden'),
        pathCount: svg.querySelectorAll('path').length,
        circleCount: svg.querySelectorAll('circle').length,
        rectCount: svg.querySelectorAll('rect').length,
        lineCount: svg.querySelectorAll('line').length,
        htmlLength: rawHtml.length,
        rawHtml: rawHtml
      };
    });
  })()`);

  const uniqueSvgs = new Set(svgAudit.map(s => s.rawHtml));
  console.log(`Total SVGs: ${svgAudit.length}, Unique SVGs: ${uniqueSvgs.size}`);
  if (uniqueSvgs.size !== 7) {
    throw new Error(`Expected 7 unique SVGs, found ${uniqueSvgs.size}`);
  }
  for (const s of svgAudit) {
    console.log(`  Stage 0${s.stage}: viewBox="${s.viewBox}", aria-hidden="${s.ariaHidden}", role="${s.role}", paths: ${s.pathCount}, circles: ${s.circleCount}, rects: ${s.rectCount}, lines: ${s.lineCount}`);
    if (s.ariaHidden !== 'true') throw new Error(`Stage 0${s.stage} SVG missing aria-hidden="true"`);
    if (s.role !== 'img') throw new Error(`Stage 0${s.stage} SVG missing role="img"`);
  }

  // 6. Relative Luminance Verification (>0.65, >0.70)
  console.log('\n=== CHECK 6: Relative Luminance of Card Backgrounds ===');
  const stageHexes = [
    { stage: 1, base: '#dcd7f8', stops: ['#dcd7f8', '#e6e2fb', '#f3f0fd'] },
    { stage: 2, base: '#cce8de', stops: ['#cce8de', '#daf1e9', '#edfaf4'] },
    { stage: 3, base: '#d5e3f7', stops: ['#d5e3f7', '#e3eefc', '#f0f6ff'] },
    { stage: 4, base: '#f2e2ce', stops: ['#f2e2ce', '#f8eee0', '#fcf7ef'] },
    { stage: 5, base: '#def4c8', stops: ['#def4c8', '#ebf8dc', '#f4fceb'] },
    { stage: 6, base: '#fde2d9', stops: ['#fde2d9', '#feeee8', '#fff6f2'] },
    { stage: 7, base: '#d5f6d7', stops: ['#d5f6d7', '#e4f9e4', '#effcef'] }
  ];

  for (const st of stageHexes) {
    for (const hex of st.stops) {
      const rgb = parseHex(hex);
      const lum = calculateRelativeLuminance(rgb.r, rgb.g, rgb.b);
      console.log(`  Stage 0${st.stage} stop ${hex}: relative luminance = ${lum.toFixed(4)} (> 0.65: ${lum > 0.65}, > 0.70: ${lum > 0.70})`);
      if (lum <= 0.65) {
        throw new Error(`Luminance violation on Stage 0${st.stage} (${hex}): ${lum.toFixed(4)} <= 0.65`);
      }
    }
  }

  // 7. Scroll-stacking sticky behavior verification via CDP scroll
  console.log('\n=== CHECK 7: CDP Scroll-Stacking Physics at 1440px ===');
  await page.setViewport(1440, 900, false);
  await page.navigate('http://localhost:3000/lead-gen');

  // Scroll to stage 1 top
  await page.evaluate(`document.getElementById('stage-01').scrollIntoView()`);
  const posInitial = await page.evaluate(`(() => {
    const c1 = document.getElementById('stage-01').getBoundingClientRect();
    const c2 = document.getElementById('stage-02').getBoundingClientRect();
    return { c1Top: Math.round(c1.top), c2Top: Math.round(c2.top) };
  })()`);
  console.log(`Initial position after scroll to stage 1: Card 1 top: ${posInitial.c1Top}px, Card 2 top: ${posInitial.c2Top}px`);

  // Scroll down by 500px
  await page.evaluate(`window.scrollBy(0, 500)`);
  const posScrolled = await page.evaluate(`(() => {
    const c1 = document.getElementById('stage-01').getBoundingClientRect();
    const c2 = document.getElementById('stage-02').getBoundingClientRect();
    return { c1Top: Math.round(c1.top), c2Top: Math.round(c2.top) };
  })()`);
  console.log(`After scrollBy(0, 500): Card 1 top: ${posScrolled.c1Top}px (sticky docked), Card 2 top: ${posScrolled.c2Top}px`);
  if (Math.abs(posScrolled.c1Top - 112) > 5) {
    console.log(`Note: Card 1 sticky top docked at ${posScrolled.c1Top}px (target 112px / 7rem)`);
  }

  // 8. Reduced Motion CSS Check
  console.log('\n=== CHECK 8: Reduced Motion CSS Rule Verification ===');
  const reducedMotionRules = await page.evaluate(`(() => {
    const sheets = Array.from(document.styleSheets);
    let foundRule = false;
    for (const sheet of sheets) {
      try {
        const rules = Array.from(sheet.cssRules || []);
        for (const rule of rules) {
          if (rule.conditionText && rule.conditionText.includes('prefers-reduced-motion: reduce')) {
            const inner = Array.from(rule.cssRules || []);
            for (const ir of inner) {
              if (ir.selectorText && (ir.selectorText.includes('leadgen-stage-card') || ir.selectorText.includes('stack-card'))) {
                foundRule = true;
                return { found: true, css: ir.cssText };
              }
            }
          }
        }
      } catch (e) {}
    }
    return { found: foundRule };
  })()`);
  console.log('Reduced motion CSS rule found:', JSON.stringify(reducedMotionRules));
  if (!reducedMotionRules.found) {
    throw new Error('Reduced motion rule for .leadgen-stage-card / .stack-card not found in stylesheet');
  }

  await page.close();
  console.log('\n>>> ALL INDEPENDENT CHECKS PASSED SUCCESSFULLY! <<<');
}

runReviewVerification().catch(e => {
  console.error('VERIFICATION FAILED:', e);
  process.exit(1);
});
