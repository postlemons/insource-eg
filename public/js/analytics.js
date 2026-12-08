/*
 * Insource First-Party Visitor Intelligence & Engagement Analytics
 * Tracks active foreground visit time (VisibilityStateEntry), section reading dwell,
 * scroll depth, CTA clicks, timezone region, UTM/referrer platforms, browser/hardware
 * fingerprint signals, and bot-detection heuristics via fetchLater().
 * Never loaded on /analytics/manage or /api routes.
 */
(function () {
  'use strict';

  var ENDPOINT = '/api/analytics/collect';
  var pathname = window.location.pathname || '/';
  if (
    pathname === '/analytics/manage' ||
    pathname.indexOf('/analytics/manage/') === 0 ||
    pathname.indexOf('/admin') === 0 ||
    pathname.indexOf('/api') === 0
  ) {
    return;
  }

  // Modern Web Guidance fetchLater() polyfill with sendBeacon / keepalive fallback
  if (typeof globalThis.fetchLater !== 'function') {
    globalThis.fetchLater = function fetchLaterPolyfill(url, init) {
      var opts = init || {};
      var timeoutHandle = null;
      var activated = false;

      function sendNow() {
        if (activated) return;
        if (!(opts.signal && opts.signal.aborted)) {
          activated = true;
          try {
            if (typeof navigator.sendBeacon === 'function' && typeof opts.body === 'string') {
              navigator.sendBeacon(url, new Blob([opts.body], { type: 'text/plain;charset=UTF-8' }));
            } else if (typeof fetch === 'function') {
              fetch(url, Object.assign({}, opts, { keepalive: true })).catch(function () {});
            }
          } catch (e) {}
        }
        destroy();
      }

      function onVisChange() {
        if (document.visibilityState === 'hidden') {
          sendNow();
        }
      }

      function destroy() {
        document.removeEventListener('visibilitychange', onVisChange);
        window.removeEventListener('pagehide', sendNow);
        if (timeoutHandle !== null) {
          clearTimeout(timeoutHandle);
          timeoutHandle = null;
        }
      }

      if (document.visibilityState === 'hidden') {
        queueMicrotask(sendNow);
      } else {
        document.addEventListener('visibilitychange', onVisChange);
        window.addEventListener('pagehide', sendNow);
        if (typeof opts.activateAfter === 'number' && opts.activateAfter >= 0) {
          timeoutHandle = setTimeout(sendNow, opts.activateAfter);
        }
      }

      if (opts.signal) {
        opts.signal.addEventListener('abort', destroy);
      }

      return {
        get activated() {
          return activated;
        },
      };
    };
  }

  // Dual 32-bit FNV-1a hash -> compact 16-char hex digest (synchronous, zero crypto-async delay)
  function hashStrHex(input) {
    var str = String(input || '');
    var h1 = 0x811c9dc5;
    var h2 = 0x01000193;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + (i & 255);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    var p1 = (h1 >>> 0).toString(16).padStart(8, '0');
    var p2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return p1 + p2;
  }

  function getTotalForegroundTime() {
    try {
      if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
        var entries = performance.getEntriesByType('visibility-state');
        if (entries && entries.length > 0) {
          var total = 0;
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].name === 'visible') {
              var start = entries[i].startTime;
              var end = i + 1 < entries.length ? entries[i + 1].startTime : performance.now();
              total += Math.max(0, end - start);
            }
          }
          return Math.round(total);
        }
      }
    } catch (e) {}
    return typeof performance !== 'undefined' ? Math.round(performance.now()) : 0;
  }

  function makeId() {
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID().replace(/-/g, '').slice(0, 24);
      }
    } catch (e) {}
    return (
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 10) +
      Math.random().toString(36).slice(2, 6)
    ).slice(0, 24);
  }

  function getSessionId() {
    try {
      var existing = sessionStorage.getItem('insource-sid');
      if (existing) return existing;
      var created = makeId();
      sessionStorage.setItem('insource-sid', created);
      return created;
    } catch (e) {
      return makeId();
    }
  }

  function getLocale() {
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang === 'ar' || pathname === '/ar' || pathname.indexOf('/ar/') === 0 ? 'ar' : 'en';
  }

  function getTimezone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {
      return '';
    }
  }

  function getUtmSource() {
    try {
      var params = new URLSearchParams(window.location.search);
      return (params.get('utm_source') || '').trim().slice(0, 48);
    } catch (e) {
      return '';
    }
  }

  function getExternalReferrerHost() {
    try {
      if (!document.referrer) return '';
      var host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, '');
      var own = window.location.hostname.toLowerCase().replace(/^www\./, '');
      if (!host || host === own || host === 'localhost' || host === '127.0.0.1') return '';
      return host;
    } catch (e) {
      return '';
    }
  }

  function getWebglRenderer() {
    try {
      var canvas = document.createElement('canvas');
      var gl =
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      if (!gl) return '';
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var renderer = ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER);
      return String(renderer || '').trim().slice(0, 140);
    } catch (e) {
      return '';
    }
  }

  function getCanvasHash() {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 32;
      var ctx = canvas.getContext('2d');
      if (!ctx) return '';
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial, sans-serif';
      ctx.fillStyle = '#233927';
      ctx.fillRect(0, 0, 160, 32);
      ctx.fillStyle = '#95eb4b';
      ctx.fillText('insource-fp-v1', 6, 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(138, 16, 8, 0, Math.PI * 2);
      ctx.stroke();
      return hashStrHex(canvas.toDataURL());
    } catch (e) {
      return '';
    }
  }

  var interactionCount = 0;

  function collectStaticFingerprint(timezone) {
    var nav = window.navigator || {};
    var scr = window.screen || {};
    var screenRes =
      scr.width && scr.height ? String(scr.width) + 'x' + String(scr.height) : '';
    var colorDepth = typeof scr.colorDepth === 'number' ? scr.colorDepth : undefined;
    var pixelRatio =
      typeof window.devicePixelRatio === 'number' && window.devicePixelRatio > 0
        ? Number(window.devicePixelRatio.toFixed(2))
        : 1;
    var cpuCores =
      typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
    var deviceMemoryGb =
      typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
    var touchPoints =
      typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : undefined;
    var language = typeof nav.language === 'string' ? nav.language.slice(0, 24) : '';
    var languages = Array.isArray(nav.languages)
      ? nav.languages.slice(0, 6).join(',').slice(0, 120)
      : '';
    var platformHint =
      (nav.userAgentData && typeof nav.userAgentData.platform === 'string'
        ? nav.userAgentData.platform
        : typeof nav.platform === 'string'
          ? nav.platform
          : ''
      ).slice(0, 48);

    var colorScheme = '';
    var reducedMotion = false;
    try {
      if (typeof window.matchMedia === 'function') {
        colorScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch (e) {}

    var cookiesEnabled = typeof nav.cookieEnabled === 'boolean' ? nav.cookieEnabled : true;
    var doNotTrack = String(nav.doNotTrack || window.doNotTrack || '').slice(0, 16);
    var connectionType =
      nav.connection && typeof nav.connection.effectiveType === 'string'
        ? nav.connection.effectiveType.slice(0, 24)
        : '';

    var webglRenderer = getWebglRenderer();
    var canvasHash = getCanvasHash();
    var webdriver = Boolean(nav.webdriver);
    var outerWidthZero = window.outerWidth === 0 || window.outerHeight === 0;

    var rawComposite = [
      screenRes,
      colorDepth,
      pixelRatio,
      cpuCores,
      deviceMemoryGb,
      touchPoints,
      timezone,
      languages || language,
      platformHint,
      webglRenderer,
      canvasHash,
    ].join('|');

    var fingerprintHash = hashStrHex(rawComposite);

    return {
      fingerprintHash: fingerprintHash,
      screenRes: screenRes || undefined,
      colorDepth: colorDepth,
      pixelRatio: pixelRatio,
      cpuCores: cpuCores,
      deviceMemoryGb: deviceMemoryGb,
      touchPoints: touchPoints,
      language: language || undefined,
      languages: languages,
      platformHint: platformHint || undefined,
      colorScheme: colorScheme || undefined,
      reducedMotion: reducedMotion,
      cookiesEnabled: cookiesEnabled,
      doNotTrack: doNotTrack || undefined,
      connectionType: connectionType || undefined,
      webglRenderer: webglRenderer || undefined,
      canvasHash: canvasHash || undefined,
      webdriver: webdriver,
      outerWidthZero: outerWidthZero,
    };
  }

  var KNOWN_SECTION_LABELS = {
    'trust-metrics-bar': 'Trust Metrics Bar',
    'pillars-auto-drawer': 'Four Pillars Showcase',
    'industries-section': 'Industries We Serve',
    'lead-gen-engine': '7-Stage Lead Gen Engine',
    'quality-sla-ledger': 'Quality SLA Ledger',
    'quality-sla': 'Quality SLA Ledger',
    'implementation-roadmap': 'Implementation Roadmap',
    'home-about-teaser': 'About Insource Teaser',
    'services-catalog': 'Services Catalog',
    'what-sets-us-apart': 'What Sets Us Apart',
    'success-partners': 'Success Partners',
    'our-approach': '5-Step Approach',
    'pricing-faq': 'Pricing FAQs',
    'blog-article-body': 'Article Body',
    'service-matrix-heading': 'Service Matrix',
    'service-contrast-heading': 'Approach Comparison',
    'service-cadence-heading': 'Operating Cadence',
    'service-tiers-heading': 'Service Tiers',
    'service-capabilities-heading': 'Core Capabilities',
    'service-scope-heading': 'Operating Scope',
    'service-faq-heading': 'Service FAQs',
    'related-services-heading': 'Related Services',
  };

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function resolveSectionMeta(el, idx) {
    var explicit = el.getAttribute('data-track-section');
    var id = el.id || '';
    var labelledBy = el.getAttribute('aria-labelledby') || '';

    if (explicit) {
      return { key: slugify(explicit) || 'section-' + idx, label: explicit.slice(0, 72) };
    }
    if (id && KNOWN_SECTION_LABELS[id]) {
      return { key: id, label: KNOWN_SECTION_LABELS[id] };
    }
    if (labelledBy && KNOWN_SECTION_LABELS[labelledBy]) {
      return { key: labelledBy.replace(/-heading$/, ''), label: KNOWN_SECTION_LABELS[labelledBy] };
    }

    var heading = labelledBy ? document.getElementById(labelledBy) : el.querySelector('h1, h2');
    var headingText = heading ? (heading.textContent || '').replace(/\s+/g, ' ').trim() : '';

    if (idx === 0) {
      return {
        key: id || 'hero',
        label: 'Hero Section',
      };
    }

    if (headingText) {
      var cleanLabel = headingText.length > 52 ? headingText.slice(0, 49) + '…' : headingText;
      var key = id || slugify(headingText) || 'section-' + (idx + 1);
      return { key: key, label: cleanLabel };
    }

    if (id) {
      return {
        key: id,
        label: id.replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }),
      };
    }
    return null;
  }

  var visitId = makeId();
  var sessionId = getSessionId();
  var locale = getLocale();
  var timezone = getTimezone();
  var utmSource = getUtmSource();
  var referrerHost = getExternalReferrerHost();
  var staticFingerprint = collectStaticFingerprint(timezone);

  var maxScrollPct = 0;
  var sectionMap = new Map();
  var pendingClicks = [];
  var fetchLaterController = null;
  var initialLiveSent = false;

  function updateScrollDepth() {
    var docEl = document.documentElement;
    var scrollHeight = Math.max(docEl.scrollHeight, document.body ? document.body.scrollHeight : 0);
    var viewportH = window.innerHeight || docEl.clientHeight || 0;
    if (scrollHeight <= 0) return;
    var pct = Math.min(100, Math.round(((window.scrollY + viewportH) / scrollHeight) * 100));
    if (pct > maxScrollPct) {
      maxScrollPct = pct;
    }
  }

  function flushSectionTimers(nowMs) {
    sectionMap.forEach(function (entry) {
      if (entry.visibleSince !== null) {
        entry.dwellMs += Math.max(0, nowMs - entry.visibleSince);
        entry.visibleSince = document.visibilityState === 'visible' ? nowMs : null;
      }
    });
  }

  function buildPayload(includeClicks) {
    var nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    flushSectionTimers(nowMs);

    var sections = [];
    sectionMap.forEach(function (entry) {
      if (entry.dwellMs >= 700) {
        sections.push({
          key: entry.key,
          label: entry.label,
          dwellMs: Math.round(entry.dwellMs),
        });
      }
    });

    var vpW = window.innerWidth || 0;
    var vpH = window.innerHeight || 0;
    var fpSnapshot = Object.assign({}, staticFingerprint, {
      viewportRes: vpW > 0 && vpH > 0 ? String(vpW) + 'x' + String(vpH) : undefined,
      interactionCount: interactionCount,
    });

    var payload = {
      visitId: visitId,
      sessionId: sessionId,
      path: pathname,
      locale: locale,
      durationMs: getTotalForegroundTime(),
      maxScrollPct: maxScrollPct,
      timezone: timezone,
      utmSource: utmSource,
      referrerHost: referrerHost,
      fingerprint: fpSnapshot,
      sections: sections,
    };

    if (includeClicks && pendingClicks.length > 0) {
      payload.clicks = pendingClicks.slice(0, 10);
    }

    return payload;
  }

  function scheduleFetchLater() {
    try {
      if (fetchLaterController) {
        fetchLaterController.abort();
      }
      fetchLaterController = typeof AbortController === 'function' ? new AbortController() : null;
      var body = JSON.stringify(buildPayload(true));
      var opts = {
        method: 'POST',
        body: body,
      };
      if (fetchLaterController) {
        opts.signal = fetchLaterController.signal;
      }
      globalThis.fetchLater(ENDPOINT, opts);
    } catch (e) {}
  }

  function sendImmediateSnapshot(drainClicks) {
    try {
      var payload = buildPayload(true);
      if (drainClicks) {
        pendingClicks = [];
      }
      var body = JSON.stringify(payload);
      if (typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      } else if (typeof fetch === 'function') {
        fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: body,
          keepalive: true,
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function initSectionObserver() {
    if (!('IntersectionObserver' in window)) return;
    var root = document.getElementById('main-content') || document.querySelector('main');
    if (!root) return;

    var nodes = Array.prototype.slice.call(
      root.querySelectorAll(':scope > section, #blog-article-body')
    );
    if (!nodes.length) return;

    var elToKey = new WeakMap();
    nodes.forEach(function (el, idx) {
      var meta = resolveSectionMeta(el, idx);
      if (!meta || sectionMap.has(meta.key)) return;
      sectionMap.set(meta.key, {
        key: meta.key,
        label: meta.label,
        dwellMs: 0,
        visibleSince: null,
      });
      elToKey.set(el, meta.key);
    });

    var observer = new IntersectionObserver(
      function (entries) {
        var nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        entries.forEach(function (entry) {
          var key = elToKey.get(entry.target);
          if (!key) return;
          var rec = sectionMap.get(key);
          if (!rec) return;
          if (entry.isIntersecting && document.visibilityState === 'visible') {
            if (rec.visibleSince === null) rec.visibleSince = nowMs;
          } else if (rec.visibleSince !== null) {
            rec.dwellMs += Math.max(0, nowMs - rec.visibleSince);
            rec.visibleSince = null;
          }
        });
      },
      { threshold: [0.3] }
    );

    nodes.forEach(function (el) {
      if (elToKey.has(el)) observer.observe(el);
    });

    document.addEventListener('visibilitychange', function () {
      var nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (document.visibilityState === 'hidden') {
        flushSectionTimers(nowMs);
      }
    });
  }

  function initInteractionTracking() {
    function bump() {
      if (interactionCount < 99999) {
        interactionCount += 1;
      }
    }
    window.addEventListener('pointerdown', bump, { passive: true });
    window.addEventListener('keydown', bump, { passive: true });
    window.addEventListener('touchstart', bump, { passive: true });
    window.addEventListener('wheel', bump, { passive: true });
  }

  function initClickTracking() {
    document.addEventListener(
      'click',
      function (event) {
        var target = event.target && event.target.closest ? event.target.closest('a[href]') : null;
        if (!target) return;
        var href = target.getAttribute('href') || '';
        if (!href || href === '#' || href.indexOf('javascript:') === 0) return;

        var isTracked =
          href.indexOf('/contact') !== -1 ||
          href.indexOf('mailto:') === 0 ||
          href.indexOf('tel:') === 0 ||
          href.indexOf('/services/') !== -1 ||
          href.indexOf('/pricing') !== -1 ||
          target.classList.contains('bg-primary') ||
          target.className.indexOf('#95eb4b') !== -1;

        if (!isTracked) return;

        var label = (target.getAttribute('aria-label') || target.textContent || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 72);
        if (!label) return;

        pendingClicks.push({ label: label, href: href.slice(0, 180) });
        sendImmediateSnapshot(true);
        scheduleFetchLater();
      },
      { passive: true }
    );
  }

  function boot() {
    updateScrollDepth();
    initSectionObserver();
    initInteractionTracking();
    initClickTracking();

    var scrollTick = false;
    window.addEventListener(
      'scroll',
      function () {
        if (scrollTick) return;
        scrollTick = true;
        window.requestAnimationFrame(function () {
          scrollTick = false;
          updateScrollDepth();
        });
      },
      { passive: true }
    );

    // Queue initial fetchLater snapshot right away & refresh periodically
    window.setTimeout(function () {
      updateScrollDepth();
      scheduleFetchLater();
    }, 1000);

    // Send an immediate fingerprint + engagement snapshot after 2.5s of active foreground viewing
    window.setTimeout(function () {
      if (!initialLiveSent && document.visibilityState === 'visible') {
        initialLiveSent = true;
        updateScrollDepth();
        sendImmediateSnapshot(true);
        scheduleFetchLater();
      }
    }, 2500);

    window.setInterval(function () {
      if (document.visibilityState === 'visible') {
        updateScrollDepth();
        scheduleFetchLater();
      }
    }, 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
