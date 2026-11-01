const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Create minimal DOM mock
function createDOMMock(prefersReducedMotion = false) {
  const listeners = {};
  function makeElement(id, tag = 'div', attrs = {}) {
    const elListeners = {};
    const classes = new Set((attrs.class || '').split(' ').filter(Boolean));
    const attributes = { ...attrs };
    return {
      id,
      tagName: tag.toUpperCase(),
      style: {},
      textContent: '',
      classList: {
        add: (...cls) => cls.forEach(c => classes.add(c)),
        remove: (...cls) => cls.forEach(c => classes.delete(c)),
        contains: (c) => classes.has(c),
        toString: () => Array.from(classes).join(' ')
      },
      getAttribute: (k) => attributes[k] || null,
      setAttribute: (k, v) => { attributes[k] = String(v); },
      hasAttribute: (k) => k in attributes,
      addEventListener: (evt, cb) => {
        if (!elListeners[evt]) elListeners[evt] = [];
        elListeners[evt].push(cb);
      },
      dispatchEvent: (evt, data = {}) => {
        const cbs = elListeners[evt] || [];
        cbs.forEach(cb => cb({ type: evt, stopPropagation: () => {}, preventDefault: () => {}, ...data }));
      }
    };
  }

  const services = [
    { number: '01', title: 'Customer Experience Operations & Frontline Support', image: '/images/services/cx.webp' },
    { number: '02', title: 'Technical Operations & Infrastructure Support', image: '/images/services/tech.webp' },
    { number: '03', title: 'Sales Acceleration & B2B Pipeline Growth', image: '/images/services/sales.webp' },
    { number: '04', title: 'Back-Office & Document Processing Support', image: '/images/services/bo.webp' }
  ];

  const drawer = makeElement('pillars-auto-drawer', 'div', {
    'data-services': JSON.stringify(services)
  });
  const track = makeElement('pillars-drawer-track');
  const counter = makeElement('pillars-slide-counter');
  const progressBar = makeElement('pillars-progress-bar');
  const btnPrev = makeElement('pillars-btn-prev', 'button');
  const btnNext = makeElement('pillars-btn-next', 'button');
  const shelfPrev = makeElement('pillars-shelf-prev');
  const shelfNext = makeElement('pillars-shelf-next');
  const shelfPrevImg = makeElement('pillars-shelf-prev-img', 'img');
  const shelfPrevNum = makeElement('pillars-shelf-prev-num', 'span');
  const shelfPrevTitle = makeElement('pillars-shelf-prev-title', 'p');
  const shelfNextImg = makeElement('pillars-shelf-next-img', 'img');
  const shelfNextNum = makeElement('pillars-shelf-next-num', 'span');
  const shelfNextTitle = makeElement('pillars-shelf-next-title', 'p');

  const dots = [0, 1, 2, 3].map(i => {
    const dot = makeElement(`dot-${i}`, 'button', { 'data-service-dot': String(i) });
    return dot;
  });

  const elements = {
    'pillars-auto-drawer': drawer,
    'pillars-drawer-track': track,
    'pillars-slide-counter': counter,
    'pillars-progress-bar': progressBar,
    'pillars-btn-prev': btnPrev,
    'pillars-btn-next': btnNext,
    'pillars-shelf-prev': shelfPrev,
    'pillars-shelf-next': shelfNext,
    'pillars-shelf-prev-img': shelfPrevImg,
    'pillars-shelf-prev-num': shelfPrevNum,
    'pillars-shelf-prev-title': shelfPrevTitle,
    'pillars-shelf-next-img': shelfNextImg,
    'pillars-shelf-next-num': shelfNextNum,
    'pillars-shelf-next-title': shelfNextTitle
  };

  let rAFCallbacks = [];
  let rafIdCounter = 1;
  const scheduledFrames = new Map();

  const windowMock = {
    matchMedia: (q) => ({
      matches: prefersReducedMotion,
      addEventListener: () => {}
    }),
    requestAnimationFrame: (cb) => {
      const id = rafIdCounter++;
      scheduledFrames.set(id, cb);
      return id;
    },
    cancelAnimationFrame: (id) => {
      scheduledFrames.delete(id);
    },
    stepRAF: (timestamp) => {
      const current = Array.from(scheduledFrames.entries());
      scheduledFrames.clear();
      for (const [id, cb] of current) {
        cb(timestamp);
      }
    },
    hasPendingRAF: () => scheduledFrames.size > 0
  };

  const documentMock = {
    getElementById: (id) => elements[id] || null,
    querySelectorAll: (sel) => {
      if (sel === '[data-service-dot]') return dots;
      return [];
    }
  };

  return { windowMock, documentMock, elements, dots, services };
}

// Extract initServicePillarShowcase function code from animations.js
const animJs = fs.readFileSync(path.resolve(__dirname, '../../../public/js/animations.js'), 'utf8');
const fnMatch = animJs.match(/function initServicePillarShowcase\(\) \{([\s\S]*?)\n  \}/);
if (!fnMatch) throw new Error('Could not find initServicePillarShowcase');
const fnBody = fnMatch[1];

function runInstance(prefersReducedMotion = false) {
  const { windowMock, documentMock, elements, dots, services } = createDOMMock(prefersReducedMotion);
  const fn = new Function('window', 'document', 'requestAnimationFrame', 'cancelAnimationFrame', fnBody);
  fn(windowMock, documentMock, windowMock.requestAnimationFrame, windowMock.cancelAnimationFrame);
  return { windowMock, documentMock, elements, dots, services };
}

console.log('--- TEST 1: Initial State ---');
{
  const { elements, dots, services } = runInstance(false);
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '01 / 04');
  assert.strictEqual(elements['pillars-shelf-prev-num'].textContent, '04');
  assert.strictEqual(elements['pillars-shelf-prev-title'].textContent, services[3].title);
  assert.strictEqual(elements['pillars-shelf-next-num'].textContent, '02');
  assert.strictEqual(elements['pillars-shelf-next-title'].textContent, services[1].title);
  assert.strictEqual(dots[0].getAttribute('aria-selected'), 'true');
  assert.strictEqual(dots[1].getAttribute('aria-selected'), 'false');
  console.log('✓ Initial state correctly set');
}

console.log('--- TEST 2: Animation & Auto-Advance ---');
{
  const { windowMock, elements } = runInstance(false);
  assert(windowMock.hasPendingRAF(), 'Should have pending rAF');
  
  // Advance time: 1000ms
  windowMock.stepRAF(1000);
  windowMock.stepRAF(2000);
  // Progress should be around (1000/4500) * 100 ~ 22.22%
  const widthStr = elements['pillars-progress-bar'].style.width;
  const pct = parseFloat(widthStr);
  assert(pct > 20 && pct < 25, `Expected ~22.2%, got ${pct}%`);
  console.log(`✓ Progress bar filling: ${widthStr}`);

  // Advance time past 4500ms
  windowMock.stepRAF(5500);
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '02 / 04');
  assert.strictEqual(elements['pillars-shelf-prev-num'].textContent, '01');
  assert.strictEqual(elements['pillars-shelf-next-num'].textContent, '03');
  console.log('✓ Auto-advance transitioned to slide 02');
}

console.log('--- TEST 3: Hover Pause & Resume ---');
{
  const { windowMock, elements } = runInstance(false);
  windowMock.stepRAF(1000);
  windowMock.stepRAF(2500); // 1500ms elapsed
  const p1 = parseFloat(elements['pillars-progress-bar'].style.width);
  assert(p1 > 30 && p1 < 35, `Expected ~33%, got ${p1}%`);

  // Hover pauses
  elements['pillars-auto-drawer'].dispatchEvent('mouseenter');
  assert(!windowMock.hasPendingRAF(), 'Should have no pending rAF after mouseenter');

  // Time passes while hovered
  // Mouseleave resumes
  elements['pillars-auto-drawer'].dispatchEvent('mouseleave');
  assert(windowMock.hasPendingRAF(), 'Should resume rAF on mouseleave');

  // Next frame
  windowMock.stepRAF(10000); // timestamp jump
  windowMock.stepRAF(10500); // +500ms elapsed -> total ~2000ms
  const p2 = parseFloat(elements['pillars-progress-bar'].style.width);
  assert(p2 > 40 && p2 < 48, `Expected ~44%, got ${p2}%`);
  console.log(`✓ Progress paused at ${p1.toFixed(1)}% and resumed to ${p2.toFixed(1)}%`);
}

console.log('--- TEST 4: Prev/Next Button Circular Wrapping ---');
{
  const { elements } = runInstance(false);
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '01 / 04');

  // Prev from 01 -> wraps to 04
  elements['pillars-btn-prev'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '04 / 04');
  assert.strictEqual(elements['pillars-shelf-prev-num'].textContent, '03');
  assert.strictEqual(elements['pillars-shelf-next-num'].textContent, '01');

  // Prev from 04 -> 03
  elements['pillars-btn-prev'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '03 / 04');

  // Next from 03 -> 04
  elements['pillars-btn-next'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '04 / 04');

  // Next from 04 -> wraps to 01
  elements['pillars-btn-next'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '01 / 04');
  console.log('✓ Prev/Next circular wrap (01 <-> 04) verified');
}

console.log('--- TEST 5: Shelf Panels Click & Keydown ---');
{
  const { elements } = runInstance(false);
  // Click next shelf panel
  elements['pillars-shelf-next'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '02 / 04');

  // Keydown Enter on next shelf panel
  elements['pillars-shelf-next'].dispatchEvent('keydown', { key: 'Enter' });
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '03 / 04');

  // Keydown Space on prev shelf panel
  elements['pillars-shelf-prev'].dispatchEvent('keydown', { key: ' ' });
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '02 / 04');

  // Click prev shelf panel
  elements['pillars-shelf-prev'].dispatchEvent('click');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '01 / 04');
  console.log('✓ Shelf panels click & keyboard navigation (Enter/Space) verified');
}

console.log('--- TEST 6: Reduced Motion Guard (R5) ---');
{
  const { windowMock, elements } = runInstance(true); // prefersReducedMotion = true
  assert(!windowMock.hasPendingRAF(), 'Should NOT schedule rAF when prefers-reduced-motion is true');
  assert.strictEqual(elements['pillars-progress-bar'].style.width, '0%');
  assert.strictEqual(elements['pillars-slide-counter'].textContent, '01 / 04');
  console.log('✓ Reduced motion honored: slider and progress bar do not auto-advance');
}

console.log('--- ALL PILLAR TESTS PASSED! ---');
