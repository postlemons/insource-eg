(function () {
  'use strict';

  function initThemeController() {
    var toggle = document.getElementById('insource-theme-toggle');
    if (!toggle) return;

    var currentTheme = document.documentElement.getAttribute('data-theme') || 'insource-dark';
    toggle.checked = currentTheme === 'winter';

    toggle.addEventListener('change', function () {
      var nextTheme = toggle.checked ? 'winter' : 'insource-dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('insource-theme', nextTheme);
      } catch (e) {}
    });
  }

  function initSmoothScroll() {
    var hasGSAP = typeof window.gsap !== 'undefined';
    var hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

    if (hasGSAP && hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Respect user reduced-motion preference and keep scrolling featherlight (no heavy wheel drag)
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    if (typeof window.Lenis !== 'undefined') {
      var lenis = new window.Lenis({
        lerp: 0.18,
        wheelMultiplier: 1.05,
        smoothWheel: true,
        syncTouch: false,
      });

      if (hasScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
      }

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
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

    var motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    var prefersReducedMotion = motionQuery ? motionQuery.matches : false;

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
        if (activeDesc && ds.desc) activeDesc.textContent = ds.desc;
        if (stat1Val && ds.stat1Val) stat1Val.textContent = ds.stat1Val;
        if (stat1Label && ds.stat1Label) stat1Label.textContent = ds.stat1Label;
        if (stat2Val && ds.stat2Val) stat2Val.textContent = ds.stat2Val;
        if (stat2Label && ds.stat2Label) stat2Label.textContent = ds.stat2Label;
        if (activeLink && ds.href) activeLink.href = ds.href;
        if (linkTitle && ds.title) linkTitle.textContent = ds.title.replace(' Operations', '');
      }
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
          bar.style.transition = 'width 200ms ease-out';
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
          bar.style.transition = 'width 200ms ease-out';
          bar.style.width = '100%';
        }
      });

      // Keyboard accessible tab controls
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(idx);
          var bar = row.querySelector('.step-bar');
          if (bar) {
            bar.style.transition = 'width 200ms ease-out';
            bar.style.width = '100%';
          }
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(activeIndex + 1);
          var nextRow = rows[activeIndex];
          if (nextRow) nextRow.focus();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          isPaused = true;
          stopAutoCycle();
          setActive(activeIndex - 1);
          var prevRow = rows[activeIndex];
          if (prevRow) prevRow.focus();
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
        startAutoCycle();
      }
    });

    // Hover out of the entire list -> resume auto-cycle cleanly without jump
    stepsContainer.addEventListener('mouseleave', function () {
      isPaused = false;
      elapsed = 0;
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

    // Touch swipe support on BOTH card frames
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
            setActive(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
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
    if (typeof window.anime === 'undefined') return;

    var heroH1 = document.querySelector('.hero-h1');
    var eyebrow = document.querySelector('.hero-eyebrow');
    var heroDesc = document.querySelector('.hero-desc');
    var heroCtas = document.querySelector('.hero-ctas');

    var revealTargets = [];

    if (heroH1 && !heroH1.dataset.splitDone) {
      heroH1.dataset.splitDone = 'true';
      var rawText = heroH1.textContent ? heroH1.textContent.trim() : '';
      if (rawText) {
        var words = rawText.split(/\s+/);
        heroH1.innerHTML = words
          .map(function (word) {
            return (
              '<span class="line-mask inline-block overflow-hidden align-bottom mr-[0.24em]">' +
              '<span class="hero-word-inner inline-block">' +
              word +
              '</span>' +
              '</span>'
            );
          })
          .join('');
        revealTargets = Array.prototype.slice.call(
          heroH1.querySelectorAll('.hero-word-inner')
        );
      }
    }

    var tl = window.anime.timeline({
      easing: 'easeOutExpo',
    });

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
          translateY: ['105%', '0%'],
          easing: 'easeOutQuint',
          duration: 750,
          delay: window.anime.stagger(40),
        },
        140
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

  function initCardMicroInteractions() {
    if (typeof window.anime === 'undefined') return;

    var cards = document.querySelectorAll('.insource-card');
    cards.forEach(function (card) {
      var arrow = card.querySelector('.card-arrow');
      var indexEl = card.querySelector('.card-index');

      card.addEventListener(
        'mouseenter',
        function () {
          if (arrow) {
            window.anime.remove(arrow);
            window.anime({
              targets: arrow,
              translateX: [0, 3],
              translateY: [0, -3],
              duration: 300,
              easing: 'easeOutCubic',
            });
          }
          if (indexEl) {
            window.anime.remove(indexEl);
            window.anime({
              targets: indexEl,
              translateX: [0, 2],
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
    var hasAnime = typeof window.anime !== 'undefined';
    if (!hasAnime) return;

    // 1. Stat Counters (using lightweight IntersectionObserver instead of per-frame scroll listeners)
    var counters = document.querySelectorAll('.stat-counter');
    counters.forEach(function (el) {
      var targetVal = parseFloat(el.getAttribute('data-target') || '0');
      var suffix = el.getAttribute('data-suffix') || '';
      if (!targetVal) return;

      observeOnce(el, function () {
        if (el.dataset.counted === 'true') return;
        el.dataset.counted = 'true';
        var obj = { val: 0 };
        window.anime({
          targets: obj,
          val: targetVal,
          round: 1,
          easing: 'easeOutExpo',
          duration: 1800,
          update: function () {
            el.textContent = obj.val + suffix;
          },
        });
      });
    });

    // 2. Pipeline & Roadmap Progress Lines
    var progressLines = document.querySelectorAll(
      '.pipeline-progress-line, .roadmap-progress-line'
    );
    progressLines.forEach(function (line) {
      var isVertical = line.classList.contains('w-full') && line.classList.contains('h-0');
      observeOnce(line, function () {
        if (isVertical) {
          window.anime({
            targets: line,
            height: ['0%', '100%'],
            easing: 'easeInOutQuad',
            duration: 1300,
          });
        } else {
          window.anime({
            targets: line,
            width: ['0%', '100%'],
            easing: 'easeInOutQuad',
            duration: 1200,
          });
        }
      });
    });

    // 3. Quality SLA Staggered Row Entrances
    var slaRows = document.querySelectorAll('.sla-row');
    if (slaRows.length > 0) {
      observeOnce(slaRows[0], function () {
        window.anime({
          targets: slaRows,
          translateY: [12, 0],
          opacity: [0, 1],
          delay: window.anime.stagger(55),
          duration: 550,
          easing: 'easeOutQuad',
        });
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

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var formData = new FormData(form);
      var payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });

      fetch('/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (result) {
          if (result && result.ok) {
            var nameSpan = document.getElementById('confirm-name');
            var refSpan = document.getElementById('confirm-ref');
            if (nameSpan && result.submission && result.submission.fullName) {
              nameSpan.textContent = ', ' + result.submission.fullName;
            }
            if (refSpan && result.submission && result.submission.referenceId) {
              refSpan.textContent = result.submission.referenceId;
            }

            confirmation.classList.remove('hidden');
            if (typeof window.anime !== 'undefined') {
              window.anime({
                targets: confirmation,
                translateY: [-12, 0],
                opacity: [0, 1],
                duration: 600,
                easing: 'easeOutExpo',
              });
            }
            form.reset();
          }
        })
        .catch(function () {
          form.submit();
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
      var caretHalf = (caret.getBoundingClientRect().width || 36) / 2;
      var centerX = trigRect.left - barRect.left + trigRect.width / 2 - caretHalf;
      caret.style.left = Math.max(24, Math.round(centerX)) + 'px';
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

    var isExpanded = false;

    toggleBtn.addEventListener('click', function () {
      isExpanded = !isExpanded;
      toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');

      extraCards.forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-mobile-industry-card') || '0', 10);
        if (idx >= 3) {
          if (isExpanded) {
            card.classList.remove('hidden');
            card.classList.add('animate-fadeIn');
          } else {
            card.classList.add('hidden');
            card.classList.remove('animate-fadeIn');
          }
        }
      });

      if (toggleText) {
        toggleText.textContent = isExpanded ? 'Show Less' : 'Show More Industries';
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
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var prefersReducedMotion = motionQuery ? motionQuery.matches : false;

    // Enable js-ready state for progressive reveals
    document.documentElement.classList.add('js-ready');

    if (prefersReducedMotion || typeof window.IntersectionObserver === 'undefined') {
      var allReveals = document.querySelectorAll('.reveal-fade-up, .reveal-pop, .reveal-stagger');
      allReveals.forEach(function (el) {
        el.classList.add('is-revealed');
      });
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

  function initStackingCardsScroll() {
    var stackContainer = document.getElementById('company-cards-stack');
    if (!stackContainer) return;

    var cards = stackContainer.querySelectorAll('.stack-card');
    if (cards.length < 2) return;

    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (motionQuery && motionQuery.matches) return;

    var ticking = false;

    function updateStacking() {
      var totalCards = cards.length;

      for (var i = 0; i < totalCards - 1; i++) {
        var currentCard = cards[i];
        var nextCard = cards[i + 1];

        var nextRect = nextCard.getBoundingClientRect();
        var currentRect = currentCard.getBoundingClientRect();

        // As nextCard scrolls up toward currentCard's top, calculate overlap progress (0 to 1)
        var triggerDistance = window.innerHeight * 0.45;
        var diff = nextRect.top - currentRect.top;

        if (diff < triggerDistance && diff > 0) {
          var progress = 1 - (diff / triggerDistance);
          var scale = 1 - (0.04 * progress);
          var brightness = 1 - (0.15 * progress);
          currentCard.style.transform = 'scale(' + scale.toFixed(4) + ')';
          currentCard.style.filter = 'brightness(' + brightness.toFixed(3) + ')';
        } else if (diff <= 0) {
          // Completely covered by next card
          currentCard.style.transform = 'scale(0.96)';
          currentCard.style.filter = 'brightness(0.85)';
        } else {
          // Uncovered
          currentCard.style.transform = 'scale(1)';
          currentCard.style.filter = 'brightness(1)';
        }
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateStacking);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateStacking();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeController();
    initNavbarMegaMenu();
    initSmoothScroll();
    initHeroScrollIndicator();
    initProgressiveScrollReveals();
    initStackingCardsScroll();
    initServicePillarShowcase();
    initMobileIndustriesToggle();
    initHeroTimeline();
    initCardMicroInteractions();
    initStatCountersAndProgressLines();
    initContactFormConfirmation();
  });
})();
