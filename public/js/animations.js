(function () {
  'use strict';

  function isRtlDoc() {
    var docEl = document.documentElement;
    return docEl.dir === 'rtl' || docEl.getAttribute('dir') === 'rtl';
  }

  function getMotionQuery() {
    return window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  }

  function isReducedMotion() {
    var q = getMotionQuery();
    return Boolean(q && q.matches);
  }

  function isCoarsePointer() {
    return Boolean(
      window.matchMedia &&
        (window.matchMedia('(pointer: coarse)').matches ||
          window.matchMedia('(hover: none)').matches)
    );
  }

  function initThemeController() {
    if (window.InsourceTheme && typeof window.InsourceTheme.bindToggles === 'function') {
      window.InsourceTheme.bindToggles();
      return;
    }

    var toggle = document.getElementById('insource-theme-toggle');
    var darkMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function getSavedTheme() {
      try {
        var val = localStorage.getItem('insource-theme');
        return val === 'winter' || val === 'insource-dark' ? val : null;
      } catch (e) {
        return null;
      }
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.style.colorScheme = theme === 'winter' ? 'light' : 'dark';
      if (toggle) {
        toggle.checked = theme === 'winter';
      }
    }

    var saved = getSavedTheme();
    var initialTheme =
      saved ||
      document.documentElement.getAttribute('data-theme') ||
      (darkMedia && darkMedia.matches ? 'insource-dark' : 'winter');
    applyTheme(initialTheme);

    if (toggle) {
      toggle.addEventListener('change', function () {
        var nextTheme = toggle.checked ? 'winter' : 'insource-dark';
        applyTheme(nextTheme);
        try {
          localStorage.setItem('insource-theme', nextTheme);
        } catch (e) {}
      });
    }

    if (darkMedia && darkMedia.addEventListener) {
      darkMedia.addEventListener('change', function (e) {
        if (getSavedTheme()) return;
        applyTheme(e.matches ? 'insource-dark' : 'winter');
      });
    }
  }

  var activeLenis = null;

  function lockPreloaderScroll() {
    if (activeLenis && typeof activeLenis.stop === 'function') {
      activeLenis.stop();
    }
  }

  function unlockPreloaderScroll() {
    if (activeLenis && typeof activeLenis.start === 'function') {
      activeLenis.start();
    }
  }

  function initSmoothScroll() {
    var hasGSAP = typeof window.gsap !== 'undefined';
    var hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

    if (hasGSAP && hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Skip Lenis on reduced motion or coarse-pointer touch viewports for native 60fps scrolling
    if (isReducedMotion() || isCoarsePointer()) return;

    if (typeof window.Lenis !== 'undefined') {
      var lenis = new window.Lenis({
        duration: 0.8,
        easing: function (t) {
          return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        },
        wheelMultiplier: 1.18,
        smoothWheel: true,
        smoothTouch: false,
        syncTouch: false,
      });

      activeLenis = lenis;
      if (document.documentElement.getAttribute('data-preloader') === 'active') {
        lenis.stop();
      }

      if (hasScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
      }

      var rafId = null;
      var gsapTickerFn = null;

      if (hasGSAP && window.gsap.ticker) {
        gsapTickerFn = function (time) {
          if (lenis) {
            lenis.raf(time * 1000);
          }
        };
        window.gsap.ticker.add(gsapTickerFn);
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          if (!lenis) return;
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        }
        rafId = requestAnimationFrame(raf);
      }

      var motionQuery = getMotionQuery();
      if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener('change', function (e) {
          if (e.matches && lenis) {
            if (gsapTickerFn && hasGSAP && window.gsap.ticker) {
              window.gsap.ticker.remove(gsapTickerFn);
              gsapTickerFn = null;
            }
            if (rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
            if (typeof lenis.destroy === 'function') {
              lenis.destroy();
            }
            if (activeLenis === lenis) {
              activeLenis = null;
            }
            lenis = null;
          }
        });
      }
    }
  }

  function initFeatureShowcase() {
    var leftFrame = document.getElementById('left-card-frame');
    var rightFrame = document.getElementById('right-card-frame');
    var stepsContainer = document.getElementById('steps-container');
    var rows = stepsContainer ? stepsContainer.querySelectorAll('.step-row') : [];
    var counterEl = document.getElementById('pillars-slide-counter');
    var btnPrev = document.getElementById('pillars-btn-prev');
    var btnNext = document.getElementById('pillars-btn-next');
    var captionNum = document.getElementById('showcase-caption-num');
    var captionTitle = document.getElementById('showcase-caption-title');
    var captionStatVal = document.getElementById('showcase-caption-statval');
    var activeDesc = document.getElementById('showcase-active-desc');
    var stat1Val = document.getElementById('showcase-stat1-val');
    var stat1Label = document.getElementById('showcase-stat1-label');
    var stat2Val = document.getElementById('showcase-stat2-val');
    var stat2Label = document.getElementById('showcase-stat2-label');
    var activeLink = document.getElementById('showcase-active-link');
    var linkTitle = document.getElementById('showcase-link-title');

    if (!leftFrame || !rightFrame || !stepsContainer || !rows.length) return;

    var leftImages = leftFrame.querySelectorAll('.showcase-img-left');
    var rightImages = rightFrame.querySelectorAll('.showcase-img-right');
    var totalSteps = rows.length;
    var activeIndex = 0;
    var isPaused = false;
    var intervalMs = 3500;
    var animFrameId = null;
    var lastTickTime = null;
    var elapsed = 0;
    var hasRenderedOnce = false;

    var motionQuery = getMotionQuery();
    var prefersReducedMotion = Boolean(motionQuery && motionQuery.matches);

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        prefersReducedMotion = e.matches;
        if (prefersReducedMotion) {
          stopAutoCycle();
          updateProgressBar(0);
        } else if (!isPaused) {
          startAutoCycle();
        }
      });
    }

    function formatNum(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function updateProgressBar(progress) {
      var activeRow = rows[activeIndex];
      if (!activeRow) return;
      var bar = activeRow.querySelector('.step-bar');
      if (bar) {
        bar.id = 'pillars-progress-bar';
        bar.style.transition = 'none';
        bar.style.width = (progress * 100) + '%';
      }
    }

    function renderState() {
      // 1. Toggle left stacked images with crossfade & scale
      leftImages.forEach(function (img) {
        var isMatch = Number(img.dataset.index) === activeIndex;
        img.classList.toggle('opacity-100', isMatch);
        img.classList.toggle('scale-100', isMatch);
        img.classList.toggle('z-10', isMatch);
        img.classList.toggle('pointer-events-auto', isMatch);
        img.classList.toggle('opacity-0', !isMatch);
        img.classList.toggle('scale-105', !isMatch);
        img.classList.toggle('z-0', !isMatch);
        img.classList.toggle('pointer-events-none', !isMatch);
      });

      // 2. Toggle right stacked images with crossfade & scale
      rightImages.forEach(function (img) {
        var isMatch = Number(img.dataset.index) === activeIndex;
        img.classList.toggle('opacity-100', isMatch);
        img.classList.toggle('scale-100', isMatch);
        img.classList.toggle('z-10', isMatch);
        img.classList.toggle('pointer-events-auto', isMatch);
        img.classList.toggle('opacity-0', !isMatch);
        img.classList.toggle('scale-105', !isMatch);
        img.classList.toggle('z-0', !isMatch);
        img.classList.toggle('pointer-events-none', !isMatch);
      });

      // 3. Toggle step row active state (color only, constant height, zero layout shift)
      rows.forEach(function (row, idx) {
        var isMatch = idx === activeIndex;
        row.setAttribute('aria-selected', isMatch ? 'true' : 'false');

        var title = row.querySelector('.step-title');
        if (title) {
          title.classList.toggle('text-base-content', isMatch);
          title.classList.toggle('text-base-content/40', !isMatch);
        }

        var badge = row.querySelector('.step-badge');
        if (badge) {
          badge.classList.toggle('opacity-100', isMatch);
          badge.classList.toggle('opacity-0', !isMatch);
        }

        var bar = row.querySelector('.step-bar');
        if (bar) {
          if (isMatch) {
            bar.id = 'pillars-progress-bar';
            if (isPaused) {
              bar.style.transition = 'width 200ms ease-out';
              bar.style.width = '100%';
            } else {
              bar.style.transition = 'none';
              bar.style.width = '0%';
            }
          } else {
            if (bar.id === 'pillars-progress-bar') bar.removeAttribute('id');
            bar.style.transition = 'none';
            bar.style.width = '0%';
          }
        }
      });

      // 4. Update counter & card captions from DOM dataset
      if (counterEl) {
        counterEl.textContent = formatNum(activeIndex + 1) + ' / ' + formatNum(totalSteps);
      }
      var activeRow = rows[activeIndex];
      if (activeRow) {
        var ds = activeRow.dataset;
        if (captionNum && ds.num) captionNum.textContent = ds.num;
        if (captionTitle && ds.title) captionTitle.textContent = ds.title;
        if (captionStatVal && ds.stat) captionStatVal.textContent = ds.stat;

        // 5. Update active summary & metrics panel
        if (activeDesc && ds.desc) {
          activeDesc.textContent = ds.desc;
          if (hasRenderedOnce && !prefersReducedMotion && typeof window.anime !== 'undefined') {
            window.anime.remove(activeDesc);
            window.anime({
              targets: activeDesc,
              translateY: [6, 0],
              opacity: [0.55, 1],
              duration: 320,
              easing: 'easeOutCubic',
            });
          }
        }
        if (stat1Val && ds.stat1Val) stat1Val.textContent = ds.stat1Val;
        if (stat1Label && ds.stat1Label) stat1Label.textContent = ds.stat1Label;
        if (stat2Val && ds.stat2Val) stat2Val.textContent = ds.stat2Val;
        if (stat2Label && ds.stat2Label) stat2Label.textContent = ds.stat2Label;
        if (activeLink && ds.href) activeLink.href = ds.href;
        if (linkTitle && ds.title) linkTitle.textContent = ds.title.replace(' Operations', '');
      }

      hasRenderedOnce = true;
    }

    function setActive(index) {
      activeIndex = ((index % totalSteps) + totalSteps) % totalSteps;
      elapsed = 0;
      lastTickTime = null;
      renderState();
      if (!isPaused && !prefersReducedMotion) {
        updateProgressBar(0);
      }
    }

    function tick(timestamp) {
      if (isPaused || prefersReducedMotion) {
        animFrameId = null;
        return;
      }
      if (lastTickTime === null) {
        lastTickTime = timestamp;
      }
      var delta = timestamp - lastTickTime;
      lastTickTime = timestamp;
      elapsed += delta;

      var progress = Math.min(Math.max(elapsed / intervalMs, 0), 1);
      updateProgressBar(progress);

      if (elapsed >= intervalMs) {
        setActive(activeIndex + 1);
      }
      animFrameId = requestAnimationFrame(tick);
    }

    function startAutoCycle() {
      if (prefersReducedMotion) return;
      isPaused = false;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      lastTickTime = null;
      updateProgressBar(Math.min(Math.max(elapsed / intervalMs, 0), 1));
      animFrameId = requestAnimationFrame(tick);
    }

    function stopAutoCycle() {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      lastTickTime = null;
    }

    // Attach step row interactions
    rows.forEach(function (row, idx) {
      // Hover override: pause timer & immediately lock onto hovered item
      row.addEventListener('mouseenter', function () {
        isPaused = true;
        stopAutoCycle();
        setActive(idx);
        var bar = row.querySelector('.step-bar');
        if (bar) {
          bar.style.transition = prefersReducedMotion ? 'none' : 'width 200ms ease-out';
          bar.style.width = '100%';
        }
      });

      // Click to select
      row.addEventListener('click', function () {
        isPaused = true;
        stopAutoCycle();
        setActive(idx);
        var bar = row.querySelector('.step-bar');
        if (bar) {
          bar.style.transition = prefersReducedMotion ? 'none' : 'width 200ms ease-out';
          bar.style.width = '100%';
        }
      });

      // Keyboard accessible tab controls (ArrowDown preserved, horizontal arrows mirrored in RTL)
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(idx);
          var bar = row.querySelector('.step-bar');
          if (bar) {
            bar.style.transition = prefersReducedMotion ? 'none' : 'width 200ms ease-out';
            bar.style.width = '100%';
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(activeIndex + 1);
          var nextRowDown = rows[activeIndex];
          if (nextRowDown) nextRowDown.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(activeIndex - 1);
          var prevRowUp = rows[activeIndex];
          if (prevRowUp) prevRowUp.focus();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(isRtlDoc() ? activeIndex - 1 : activeIndex + 1);
          var nextRowRight = rows[activeIndex];
          if (nextRowRight) nextRowRight.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(isRtlDoc() ? activeIndex + 1 : activeIndex - 1);
          var prevRowLeft = rows[activeIndex];
          if (prevRowLeft) prevRowLeft.focus();
        }
      });
    });

    // Pause on keyboard focus inside tab container; resume on focusout
    stepsContainer.addEventListener('focusin', function () {
      isPaused = true;
      stopAutoCycle();
    });
    stepsContainer.addEventListener('focusout', function (e) {
      if (!stepsContainer.contains(e.relatedTarget)) {
        isPaused = false;
        elapsed = 0;
        if (!prefersReducedMotion) {
          startAutoCycle();
        }
      }
    });

    // Hover out of the entire list -> resume auto-cycle cleanly without jump
    stepsContainer.addEventListener('mouseleave', function () {
      isPaused = false;
      elapsed = 0;
      if (prefersReducedMotion) {
        stopAutoCycle();
        return;
      }
      var activeRow = rows[activeIndex];
      var bar = activeRow ? activeRow.querySelector('.step-bar') : null;
      if (bar) {
        bar.style.transition = 'none';
        bar.style.width = '0%';
      }
      startAutoCycle();
    });

    // Outer showcase container hover pause/resume
    var showcaseSection = document.getElementById('pillars-auto-drawer');
    if (showcaseSection) {
      showcaseSection.addEventListener('mouseleave', function () {
        isPaused = false;
        elapsed = 0;
        if (prefersReducedMotion) {
          stopAutoCycle();
          return;
        }
        var activeRow = rows[activeIndex];
        var bar = activeRow ? activeRow.querySelector('.step-bar') : null;
        if (bar) {
          bar.style.transition = 'none';
          bar.style.width = '0%';
        }
        startAutoCycle();
      });
    }

    // Prev / Next manual navigation buttons
    if (btnPrev) {
      btnPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        setActive(activeIndex - 1);
        if (!isPaused && !prefersReducedMotion) {
          startAutoCycle();
        }
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function (e) {
        e.stopPropagation();
        setActive(activeIndex + 1);
        if (!isPaused && !prefersReducedMotion) {
          startAutoCycle();
        }
      });
    }

    // Touch swipe support on BOTH card frames (mirrored in RTL)
    [leftFrame, rightFrame].forEach(function (frame) {
      if (!frame) return;
      var touchStartX = 0;
      var touchStartY = 0;
      frame.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length > 0) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      frame.addEventListener('touchend', function (e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
          var deltaX = e.changedTouches[0].clientX - touchStartX;
          var deltaY = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
            var goNext = isRtlDoc() ? deltaX > 0 : deltaX < 0;
            setActive(goNext ? activeIndex + 1 : activeIndex - 1);
            if (!isPaused && !prefersReducedMotion) {
              startAutoCycle();
            }
          }
        }
      }, { passive: true });
    });

    // Initial render & start auto-cycle
    renderState();
    if (!prefersReducedMotion) {
      startAutoCycle();
    }
  }

  function initServicePillarShowcase() {
    initFeatureShowcase();
  }

  function initHeroTimeline() {
    var heroH1 = document.querySelector('.hero-h1');
    var eyebrow = document.querySelector('.hero-eyebrow');
    var heroDesc = document.querySelector('.hero-desc');
    var heroCtas = document.querySelector('.hero-ctas');
    var heroPanel = document.querySelector('.hero-panel');
    var heroMedia =
      document.getElementById('hero-media-stage') ||
      document.querySelector('section:first-child img[fetchpriority="high"]');

    function forceHeroVisible() {
      [eyebrow, heroH1, heroDesc, heroCtas, heroPanel, heroMedia].forEach(function (el) {
        if (!el) return;
        if (typeof window.anime !== 'undefined') {
          window.anime.remove(el);
        }
        if (el.dataset && el.dataset.videoActive === 'true') return;
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      if (heroH1) {
        var inners = heroH1.querySelectorAll('.hero-word-inner');
        inners.forEach(function (el) {
          if (typeof window.anime !== 'undefined') {
            window.anime.remove(el);
          }
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
      }
    }

    if (isReducedMotion() || typeof window.anime === 'undefined') {
      forceHeroVisible();
      return;
    }

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          forceHeroVisible();
        }
      });
    }

    var revealTargets = [];

    if (heroH1 && !heroH1.dataset.splitDone) {
      heroH1.dataset.splitDone = 'true';
      var underlineLast = heroH1.hasAttribute('data-underline-last');
      var tokens = [];

      function collectHeroTokens(node, inheritedClass, inheritedTag) {
        if (node.nodeType === 3) {
          var parts = (node.nodeValue || '').trim().split(/\s+/).filter(Boolean);
          parts.forEach(function (w) {
            tokens.push({ word: w, extraClass: inheritedClass, isItalicTag: inheritedTag === 'EM' });
          });
        } else if (node.nodeType === 1) {
          if (node.tagName === 'BR') {
            tokens.push({ isBreak: true });
            return;
          }
          var cls = [inheritedClass, node.getAttribute('class') || '']
            .join(' ')
            .replace(/\binline-block\b/g, '')
            .trim();
          var tag = node.tagName === 'EM' ? 'EM' : inheritedTag;
          for (var c = 0; c < node.childNodes.length; c++) {
            collectHeroTokens(node.childNodes[c], cls, tag);
          }
        }
      }

      for (var n = 0; n < heroH1.childNodes.length; n++) {
        collectHeroTokens(heroH1.childNodes[n], '', '');
      }

      var wordIndices = [];
      tokens.forEach(function (t, i) {
        if (!t.isBreak) wordIndices.push(i);
      });
      var lastWordTokenIdx = wordIndices.length ? wordIndices[wordIndices.length - 1] : -1;

      if (wordIndices.length > 0) {
        var frag = document.createDocumentFragment();
        tokens.forEach(function (tok, idx) {
          if (tok.isBreak) {
            frag.appendChild(document.createElement('br'));
            return;
          }
          var isLastAccent = underlineLast && idx === lastWordTokenIdx;
          var mask = document.createElement('span');
          mask.className =
            'hero-word-mask inline-block overflow-hidden align-bottom py-[0.14em] -my-[0.14em]';
          mask.style.paddingBlock = isLastAccent ? '0.14em 0.24em' : '0.14em';
          mask.style.marginBlock = isLastAccent ? '-0.14em -0.24em' : '-0.14em';

          var inner = document.createElement(tok.isItalicTag ? 'em' : 'span');
          var innerClasses = ['hero-word-inner', 'inline-block'];
          if (tok.extraClass) innerClasses.push(tok.extraClass);
          if (isLastAccent && innerClasses.join(' ').indexOf('hero-accent-word') === -1) {
            innerClasses.push('hero-accent-word');
          }
          inner.className = innerClasses.join(' ');
          inner.textContent = tok.word;
          mask.appendChild(inner);
          frag.appendChild(mask);

          var nextTok = tokens[idx + 1];
          if (nextTok && !nextTok.isBreak) {
            frag.appendChild(document.createTextNode(' '));
          }
        });
        heroH1.textContent = '';
        heroH1.appendChild(frag);
        revealTargets = Array.prototype.slice.call(
          heroH1.querySelectorAll('.hero-word-inner')
        );
      }
    }

    var tl = window.anime.timeline({
      easing: 'easeOutExpo',
    });

    if (heroMedia) {
      tl.add(
        {
          targets: heroMedia,
          scale: [1.06, 1.01],
          duration: 1300,
          easing: 'easeOutExpo',
        },
        0
      );
    }

    if (eyebrow) {
      tl.add(
        {
          targets: eyebrow,
          translateY: [14, 0],
          opacity: [0, 1],
          duration: 500,
        },
        60
      );
    }

    if (revealTargets.length > 0) {
      tl.add(
        {
          targets: revealTargets,
          translateY: ['108%', '0%'],
          opacity: [0, 1],
          easing: 'easeOutQuint',
          duration: 750,
          delay: window.anime.stagger(40),
        },
        140
      );
    }

    if (heroPanel) {
      tl.add(
        {
          targets: heroPanel,
          translateY: [24, 0],
          opacity: [0, 1],
          duration: 720,
          easing: 'easeOutExpo',
        },
        220
      );
    }

    if (heroDesc) {
      tl.add(
        {
          targets: heroDesc,
          translateY: [14, 0],
          opacity: [0, 1],
          duration: 550,
        },
        320
      );
    }

    if (heroCtas) {
      tl.add(
        {
          targets: heroCtas,
          translateY: [12, 0],
          opacity: [0, 1],
          duration: 550,
        },
        420
      );
    }
  }

  function initFaqAccordions() {
    var items = document.querySelectorAll('details.faq-item');
    if (!items.length) return;

    items.forEach(function (details) {
      details.addEventListener('toggle', function () {
        if (!details.open || isReducedMotion() || typeof window.anime === 'undefined') return;
        var body = details.querySelector('.faq-body');
        if (!body) return;
        window.anime.remove(body);
        window.anime({
          targets: body,
          translateY: [-6, 0],
          opacity: [0, 1],
          duration: 320,
          easing: 'easeOutCubic',
        });
      });
    });
  }

  function initCardMicroInteractions() {
    if (isReducedMotion() || isCoarsePointer() || typeof window.anime === 'undefined') return;

    var cards = document.querySelectorAll('.insource-card');
    cards.forEach(function (card) {
      var arrow = card.querySelector('.card-arrow');
      var indexEl = card.querySelector('.card-index');

      card.addEventListener(
        'mouseenter',
        function () {
          var dirSign = isRtlDoc() ? -1 : 1;
          if (arrow) {
            window.anime.remove(arrow);
            window.anime({
              targets: arrow,
              translateX: [0, 3 * dirSign],
              translateY: [0, -3],
              duration: 300,
              easing: 'easeOutCubic',
            });
          }
          if (indexEl) {
            window.anime.remove(indexEl);
            window.anime({
              targets: indexEl,
              translateX: [0, 2 * dirSign],
              duration: 300,
              easing: 'easeOutCubic',
            });
          }
        },
        { passive: true }
      );

      card.addEventListener(
        'mouseleave',
        function () {
          if (arrow) {
            window.anime.remove(arrow);
            window.anime({
              targets: arrow,
              translateX: 0,
              translateY: 0,
              duration: 300,
              easing: 'easeOutCubic',
            });
          }
          if (indexEl) {
            window.anime.remove(indexEl);
            window.anime({
              targets: indexEl,
              translateX: 0,
              duration: 300,
              easing: 'easeOutCubic',
            });
          }
        },
        { passive: true }
      );
    });
  }

  function observeOnce(element, callback, rootMargin) {
    if (!element) return;
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              obs.unobserve(entry.target);
              callback();
            }
          });
        },
        { rootMargin: rootMargin || '0px 0px -10% 0px', threshold: 0.1 }
      );
      observer.observe(element);
    } else {
      callback();
    }
  }

  function initStatCountersAndProgressLines() {
    var reduced = isReducedMotion();
    var hasAnime = typeof window.anime !== 'undefined';
    var hasGsap =
      typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    // 1. Stat Counters (skip animation cleanly under reduced motion)
    var counters = document.querySelectorAll('.stat-counter');
    counters.forEach(function (el) {
      var targetVal = parseFloat(el.getAttribute('data-target') || '0');
      var suffix = el.getAttribute('data-suffix') || '';
      if (!targetVal) return;

      if (reduced || !hasAnime) {
        el.dataset.counted = 'true';
        return;
      }

      observeOnce(el, function () {
        if (el.dataset.counted === 'true') return;
        el.dataset.counted = 'true';
        var obj = { val: 0 };
        var roundFactor = targetVal % 1 === 0 ? 1 : 10;
        window.anime({
          targets: obj,
          val: targetVal,
          round: roundFactor,
          easing: 'easeOutExpo',
          duration: 1800,
          update: function () {
            el.textContent = obj.val + suffix;
          },
        });
      });
    });

    // 2. SLA-to-Lead-Gen S-Curve SVG Scroll Draw-In
    var slaSvg = document.getElementById('sla-connector-svg');
    var slaPath = slaSvg ? slaSvg.querySelector('.sla-connector-path') : null;
    if (slaSvg && slaPath) {
      var pathLen =
        typeof slaPath.getTotalLength === 'function' ? slaPath.getTotalLength() : 0;
      if (!pathLen || !isFinite(pathLen)) pathLen = 320;
      slaPath.style.setProperty('--sla-path-length', String(pathLen));

      if (reduced) {
        slaPath.style.strokeDasharray = 'none';
        slaPath.style.strokeDashoffset = '0';
        slaPath.classList.add('is-drawn');
      } else if (hasGsap && window.innerWidth >= 1024) {
        slaPath.style.strokeDasharray = String(pathLen);
        slaPath.style.strokeDashoffset = String(pathLen);
        window.gsap.to(slaPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: slaSvg,
            start: 'top 85%',
            end: 'bottom 45%',
            scrub: 0.4,
          },
        });
      } else {
        slaPath.setAttribute('data-sla-ready', 'true');
        observeOnce(slaSvg, function () {
          if (hasAnime) {
            window.anime({
              targets: slaPath,
              strokeDashoffset: [pathLen, 0],
              duration: 950,
              easing: 'easeOutCubic',
              complete: function () {
                slaPath.classList.add('is-drawn');
              },
            });
          } else {
            slaPath.classList.add('is-drawn');
          }
        });
      }
    }

    // 3. GPU-Composited Pipeline & Roadmap Progress Lines (scaleY / scaleX)
    var pipelineLines = document.querySelectorAll('.pipeline-progress-line');
    pipelineLines.forEach(function (line) {
      line.style.height = '100%';
      line.style.transformOrigin = 'top center';
      line.style.willChange = 'transform';

      if (reduced) {
        line.style.transform = 'scaleY(1)';
        return;
      }

      line.style.transform = 'scaleY(0)';
      if (hasGsap) {
        window.gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: line.parentElement || line,
              start: 'top 78%',
              end: 'bottom 58%',
              scrub: 0.35,
            },
          }
        );
      } else {
        observeOnce(line, function () {
          if (hasAnime) {
            window.anime({
              targets: line,
              scaleY: [0, 1],
              easing: 'easeOutExpo',
              duration: 1100,
            });
          } else {
            line.style.transform = 'scaleY(1)';
          }
        });
      }
    });

    var roadmapLines = document.querySelectorAll('.roadmap-progress-line');
    roadmapLines.forEach(function (line) {
      line.style.width = '100%';
      line.style.transformOrigin = isRtlDoc() ? 'right center' : 'left center';
      line.style.willChange = 'transform';

      if (reduced) {
        line.style.transform = 'scaleX(1)';
        return;
      }

      line.style.transform = 'scaleX(0)';
      observeOnce(line, function () {
        if (hasAnime) {
          window.anime({
            targets: line,
            scaleX: [0, 1],
            easing: 'easeOutExpo',
            duration: 1100,
          });
        } else {
          line.style.transform = 'scaleX(1)';
        }
      });
    });

    // 4. Quality SLA Staggered Row Entrances
    var slaRows = document.querySelectorAll('.sla-row');
    if (slaRows.length > 0) {
      if (reduced || !hasAnime) {
        slaRows.forEach(function (row) {
          row.style.opacity = '1';
          row.style.transform = 'none';
        });
      } else {
        observeOnce(slaRows[0], function () {
          window.anime({
            targets: slaRows,
            translateY: [12, 0],
            opacity: [0, 1],
            delay: window.anime.stagger(55),
            duration: 620,
            easing: 'easeOutExpo',
          });
        });
      }
    }

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (!e.matches) return;
        pipelineLines.forEach(function (line) {
          if (hasAnime) window.anime.remove(line);
          line.style.transform = 'scaleY(1)';
        });
        roadmapLines.forEach(function (line) {
          if (hasAnime) window.anime.remove(line);
          line.style.transform = 'scaleX(1)';
        });
        slaRows.forEach(function (row) {
          if (hasAnime) window.anime.remove(row);
          row.style.opacity = '1';
          row.style.transform = 'none';
        });
        if (slaPath) {
          if (hasAnime) window.anime.remove(slaPath);
          slaPath.style.strokeDasharray = 'none';
          slaPath.style.strokeDashoffset = '0';
          slaPath.classList.add('is-drawn');
        }
      });
    }
  }

  function initContactFormConfirmation() {
    var form = document.getElementById('insource-contact-form');
    var confirmation = document.getElementById('contact-confirmation');
    if (!form || !confirmation) return;

    try {
      var params = new URLSearchParams(window.location.search);
      var prefillEmail = params.get('email');
      if (prefillEmail) {
        var emailInput = form.querySelector('input[type="email"], input[name="workEmail"]');
        if (emailInput && !emailInput.value) {
          emailInput.value = prefillEmail;
        }
      }
    } catch (err) {}

    var submitBtn = form.querySelector('button[type="submit"]');
    var submitTextSpan = submitBtn ? submitBtn.querySelector('span') : null;
    var originalBtnText = submitTextSpan
      ? submitTextSpan.textContent
      : submitBtn
        ? submitBtn.textContent
        : '';

    function getErrorBox() {
      var box = document.getElementById('contact-error');
      if (!box) {
        box = document.createElement('div');
        box.id = 'contact-error';
        box.setAttribute('role', 'alert');
        box.className =
          'hidden p-4 rounded-xl border border-error/40 bg-error/10 text-error text-sm font-medium mb-4';
        form.insertBefore(box, form.firstChild);
      }
      return box;
    }

    function showError(msg) {
      var box = getErrorBox();
      box.textContent = msg;
      box.classList.remove('hidden');
    }

    function clearError() {
      var box = document.getElementById('contact-error');
      if (box) {
        box.textContent = '';
        box.classList.add('hidden');
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearError();

      var fpHidden = form.querySelector('input[name="_clientFp"]');
      if (fpHidden) {
        try {
          var fpObj = {
            tz: '',
            lang: navigator.language || '',
            screen: window.screen ? (window.screen.width + 'x' + window.screen.height) : '',
            viewport: window.innerWidth + 'x' + window.innerHeight,
            cores: typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : undefined,
            mem: typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : undefined,
            platform: (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '',
            webgl: '',
            webdriver: Boolean(navigator.webdriver)
          };
          try { fpObj.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) {}
          try {
            var cv = document.createElement('canvas');
            var gl = cv.getContext('webgl') || cv.getContext('experimental-webgl');
            if (gl) {
              var ext = gl.getExtension('WEBGL_debug_renderer_info');
              if (ext) fpObj.webgl = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').slice(0, 120);
            }
          } catch (err) {}
          fpHidden.value = JSON.stringify(fpObj);
        } catch (err) {}
      }

      var rtl = isRtlDoc();
      var actionUrl = form.getAttribute('action') || '/contact';
      var submittingText =
        form.getAttribute('data-submitting-text') ||
        (rtl ? 'جارٍ إرسال الطلب...' : 'Submitting...');
      var defaultErrorText =
        form.getAttribute('data-error-text') ||
        (rtl
          ? 'تعذر إرسال الطلب. يرجى التحقق من الحقول والمحاولة مرة أخرى.'
          : 'Unable to submit your request. Please check your details and try again.');

      var formData = new FormData(form);
      var payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });
      payload.locale =
        payload.locale || form.getAttribute('data-locale') || (rtl ? 'ar' : 'en');

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        if (submitTextSpan) {
          submitTextSpan.textContent = submittingText;
        }
      }

      fetch(actionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return { ok: false, error: defaultErrorText };
            })
            .then(function (data) {
              return { okHttp: res.ok, data: data };
            });
        })
        .then(function (resp) {
          var result = resp.data;
          if (!resp.okHttp || !result || !result.ok) {
            showError((result && result.error) || defaultErrorText);
            return;
          }

          var nameSpan = document.getElementById('confirm-name');
          var refSpan = document.getElementById('confirm-ref');
          var confirmBodyEl = document.getElementById('confirm-body');
          var sep =
            form.getAttribute('data-confirm-separator') || (rtl ? '، ' : ', ');

          if (nameSpan && result.submission && result.submission.fullName) {
            nameSpan.textContent = sep + result.submission.fullName;
          }
          if (refSpan && result.submission && result.submission.referenceId) {
            refSpan.textContent = result.submission.referenceId;
          }
          var customBody = form.getAttribute('data-confirm-body');
          if (confirmBodyEl && customBody) {
            confirmBodyEl.textContent = customBody;
          }

          confirmation.classList.remove('hidden');
          if (!isReducedMotion() && typeof window.anime !== 'undefined') {
            window.anime.remove(confirmation);
            window.anime({
              targets: confirmation,
              translateY: [-12, 0],
              opacity: [0, 1],
              duration: 600,
              easing: 'easeOutExpo',
            });
          } else {
            confirmation.style.opacity = '1';
            confirmation.style.transform = 'none';
          }

          if (typeof confirmation.scrollIntoView === 'function') {
            confirmation.scrollIntoView({
              behavior: isReducedMotion() ? 'auto' : 'smooth',
              block: 'nearest',
            });
          }
          form.reset();
        })
        .catch(function () {
          showError(defaultErrorText);
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute('aria-busy');
            if (submitTextSpan && originalBtnText) {
              submitTextSpan.textContent = originalBtnText;
            }
          }
        });
    });
  }

  function initNavbarMegaMenu() {
    var shell = document.getElementById('insource-navbar-shell');
    var bar = document.getElementById('insource-navbar-bar');
    var drawer = document.getElementById('insource-mega-drawer');
    var caret = document.getElementById('insource-mega-caret');
    if (!shell || !bar || !drawer) return;

    var triggers = shell.querySelectorAll('[data-mega-trigger]');
    var panels = shell.querySelectorAll('[data-mega-panel]');
    if (!triggers.length || !panels.length) return;

    var closeTimer = null;
    var activeId = null;

    function updateCaretPosition(triggerEl) {
      if (!caret || !triggerEl || !bar) return;
      var barRect = bar.getBoundingClientRect();
      var trigRect = triggerEl.getBoundingClientRect();
      var caretW = caret.getBoundingClientRect().width || 36;
      var minX = 24;
      var maxX = Math.max(minX, Math.round(barRect.width - caretW - 24));
      var rawX = trigRect.left - barRect.left + trigRect.width / 2 - caretW / 2;
      caret.style.right = 'auto';
      caret.style.insetInlineStart = 'auto';
      caret.style.left = Math.min(maxX, Math.max(minX, Math.round(rawX))) + 'px';
      caret.classList.remove('opacity-0');
      caret.classList.add('opacity-100');
    }

    function openPanel(megaId, triggerEl) {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      activeId = megaId;

      triggers.forEach(function (t) {
        var isTarget = t.getAttribute('data-mega-trigger') === megaId;
        t.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
        if (isTarget) {
          t.classList.add('opacity-50');
        } else {
          t.classList.remove('opacity-50');
        }
      });

      panels.forEach(function (p) {
        if (p.getAttribute('data-mega-panel') === megaId) {
          p.classList.remove('hidden');
        } else {
          p.classList.add('hidden');
        }
      });

      drawer.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-1.5');
      drawer.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');

      updateCaretPosition(triggerEl);
    }

    function closeAll() {
      activeId = null;
      triggers.forEach(function (t) {
        t.setAttribute('aria-expanded', 'false');
        t.classList.remove('opacity-50');
      });
      drawer.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
      drawer.classList.add('opacity-0', 'pointer-events-none', 'translate-y-1.5');
      if (caret) {
        caret.classList.remove('opacity-100');
        caret.classList.add('opacity-0');
      }
    }

    function scheduleClose() {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(closeAll, 150);
    }

    triggers.forEach(function (trig) {
      var id = trig.getAttribute('data-mega-trigger');
      trig.addEventListener('mouseenter', function () {
        openPanel(id, trig);
      });
      trig.addEventListener('focus', function () {
        openPanel(id, trig);
      });
    });

    var directNavLinks = bar.querySelectorAll('a[role="menuitem"]:not([data-mega-trigger])');
    directNavLinks.forEach(function (directLink) {
      directLink.addEventListener('mouseenter', function () {
        if (activeId) closeAll();
      });
      directLink.addEventListener('focus', function () {
        if (activeId) closeAll();
      });
    });

    drawer.addEventListener('mouseenter', function () {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    });

    shell.addEventListener('mouseleave', function () {
      scheduleClose();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeId) {
        closeAll();
      }
    });

    window.addEventListener(
      'resize',
      function () {
        if (!activeId) return;
        var activeTrig = shell.querySelector(
          '[data-mega-trigger="' + activeId + '"]'
        );
        if (activeTrig) updateCaretPosition(activeTrig);
      },
      { passive: true }
    );
  }

  function initMobileIndustriesToggle() {
    var toggleBtn = document.getElementById('industries-toggle-btn');
    var toggleText = document.getElementById('industries-toggle-text');
    var toggleIcon = document.getElementById('industries-toggle-icon');
    var extraCards = document.querySelectorAll('[data-mobile-industry-card]');

    if (!toggleBtn || !extraCards.length) return;

    var rtl = isRtlDoc();
    var showMoreText =
      toggleBtn.getAttribute('data-show-more') ||
      (toggleText && toggleText.textContent ? toggleText.textContent.trim() : '') ||
      (rtl ? 'عرض المزيد' : 'Show more');
    var showLessText =
      toggleBtn.getAttribute('data-show-less') || (rtl ? 'عرض أقل' : 'Show less');

    var isExpanded = false;

    toggleBtn.addEventListener('click', function () {
      isExpanded = !isExpanded;
      toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      var reduced = isReducedMotion();

      extraCards.forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-mobile-industry-card') || '0', 10);
        if (idx >= 3) {
          if (isExpanded) {
            card.classList.remove('hidden');
            if (!reduced) {
              card.classList.add('animate-fadeIn');
            } else {
              card.classList.remove('animate-fadeIn');
            }
          } else {
            card.classList.add('hidden');
            card.classList.remove('animate-fadeIn');
          }
        }
      });

      if (toggleText) {
        toggleText.textContent = isExpanded ? showLessText : showMoreText;
      }
      if (toggleIcon) {
        toggleIcon.textContent = isExpanded ? '↑' : '↓';
      }
    });
  }

  function initHeroScrollIndicator() {
    var indicator = document.getElementById('hero-scroll-indicator');
    if (!indicator) return;

    var isHidden = false;
    var threshold = 40;

    function updateVisibility() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollY > threshold) {
        if (!isHidden) {
          isHidden = true;
          indicator.classList.remove('opacity-100', 'pointer-events-auto', 'translate-y-0');
          indicator.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
        }
      } else {
        if (isHidden) {
          isHidden = false;
          indicator.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
          indicator.classList.add('opacity-100', 'pointer-events-auto', 'translate-y-0');
        }
      }
    }

    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateVisibility();
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateVisibility();
  }

  function initProgressiveScrollReveals() {
    var motionQuery = getMotionQuery();
    var prefersReducedMotion = Boolean(motionQuery && motionQuery.matches);

    // Enable js-ready state for progressive reveals
    document.documentElement.classList.add('js-ready');

    function revealAllImmediately() {
      var allReveals = document.querySelectorAll('.reveal-fade-up, .reveal-pop, .reveal-stagger');
      allReveals.forEach(function (el) {
        el.classList.add('is-revealed');
      });
    }

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          revealAllImmediately();
        }
      });
    }

    if (prefersReducedMotion || typeof window.IntersectionObserver === 'undefined') {
      revealAllImmediately();
      return;
    }

    // Configure staggered child transition delays
    var staggerContainers = document.querySelectorAll('.reveal-stagger');
    staggerContainers.forEach(function (container) {
      var children = container.children;
      for (var i = 0; i < children.length; i++) {
        children[i].style.transitionDelay = (i * 70) + 'ms';
      }
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08,
      }
    );

    var revealTargets = document.querySelectorAll('.reveal-fade-up, .reveal-pop, .reveal-stagger');
    revealTargets.forEach(function (el) {
      // Immediate reveal for elements visible above-the-fold on load
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /**
   * Scroll-Stacking Physics for Multi-Deck Sticky Cards
   * Supports:
   * 1. #company-cards-stack (Homepage Operational Excellence deck - dark cards with scale + brightness)
   * 2. #leadgen-workflow-stage / #leadgen-cards-stack (Lead Gen Engine 7-stage pastel cards with scale + depth)
   *
   * Features:
   * - Zero layout thrashing (Phase 1 Batch Read, Phase 2 Compute, Phase 3 Selective Batch Write)
   * - High-luminance protection: pastel cards preserve luminance > 0.65 (applyBrightness: false)
   * - Mobile 60fps: skips filter: blur() and horizontal visual overhang shifts below 768px
   * - RTL mirroring: flips horizontal retraction direction in dir="rtl"
   * - IntersectionObserver: offscreen decks bypass scroll calculation completely
   * - prefers-reduced-motion: reduce support with runtime listener
   */
  function initStackingCardsScroll() {
    var motionQuery = getMotionQuery();
    var reducedMotion = Boolean(motionQuery && motionQuery.matches);

    // Discover all candidate stacking decks
    var deckConfigs = [
      {
        id: 'company',
        container: document.getElementById('company-cards-stack'),
        cardSelector: '.stack-card',
        applyBrightness: true, // Homepage dark cards keep brightness attenuation
        minScale: 0.96,
        minBrightness: 0.85
      },
      {
        id: 'leadgen',
        container: document.getElementById('leadgen-workflow-stage') || document.getElementById('leadgen-cards-stack'),
        cardSelector: '.leadgen-stage-card, .stack-card[data-leadgen-stage]',
        applyBrightness: false, // Pastel cards strictly preserve luminance > 0.65
        minScale: 0.96,
        minBrightness: 1.0
      }
    ];

    var activeDecks = [];

    deckConfigs.forEach(function (cfg) {
      if (!cfg.container) return;
      var cards = cfg.container.querySelectorAll(cfg.cardSelector);
      if (cards.length < 2) return;

      var cardArr = Array.prototype.slice.call(cards);
      activeDecks.push({
        id: cfg.id,
        container: cfg.container,
        cards: cardArr,
        visuals: cardArr.map(function (c) { return c.querySelector('.leadgen-stage-visual'); }),
        contents: cardArr.map(function (c) { return c.querySelector('.leadgen-stage-content'); }),
        sides: cardArr.map(function (c) { return c.getAttribute('data-visual-side') || 'left'; }),
        applyBrightness: cfg.applyBrightness,
        minScale: cfg.minScale,
        minBrightness: cfg.minBrightness,
        isIntersecting: true, // Updated dynamically by IntersectionObserver
        lastTransforms: new Array(cards.length).fill('')
      });
    });

    if (activeDecks.length === 0) return;

    // Reset helper for reduced motion or cleanup
    function resetDecks() {
      activeDecks.forEach(function (deck) {
        deck.lastTransforms.fill('');
        deck.cards.forEach(function (card, idx) {
          card.style.transform = '';
          card.style.filter = '';
          card.style.opacity = '';
          if (deck.visuals[idx]) {
            deck.visuals[idx].style.transform = '';
            deck.visuals[idx].style.opacity = '';
            deck.visuals[idx].style.filter = '';
          }
          if (deck.contents[idx]) {
            deck.contents[idx].style.transform = '';
            deck.contents[idx].style.opacity = '';
          }
        });
      });
    }

    if (reducedMotion) {
      resetDecks();
      return;
    }

    // Set up IntersectionObserver to skip offscreen decks
    if ('IntersectionObserver' in window) {
      var deckObserver = new IntersectionObserver(
        function (entries) {
          var becameVisible = false;
          entries.forEach(function (entry) {
            activeDecks.forEach(function (deck) {
              if (deck.container === entry.target) {
                deck.isIntersecting = entry.isIntersecting;
                if (entry.isIntersecting) becameVisible = true;
              }
            });
          });
          if (becameVisible && !ticking) {
            ticking = true;
            window.requestAnimationFrame(updateAllStacking);
          }
        },
        { rootMargin: '200px 0px 200px 0px' }
      );

      activeDecks.forEach(function (deck) {
        deckObserver.observe(deck.container);
      });
    }

    var ticking = false;

    function updateAllStacking() {
      var windowH = window.innerHeight;
      var triggerDistance = windowH * 0.45;
      var isDesktop = window.innerWidth >= 768;
      var rtlFactor = isRtlDoc() ? -1 : 1;

      activeDecks.forEach(function (deck) {
        if (!deck.isIntersecting) return;

        var cards = deck.cards;
        var totalCards = cards.length;

        // PHASE 1: BATCH READ (Zero layout thrashing - all rects read in one pass)
        var rects = new Array(totalCards);
        for (var r = 0; r < totalCards; r++) {
          rects[r] = cards[r].getBoundingClientRect();
        }

        // PHASE 2: COMPUTE MUTATIONS IN MEMORY
        var newStyles = new Array(totalCards - 1);
        for (var i = 0; i < totalCards - 1; i++) {
          var currentTop = rects[i].top;
          var nextTop = rects[i + 1].top;
          var diff = nextTop - currentTop;
          var cardH = rects[i].height || 240;

          var scale = 1;
          var brightness = 1;
          var overlapProg = 0;
          var deepBuriedOpacity = 1;

          if (diff < triggerDistance && diff > 0) {
            var progress = 1 - (diff / triggerDistance);
            scale = 1 - (0.04 * progress);
            if (deck.applyBrightness) {
              brightness = 1 - (0.15 * progress);
            }
          } else if (diff <= 0) {
            scale = deck.minScale;
            if (deck.applyBrightness) {
              brightness = deck.minBrightness;
            }
          }

          if (deck.id === 'leadgen') {
            var overlapZone = cardH * 1.15;
            if (diff < overlapZone) {
              overlapProg = Math.max(0, Math.min(1, 1 - (diff / overlapZone)));
            }
            // If card[i+2] is also overlapping card[i], fade card[i] out completely so buried cards don't pile up
            if (i + 2 < totalCards) {
              var diff2 = rects[i + 2].top - currentTop;
              if (diff2 < cardH * 0.65) {
                deepBuriedOpacity = Math.max(0, Math.min(1, (diff2 - 12) / (cardH * 0.55)));
              }
            }
          }

          newStyles[i] = {
            scale: scale,
            brightness: brightness,
            overlapProg: overlapProg,
            deepBuriedOpacity: deepBuriedOpacity
          };
        }

        // PHASE 3: BATCH WRITE (Only mutate DOM if transform state changed)
        for (var k = 0; k < totalCards - 1; k++) {
          var card = cards[k];
          var st = newStyles[k];

          var targetTransform = (st.scale < 0.999) ? 'scale(' + st.scale.toFixed(4) + ')' : '';
          var targetFilter = (deck.applyBrightness && st.brightness < 0.999) ? 'brightness(' + st.brightness.toFixed(3) + ')' : '';
          var stateKey = targetTransform + '|' + targetFilter + '|' + st.overlapProg.toFixed(3) + '|' + st.deepBuriedOpacity.toFixed(3) + '|' + (isDesktop ? '1' : '0') + '|' + rtlFactor;

          if (deck.lastTransforms[k] !== stateKey) {
            deck.lastTransforms[k] = stateKey;
            card.style.transform = targetTransform;
            if (deck.applyBrightness) {
              card.style.filter = targetFilter;
            }
            if (deck.id === 'leadgen') {
              card.style.opacity = st.deepBuriedOpacity < 0.999 ? st.deepBuriedOpacity.toFixed(3) : '';

              var visualEl = deck.visuals[k];
              if (visualEl) {
                // Smoothly retract, rotate, scale down, desktop-only blur, and fade out old card's SVG visual
                var vProg = Math.min(1, st.overlapProg / 0.52);
                if (vProg <= 0.005) {
                  visualEl.style.transform = '';
                  visualEl.style.opacity = '';
                  visualEl.style.filter = '';
                } else {
                  var vEased = 1 - Math.pow(1 - vProg, 2.4);
                  var dir = (deck.sides[k] === 'right' ? -1 : 1) * rtlFactor;
                  var tx = isDesktop ? (dir * 56 * vEased).toFixed(1) : '0.0';
                  var ty = (14 * vEased).toFixed(1);
                  var vScale = (1 - 0.55 * vEased).toFixed(3);
                  var rot = (dir * -18 * vEased).toFixed(1);
                  var vOp = Math.max(0, 1 - vProg * 1.12).toFixed(3);

                  visualEl.style.transform = 'translate3d(' + tx + 'px, ' + ty + 'px, 0) scale(' + vScale + ') rotate(' + rot + 'deg)';
                  visualEl.style.opacity = vOp;
                  visualEl.style.filter = '';
                }
              }

              var contentEl = deck.contents[k];
              if (contentEl) {
                var cProg = Math.max(0, Math.min(1, (st.overlapProg - 0.12) / 0.62));
                if (cProg <= 0.005) {
                  contentEl.style.transform = '';
                  contentEl.style.opacity = '';
                } else {
                  var cy = (-12 * cProg).toFixed(1);
                  var cScale = (1 - 0.04 * cProg).toFixed(3);
                  var cOp = Math.max(0, 1 - cProg).toFixed(3);
                  contentEl.style.transform = 'translate3d(0, ' + cy + 'px, 0) scale(' + cScale + ')';
                  contentEl.style.opacity = cOp;
                }
              }
            }
          }
        }
      });

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(updateAllStacking);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Handle runtime reduced-motion toggling
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        reducedMotion = e.matches;
        if (e.matches) {
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onScroll);
          resetDecks();
        } else {
          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', onScroll, { passive: true });
          updateAllStacking();
        }
      });
    }

    // Initial positioning calculation
    updateAllStacking();
  }

  // Alias for modular callers or dedicated test runners
  window.initLeadGenWorkflowStack = initStackingCardsScroll;

  function initBlogAnimations() {
    var motionQuery = getMotionQuery();
    var rtl = isRtlDoc();

    // 1. GPU Reading Progress Bar (#blog-reading-progress)
    var progressBar = document.getElementById('blog-reading-progress');
    if (progressBar) {
      progressBar.style.transformOrigin = rtl ? 'right center' : 'left center';
      progressBar.style.willChange = 'transform';

      var articleEl = document.querySelector('.insource-prose');
      var progressTicking = false;

      function updateReadingProgress() {
        if (isReducedMotion()) {
          progressBar.style.transform = 'scaleX(1)';
          progressTicking = false;
          return;
        }
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
        var ratio = 0;

        if (articleEl) {
          var rect = articleEl.getBoundingClientRect();
          var articleTop = rect.top + scrollTop;
          var totalScrollable = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.55);
          ratio = (scrollTop - articleTop + window.innerHeight * 0.2) / totalScrollable;
        } else {
          var docScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          ratio = scrollTop / docScrollable;
        }

        var clamped = Math.max(0, Math.min(1, ratio));
        progressBar.style.transform = 'scaleX(' + clamped.toFixed(4) + ')';
        progressTicking = false;
      }

      function onProgressScroll() {
        if (!progressTicking) {
          window.requestAnimationFrame(updateReadingProgress);
          progressTicking = true;
        }
      }

      if (isReducedMotion()) {
        progressBar.style.transform = 'scaleX(1)';
      } else {
        window.addEventListener('scroll', onProgressScroll, { passive: true });
        window.addEventListener('resize', onProgressScroll, { passive: true });
        updateReadingProgress();
      }

      if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener('change', function (e) {
          if (e.matches) {
            progressBar.style.transform = 'scaleX(1)';
          } else {
            updateReadingProgress();
          }
        });
      }
    }

    // 2. Blog Dispatch Cards Stagger (skip cards inside .reveal-stagger to avoid CSS-transition collision)
    var allBlogCards = document.querySelectorAll('.blog-dispatch-card');
    var standaloneCards = Array.prototype.filter.call(allBlogCards, function (card) {
      return !card.closest('.reveal-stagger');
    });

    if (standaloneCards.length > 0) {
      function forceCardsVisible() {
        standaloneCards.forEach(function (card) {
          if (typeof window.anime !== 'undefined') {
            window.anime.remove(card);
          }
          card.style.opacity = '1';
          card.style.transform = 'none';
        });
      }

      if (isReducedMotion() || typeof window.anime === 'undefined') {
        forceCardsVisible();
        return;
      }

      if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener('change', function (e) {
          if (e.matches) {
            forceCardsVisible();
          }
        });
      }

      var belowFoldCards = standaloneCards.filter(function (card) {
        return card.getBoundingClientRect().top > window.innerHeight * 0.95;
      });

      if (belowFoldCards.length > 0 && 'IntersectionObserver' in window) {
        belowFoldCards.forEach(function (card) {
          card.style.opacity = '0';
          card.style.transform = 'translate3d(0, 20px, 0) scale(0.985)';
        });

        observeOnce(belowFoldCards[0], function () {
          if (isReducedMotion()) {
            forceCardsVisible();
            return;
          }
          window.anime({
            targets: belowFoldCards,
            translateY: [20, 0],
            scale: [0.985, 1],
            opacity: [0, 1],
            delay: window.anime.stagger(70),
            duration: 540,
            easing: 'easeOutExpo',
          });
        });
      }
    }
  }

  function initTrustMetricsStaircase() {
    var bar = document.getElementById('trust-metrics-bar');
    if (!bar) return;
    var cards = bar.querySelectorAll('.metric-card');
    if (cards.length < 4) return;

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.matches) {
      cards.forEach(function (c) { c.style.transform = 'none'; });
      return;
    }

    // Let native CSS scroll-driven animations execute on compositor if supported
    if (window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
      return;
    }

    // Progressive enhancement fallback for non-supporting browsers
    var ticking = false;
    var offsets = [0, -28, -56, -84];

    function update() {
      if (window.innerWidth < 768) {
        cards.forEach(function (c) { c.style.transform = 'none'; });
        ticking = false;
        return;
      }

      var rect = bar.getBoundingClientRect();
      var windowH = window.innerHeight;
      var enterY = windowH;
      var exitY = windowH * 0.35;
      var progress = 0;

      if (rect.top >= enterY) {
        progress = 0;
      } else if (rect.top <= exitY) {
        progress = 1;
      } else {
        progress = Math.max(0, Math.min(1, (enterY - rect.top) / (enterY - exitY)));
      }

      // Apply keyframe buffer: 0 to 15% scroll progress holds at 0
      var easedProgress = progress <= 0.15 ? 0 : (progress - 0.15) / 0.85;

      cards.forEach(function (card, idx) {
        var dy = offsets[idx] * easedProgress;
        card.style.transform = 'translate3d(0, ' + dy.toFixed(2) + 'px, 0)';
      });

      ticking = false;
    }

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          cards.forEach(function (c) { c.style.transform = 'none'; });
        } else {
          update();
        }
      });
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  function initIndustriesMarquee() {
    var container = document.getElementById('industries-marquee-container');
    if (!container) return;
    var track = container.querySelector('.industries-marquee-track');
    if (!track) return;

    var btnLeft = document.getElementById('industries-btn-left');
    var btnRight = document.getElementById('industries-btn-right');

    // Switch track from CSS keyframes fallback to GPU JS ticker for seamless arrow stepping + infinite wrap
    track.classList.add('is-js-marquee');

    var rtl = isRtlDoc();
    var motionQuery = getMotionQuery();
    var reduced = isReducedMotion();
    var halfWidth = 0;
    var stride = 404; // fallback card width (380px) + gap (24px)
    var offset = 0;
    var isHovered = false;
    var isInView = true;
    var lastTime = null;
    var rafId = null;

    // Smooth cubic-out glide state for arrow clicks
    var glideRemaining = 0;
    var baseSpeedPxPerSec = 132; // Slightly faster than legacy 48s (~101px/s) marquee

    function measure() {
      halfWidth = track.scrollWidth / 2;
      var firstCard = track.querySelector('article, .insource-card');
      if (firstCard) {
        var gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '24') || 24;
        var cardW = firstCard.getBoundingClientRect().width;
        if (cardW > 0) {
          stride = cardW + gap;
        }
      }
      if (halfWidth > 0) {
        offset = wrapOffset(offset);
        render();
      }
    }

    function wrapOffset(val) {
      if (halfWidth <= 0) return 0;
      if (rtl) {
        while (val >= halfWidth) val -= halfWidth;
        while (val < 0) val += halfWidth;
      } else {
        while (val <= -halfWidth) val += halfWidth;
        while (val > 0) val -= halfWidth;
      }
      return val;
    }

    function render() {
      track.style.transform = 'translate3d(' + offset.toFixed(2) + 'px, 0, 0)';
    }

    function stepBy(deltaPx) {
      if (halfWidth <= 0) measure();
      if (reduced) {
        offset = wrapOffset(offset + deltaPx);
        render();
        return;
      }
      glideRemaining += deltaPx;
      ensureLoop();
    }

    function tick(now) {
      if (lastTime === null) lastTime = now;
      var dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (halfWidth <= 0) {
        measure();
      }

      var moved = false;

      if (halfWidth > 0) {
        // 1. Continuous gentle auto-scroll (paused on hover, hidden tab, or reduced motion)
        if (!reduced && !isHovered && !document.hidden) {
          var dirSign = rtl ? 1 : -1;
          offset += dirSign * baseSpeedPxPerSec * dt;
          moved = true;
        }

        // 2. Silky exponential ease-out glide from Left/Right arrow clicks (works even while hovered!)
        if (Math.abs(glideRemaining) > 0.35) {
          var factor = 1 - Math.exp(-9.5 * dt);
          var step = glideRemaining * factor;
          offset += step;
          glideRemaining -= step;
          moved = true;
        } else if (glideRemaining !== 0) {
          offset += glideRemaining;
          glideRemaining = 0;
          moved = true;
        }

        if (moved) {
          offset = wrapOffset(offset);
          render();
        }
      }

      if (!reduced || Math.abs(glideRemaining) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTime = null;
      }
    }

    function ensureLoop() {
      if (rafId === null) {
        lastTime = null;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Hover pause on the strip (track + cards)
    container.addEventListener(
      'mouseenter',
      function () {
        isHovered = true;
        track.setAttribute('data-marquee-paused', 'true');
      },
      { passive: true }
    );
    container.addEventListener(
      'mouseleave',
      function () {
        isHovered = false;
        track.setAttribute('data-marquee-paused', 'false');
      },
      { passive: true }
    );

    // Physical Left/Right arrow buttons:
    // Clicking Left reveals cards to the left (track translates right: +stride)
    // Clicking Right reveals cards to the right (track translates left: -stride)
    if (btnLeft) {
      btnLeft.addEventListener('click', function () {
        stepBy(stride);
      });
    }
    if (btnRight) {
      btnRight.addEventListener('click', function () {
        stepBy(-stride);
      });
    }

    // Horizontal trackpad / shift-wheel scroll support
    container.addEventListener(
      'wheel',
      function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
          e.preventDefault();
          if (halfWidth <= 0) measure();
          offset = wrapOffset(offset - e.deltaX);
          render();
        }
      },
      { passive: false }
    );

    window.addEventListener('resize', measure, { passive: true });

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        reduced = e.matches;
        if (!reduced) {
          ensureLoop();
        }
      });
    }

    measure();
    if (!reduced) {
      ensureLoop();
    }
  }

  function initPartnerMarquees() {
    var roots = document.querySelectorAll('[data-partner-marquee-root]');
    if (!roots.length) return;

    roots.forEach(function (root) {
      var band = root.querySelector('[data-partner-marquee]');
      var toggle = root.querySelector('[data-partner-marquee-toggle]');
      if (!band || !toggle) return;

      var labelEl = toggle.querySelector('[data-toggle-label]');
      var pauseIcon = toggle.querySelector('[data-icon-pause]');
      var playIcon = toggle.querySelector('[data-icon-play]');

      function sync(paused) {
        band.setAttribute('data-marquee-paused', paused ? 'true' : 'false');
        var nextLabel = paused
          ? toggle.getAttribute('data-label-play') || 'Play'
          : toggle.getAttribute('data-label-pause') || 'Pause';
        var nextAria = paused
          ? toggle.getAttribute('data-aria-play') || 'Play scrolling company logos'
          : toggle.getAttribute('data-aria-pause') || 'Pause scrolling company logos';

        toggle.setAttribute('aria-label', nextAria);
        if (labelEl) labelEl.textContent = nextLabel;
        if (pauseIcon) pauseIcon.classList.toggle('hidden', paused);
        if (playIcon) playIcon.classList.toggle('hidden', !paused);
      }

      sync(false);

      toggle.addEventListener('click', function () {
        var isPaused = band.getAttribute('data-marquee-paused') === 'true';
        sync(!isPaused);
      });
    });
  }

  function initEditorialHeadlineReveals() {
    var headlines = document.querySelectorAll('.reveal-headline');
    if (!headlines.length) return;

    var reduced = isReducedMotion();
    var hasGsap = typeof window.gsap !== 'undefined';
    var hasAnime = typeof window.anime !== 'undefined';

    function forceHeadlinesStatic() {
      headlines.forEach(function (el) {
        el.classList.add('is-headline-revealed');
        var inners = el.querySelectorAll('.headline-word-inner');
        inners.forEach(function (w) {
          if (hasGsap) window.gsap.killTweensOf(w);
          if (hasAnime) window.anime.remove(w);
          w.style.opacity = '1';
          w.style.transform = 'none';
        });
      });
    }

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          reduced = true;
          forceHeadlinesStatic();
        }
      });
    }

    if (reduced || (!hasGsap && !hasAnime)) {
      forceHeadlinesStatic();
      return;
    }

    function splitHeadlineWords(el) {
      if (el.dataset.headlineSplit === 'true') {
        return Array.prototype.slice.call(el.querySelectorAll('.headline-word-inner'));
      }
      el.dataset.headlineSplit = 'true';
      var tokens = [];

      function walk(node, inheritedClass, inheritedTag) {
        if (node.nodeType === 3) {
          var parts = (node.nodeValue || '').trim().split(/\s+/).filter(Boolean);
          parts.forEach(function (w) {
            tokens.push({ word: w, extraClass: inheritedClass, isItalicTag: inheritedTag === 'EM' });
          });
        } else if (node.nodeType === 1) {
          if (node.tagName === 'BR') {
            tokens.push({ isBreak: true });
            return;
          }
          var cls = [inheritedClass, node.getAttribute('class') || '']
            .join(' ')
            .replace(/\binline-block\b/g, '')
            .trim();
          var tag = node.tagName === 'EM' ? 'EM' : inheritedTag;
          for (var c = 0; c < node.childNodes.length; c++) {
            walk(node.childNodes[c], cls, tag);
          }
        }
      }

      for (var i = 0; i < el.childNodes.length; i++) {
        walk(el.childNodes[i], '', '');
      }

      if (!tokens.length) return [];

      var frag = document.createDocumentFragment();
      tokens.forEach(function (tok, idx) {
        if (tok.isBreak) {
          frag.appendChild(document.createElement('br'));
          return;
        }
        var mask = document.createElement('span');
        mask.className = 'headline-word-mask';

        var inner = document.createElement(tok.isItalicTag ? 'em' : 'span');
        inner.className = tok.extraClass
          ? 'headline-word-inner ' + tok.extraClass
          : 'headline-word-inner';
        inner.textContent = tok.word;

        mask.appendChild(inner);
        frag.appendChild(mask);

        var nextTok = tokens[idx + 1];
        if (nextTok && !nextTok.isBreak) {
          frag.appendChild(document.createTextNode(' '));
        }
      });

      el.textContent = '';
      el.appendChild(frag);
      return Array.prototype.slice.call(el.querySelectorAll('.headline-word-inner'));
    }

    headlines.forEach(function (el) {
      var words = splitHeadlineWords(el);
      if (!words.length) return;

      function animateIn() {
        if (el.dataset.headlineRevealed === 'true') return;
        el.dataset.headlineRevealed = 'true';

        if (isReducedMotion()) {
          el.classList.add('is-headline-revealed');
          words.forEach(function (w) {
            w.style.opacity = '1';
            w.style.transform = 'none';
          });
          return;
        }

        if (hasGsap) {
          window.gsap.fromTo(
            words,
            { y: 0, yPercent: 105, opacity: 0 },
            {
              y: 0,
              yPercent: 0,
              opacity: 1,
              duration: 0.82,
              stagger: 0.03,
              ease: 'power3.out',
              clearProps: 'transform,willChange',
              onComplete: function () {
                el.classList.add('is-headline-revealed');
              },
            }
          );
        } else if (hasAnime) {
          window.anime({
            targets: words,
            translateY: ['105%', '0%'],
            opacity: [0, 1],
            duration: 760,
            delay: window.anime.stagger(30),
            easing: 'easeOutExpo',
            complete: function () {
              el.classList.add('is-headline-revealed');
              words.forEach(function (w) {
                w.style.transform = '';
                w.style.opacity = '1';
              });
            },
          });
        }
      }

      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        animateIn();
      } else {
        observeOnce(el, animateIn, '0px 0px -8% 0px');
      }
    });
  }

  function initEditorialParallax() {
    var nodes = document.querySelectorAll('[data-parallax]');
    if (!nodes.length) return;

    var hasGsap =
      typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    function resetAll() {
      nodes.forEach(function (el) {
        if (hasGsap) window.gsap.killTweensOf(el);
        el.style.transform = '';
      });
    }

    if (isReducedMotion() || isCoarsePointer() || window.innerWidth < 1024 || !hasGsap) {
      resetAll();
      return;
    }

    var triggers = [];
    nodes.forEach(function (el) {
      var raw = parseFloat(el.getAttribute('data-parallax') || '16');
      var distance = isFinite(raw) ? Math.max(-32, Math.min(32, raw)) : 16;

      var tween = window.gsap.fromTo(
        el,
        { y: distance },
        {
          y: -distance,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.85,
          },
        }
      );
      if (tween && tween.scrollTrigger) {
        triggers.push(tween.scrollTrigger);
      }
    });

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          triggers.forEach(function (st) {
            if (st && typeof st.kill === 'function') st.kill();
          });
          triggers = [];
          resetAll();
        }
      });
    }
  }

  function initHorizontalStepAccordion() {
    var roots = document.querySelectorAll('[data-step-accordion]');
    if (!roots.length) return;

    roots.forEach(function (root) {
      var panels = Array.prototype.slice.call(root.querySelectorAll('[data-accordion-panel]'));
      if (panels.length < 2) return;

      var stage = root.closest('.step-accordion-scroll-stage');
      var total = panels.length;
      var activeIndex = 0;
      var manualLockUntil = 0;
      var scrollTriggerInstance = null;

      function setActive(index, source) {
        var clamped = Math.max(0, Math.min(total - 1, index));
        if (clamped === activeIndex && source === 'scroll') return;
        activeIndex = clamped;

        panels.forEach(function (panel, idx) {
          var isMatch = idx === activeIndex;
          panel.setAttribute('data-active', isMatch ? 'true' : 'false');
          var trigger = panel.querySelector('[data-accordion-trigger]');
          if (trigger) {
            trigger.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
          }
        });
      }

      panels.forEach(function (panel, idx) {
        panel.addEventListener('click', function () {
          if (idx === activeIndex && window.innerWidth >= 1024) return;
          manualLockUntil = Date.now() + 900;
          setActive(idx, 'click');
        });

        var trigger = panel.querySelector('[data-accordion-trigger]');
        if (trigger) {
          trigger.addEventListener('keydown', function (e) {
            var rtl = isRtlDoc();
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              manualLockUntil = Date.now() + 900;
              setActive(idx, 'keyboard');
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              manualLockUntil = Date.now() + 900;
              var nextIdx = rtl ? (idx - 1 + total) % total : (idx + 1) % total;
              setActive(nextIdx, 'keyboard');
              var nextBtn = panels[nextIdx].querySelector('[data-accordion-trigger]');
              if (nextBtn) nextBtn.focus();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              manualLockUntil = Date.now() + 900;
              var prevIdx = rtl ? (idx + 1) % total : (idx - 1 + total) % total;
              setActive(prevIdx, 'keyboard');
              var prevBtn = panels[prevIdx].querySelector('[data-accordion-trigger]');
              if (prevBtn) prevBtn.focus();
            }
          });
        }
      });

      function setupScrollProgression() {
        if (scrollTriggerInstance && typeof scrollTriggerInstance.kill === 'function') {
          scrollTriggerInstance.kill();
          scrollTriggerInstance = null;
        }

        if (
          !stage ||
          isReducedMotion() ||
          isCoarsePointer() ||
          window.innerWidth < 1024 ||
          typeof window.ScrollTrigger === 'undefined'
        ) {
          return;
        }

        scrollTriggerInstance = window.ScrollTrigger.create({
          trigger: stage,
          start: 'top 18%',
          end: 'bottom 82%',
          onUpdate: function (self) {
            if (Date.now() < manualLockUntil) return;
            var p = self.progress;
            var stepIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            setActive(stepIdx, 'scroll');
          },
        });
      }

      var motionQuery = getMotionQuery();
      if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener('change', function () {
          setupScrollProgression();
        });
      }

      var resizeTimer = null;
      window.addEventListener(
        'resize',
        function () {
          if (resizeTimer) clearTimeout(resizeTimer);
          resizeTimer = setTimeout(setupScrollProgression, 180);
        },
        { passive: true }
      );

      setActive(0, 'init');
      setupScrollProgression();
    });
  }

  function initPagePreloader(onExitStart) {
    var docEl = document.documentElement;
    var overlay = document.getElementById('insource-preloader');
    var hasTriggeredCallback = false;
    var cleaned = false;
    var failsafeTimer = null;
    var masterTl = null;
    var heroTarget =
      document.querySelector('#main-content > section:first-of-type') ||
      document.querySelector('#main-content > :first-child');

    function fireHandoff() {
      if (hasTriggeredCallback) return;
      hasTriggeredCallback = true;
      if (typeof onExitStart === 'function') {
        onExitStart();
      }
    }

    function resetHeroOpticalState() {
      if (!heroTarget) return;
      if (typeof window.gsap !== 'undefined') {
        window.gsap.killTweensOf(heroTarget);
        window.gsap.set(heroTarget, { clearProps: 'filter,transform,opacity,willChange' });
      } else {
        heroTarget.style.filter = '';
        heroTarget.style.transform = '';
        heroTarget.style.opacity = '';
        heroTarget.style.willChange = '';
      }
    }

    function finalize() {
      if (cleaned) return;
      cleaned = true;
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer);
        failsafeTimer = null;
      }
      if (masterTl && typeof masterTl.kill === 'function') {
        masterTl.kill();
        masterTl = null;
      }
      resetHeroOpticalState();
      docEl.removeAttribute('data-preloader');
      if (overlay) {
        overlay.style.pointerEvents = 'none';
        overlay.style.display = 'none';
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      }
      unlockPreloaderScroll();
      fireHandoff();
    }

    if (!overlay || docEl.getAttribute('data-preloader') !== 'active' || isReducedMotion()) {
      finalize();
      return;
    }

    // Mark session seen immediately so subsequent internal navigation stays instant
    // (?preloader=1 in head.ejs replays on demand without clearing sessionStorage)
    try {
      sessionStorage.setItem('insource-preloaded', '1');
    } catch (e) {}

    lockPreloaderScroll();

    // Hard failsafe (~2.5s max) so no JS error or slow font can ever trap a visitor
    failsafeTimer = window.setTimeout(finalize, 2500);

    var motionQuery = getMotionQuery();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        if (e.matches) {
          finalize();
        }
      });
    }

    var lockup = overlay.querySelector('.preloader-lockup');
    var iconWrap = overlay.querySelector('.preloader-icon-wrap');
    var wordmarkMask = overlay.querySelector('.preloader-wordmark-mask');
    var wordmark = overlay.querySelector('.preloader-wordmark');
    var stemGroup = overlay.querySelector('[data-mark-part="stem"]');
    var archGroup = overlay.querySelector('[data-mark-part="arch"]');
    var angledGroup = overlay.querySelector('[data-mark-part="angled"]');
    var stemMaskPath = overlay.querySelector('[data-mask-for="stem"]');
    var archMaskPath = overlay.querySelector('[data-mask-for="arch"]');
    var angledMaskPath = overlay.querySelector('[data-mask-for="angled"]');
    var dotCrown = overlay.querySelector('.preloader-dot-crown');
    var dotAccent = overlay.querySelector('.preloader-dot-accent');

    if (typeof window.gsap === 'undefined' || !lockup || !iconWrap) {
      finalize();
      return;
    }

    function startTimeline() {
      if (cleaned) return;
      try {
        var gsap = window.gsap;

        // Resolve theme-aware monochrome ink (Light: #1b2620, Dark: #f5f8f3)
        var resolvedInk =
          window.getComputedStyle(overlay).color ||
          (docEl.getAttribute('data-theme') === 'insource-dark' ? '#f5f8f3' : '#1b2620');
        var brandLime = '#95eb4b';

        // Measure final [icon] insource lockup vs icon center so icon begins dead-center
        gsap.set(lockup, { x: 0, scale: 1, opacity: 1, filter: 'blur(0px)' });
        var lockupRect = lockup.getBoundingClientRect();
        var iconRect = iconWrap.getBoundingClientRect();
        var startOffsetX =
          lockupRect.left + lockupRect.width / 2 - (iconRect.left + iconRect.width / 2);

        var stemLen =
          stemMaskPath && typeof stemMaskPath.getTotalLength === 'function'
            ? Math.ceil(stemMaskPath.getTotalLength()) + 4
            : 720;
        var archLen =
          archMaskPath && typeof archMaskPath.getTotalLength === 'function'
            ? Math.ceil(archMaskPath.getTotalLength()) + 4
            : 1260;
        var angledLen =
          angledMaskPath && typeof angledMaskPath.getTotalLength === 'function'
            ? Math.ceil(angledMaskPath.getTotalLength()) + 4
            : 510;

        if (stemMaskPath) {
          gsap.set(stemMaskPath, {
            attr: { 'stroke-dasharray': stemLen, 'stroke-dashoffset': stemLen },
          });
        }
        if (archMaskPath) {
          gsap.set(archMaskPath, {
            attr: { 'stroke-dasharray': archLen, 'stroke-dashoffset': archLen },
          });
        }
        if (angledMaskPath) {
          gsap.set(angledMaskPath, {
            attr: { 'stroke-dasharray': angledLen, 'stroke-dashoffset': angledLen },
          });
        }

        // Initial pre-Phase-A geometric posture (dead-center icon, masked wordmark)
        gsap.set(lockup, { x: startOffsetX });
        if (stemGroup) gsap.set(stemGroup, { y: 40, opacity: 0.25 });
        if (archGroup) gsap.set(archGroup, { x: -20, y: 26, opacity: 0.25 });
        if (angledGroup) gsap.set(angledGroup, { x: 26, y: 30, opacity: 0.25 });
        if (dotCrown) {
          gsap.set(dotCrown, {
            scale: 0.52,
            y: -52,
            opacity: 0,
            fill: brandLime,
            transformOrigin: '50% 50%',
          });
        }
        if (dotAccent) {
          gsap.set(dotAccent, {
            scale: 0.52,
            x: -24,
            y: -38,
            opacity: 0,
            fill: brandLime,
            transformOrigin: '50% 50%',
          });
        }
        if (wordmarkMask) {
          gsap.set(wordmarkMask, { clipPath: 'inset(0% 100% 0% 0%)' });
        }
        if (wordmark) {
          gsap.set(wordmark, { x: -12, opacity: 0 });
        }

        masterTl = gsap.timeline({
          onComplete: finalize,
        });

        // Phase A — Kinetic Mark Formation (0.00s -> 0.55s, dead-center)
        if (stemMaskPath) {
          masterTl.to(
            stemMaskPath,
            { attr: { 'stroke-dashoffset': 0 }, duration: 0.36, ease: 'power3.out' },
            0
          );
        }
        if (stemGroup) {
          masterTl.to(stemGroup, { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out' }, 0);
        }

        if (archMaskPath) {
          masterTl.to(
            archMaskPath,
            { attr: { 'stroke-dashoffset': 0 }, duration: 0.4, ease: 'power3.out' },
            0.07
          );
        }
        if (archGroup) {
          masterTl.to(
            archGroup,
            { x: 0, y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' },
            0.07
          );
        }

        if (angledMaskPath) {
          masterTl.to(
            angledMaskPath,
            { attr: { 'stroke-dashoffset': 0 }, duration: 0.3, ease: 'power3.out' },
            0.16
          );
        }
        if (angledGroup) {
          masterTl.to(
            angledGroup,
            { x: 0, y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
            0.16
          );
        }

        if (dotCrown) {
          masterTl.to(
            dotCrown,
            { scale: 1, y: 0, opacity: 1, duration: 0.27, ease: 'power3.out' },
            0.23
          );
          masterTl.to(
            dotCrown,
            { fill: resolvedInk, duration: 0.18, ease: 'power2.inOut', clearProps: 'fill' },
            0.37
          );
        }
        if (dotAccent) {
          masterTl.to(
            dotAccent,
            { scale: 1, x: 0, y: 0, opacity: 1, duration: 0.26, ease: 'power3.out' },
            0.28
          );
          masterTl.to(
            dotAccent,
            { fill: resolvedInk, duration: 0.17, ease: 'power2.inOut', clearProps: 'fill' },
            0.38
          );
        }

        // Phase B — Horizontal Glide & Wordmark Unmask (0.55s -> 0.95s)
        masterTl.to(
          lockup,
          {
            x: 0,
            duration: 0.4,
            ease: 'expo.inOut',
          },
          0.55
        );

        if (wordmarkMask) {
          masterTl.to(
            wordmarkMask,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.37,
              ease: 'power3.out',
            },
            0.58
          );
        }

        if (wordmark) {
          masterTl.to(
            wordmark,
            {
              x: 0,
              opacity: 1,
              duration: 0.35,
              ease: 'power3.out',
            },
            0.58
          );
        }

        // Phase C — Micro-Hold (0.95s -> 1.15s, ~200ms crisp full lockup rest)

        // Phase D — Optical Blur Dissolve Into Page (1.15s -> 1.55s)
        masterTl.call(
          function () {
            if (cleaned) return;
            docEl.setAttribute('data-preloader', 'exiting');
            fireHandoff();
          },
          null,
          1.15
        );

        // Lockup camera-lens defocus (only compact lockup blurs, never the full-screen backdrop)
        masterTl.to(
          lockup,
          {
            filter: 'blur(14px)',
            opacity: 0,
            scale: 1.03,
            duration: 0.37,
            ease: 'power2.inOut',
          },
          1.15
        );

        // Full-screen backdrop clean opacity fade (zero backdrop blur for 60fps)
        masterTl.to(
          overlay,
          {
            opacity: 0,
            duration: 0.36,
            ease: 'sine.inOut',
          },
          1.19
        );

        // Simultaneous hero optical rack-focus from soft defocus into crisp focus
        if (heroTarget) {
          masterTl.fromTo(
            heroTarget,
            {
              filter: 'blur(5px)',
              opacity: 0.92,
              scale: 1.01,
              willChange: 'filter, transform, opacity',
            },
            {
              filter: 'blur(0px)',
              opacity: 1,
              scale: 1,
              duration: 0.4,
              ease: 'power2.out',
              immediateRender: false,
              clearProps: 'filter,transform,opacity,willChange',
            },
            1.15
          );
        }
      } catch (err) {
        finalize();
      }
    }

    // Briefly await preloaded InsourceLogo font (capped at 160ms) so centering delta is exact
    var started = false;
    function launchOnce() {
      if (started || cleaned) return;
      started = true;
      startTimeline();
    }

    if (document.fonts && typeof document.fonts.load === 'function') {
      var fontTimer = window.setTimeout(launchOnce, 160);
      document.fonts
        .load('400 1em InsourceLogo')
        .then(function () {
          window.clearTimeout(fontTimer);
          launchOnce();
        })
        .catch(function () {
          window.clearTimeout(fontTimer);
          launchOnce();
        });
    } else {
      launchOnce();
    }
  }

  function initStickyStepScrollytelling() {
    var sections = document.querySelectorAll('[data-sticky-steps]');
    if (!sections.length) return;

    sections.forEach(function (sec) {
      var items = Array.prototype.slice.call(sec.querySelectorAll('[data-sticky-step-item]'));
      var counterEl = sec.querySelector('[data-sticky-step-counter]');
      if (!items.length) return;

      var total = items.length;
      function setActiveIdx(idx) {
        items.forEach(function (el, i) {
          el.setAttribute('data-step-active', i === idx ? 'true' : 'false');
        });
        if (counterEl) {
          var cur = idx + 1;
          counterEl.textContent =
            (cur < 10 ? '0' + cur : String(cur)) + ' / ' + (total < 10 ? '0' + total : String(total));
        }
      }

      if (isReducedMotion() || !('IntersectionObserver' in window)) {
        items.forEach(function (el) {
          el.setAttribute('data-step-active', 'true');
        });
        return;
      }

      setActiveIdx(0);

      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var idx = parseInt(entry.target.getAttribute('data-sticky-step-item') || '0', 10);
              if (!isNaN(idx)) setActiveIdx(idx);
            }
          });
        },
        {
          rootMargin: '-36% 0px -46% 0px',
          threshold: 0.05,
        }
      );

      items.forEach(function (el) {
        observer.observe(el);
      });
    });
  }

  function initMobileDrawer() {
    var checkbox = document.getElementById('insource-mobile-drawer');
    if (!checkbox) return;

    var openBtn = document.querySelector('[data-drawer-open="insource-mobile-drawer"]');
    var closeBtn = document.querySelector('[data-drawer-close="insource-mobile-drawer"]');

    function syncExpanded() {
      if (openBtn) {
        openBtn.setAttribute('aria-expanded', checkbox.checked ? 'true' : 'false');
      }
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        checkbox.checked = !checkbox.checked;
        syncExpanded();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        checkbox.checked = false;
        syncExpanded();
        if (openBtn) openBtn.focus();
      });
    }

    checkbox.addEventListener('change', syncExpanded);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && checkbox.checked) {
        checkbox.checked = false;
        syncExpanded();
        if (openBtn) openBtn.focus();
      }
    });

    syncExpanded();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeController();
    initMobileDrawer();
    initNavbarMegaMenu();
    initSmoothScroll();
    initHeroScrollIndicator();
    initProgressiveScrollReveals();
    initEditorialHeadlineReveals();
    initEditorialParallax();
    initHorizontalStepAccordion();
    initStickyStepScrollytelling();
    initStackingCardsScroll();
    initTrustMetricsStaircase();
    initServicePillarShowcase();
    initIndustriesMarquee();
    initPartnerMarquees();
    initMobileIndustriesToggle();
    initPagePreloader(function () {
      initHeroTimeline();
    });
    initFaqAccordions();
    initCardMicroInteractions();
    initStatCountersAndProgressLines();
    initBlogAnimations();
    initContactFormConfirmation();
  });
})();
