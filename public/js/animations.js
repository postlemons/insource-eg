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

  function initServicePillarShowcase() {
    var drawer = document.getElementById('pillars-auto-drawer');
    var slides = drawer ? drawer.querySelectorAll('[data-service-slide]') : [];
    var dots = document.querySelectorAll('[data-service-dot]');
    var counterEl = document.getElementById('pillars-slide-counter');
    var progressBar = document.getElementById('pillars-progress-bar');
    var btnPrev = document.getElementById('pillars-btn-prev');
    var btnNext = document.getElementById('pillars-btn-next');
    var shelfPrev = document.getElementById('pillars-shelf-prev');
    var shelfNext = document.getElementById('pillars-shelf-next');
    var shelfPrevImg = document.getElementById('pillars-shelf-prev-img');
    var shelfPrevNum = document.getElementById('pillars-shelf-prev-num');
    var shelfPrevTitle = document.getElementById('pillars-shelf-prev-title');
    var shelfNextImg = document.getElementById('pillars-shelf-next-img');
    var shelfNextNum = document.getElementById('pillars-shelf-next-num');
    var shelfNextTitle = document.getElementById('pillars-shelf-next-title');

    if (!drawer || !slides.length || !dots.length) return;

    var totalSlides = dots.length;
    var currentIndex = 0;
    var intervalMs = 4500;
    var animFrameId = null;
    var lastTickTime = null;
    var elapsed = 0;
    var isPaused = false;

    var motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    var prefersReducedMotion = motionQuery ? motionQuery.matches : false;

    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        prefersReducedMotion = e.matches;
        if (prefersReducedMotion) {
          pauseAutoSlide();
          if (progressBar) progressBar.style.width = '0%';
        } else if (!isPaused) {
          startAutoSlide();
        }
      });
    }

    var servicesData = [];
    var dataEl = document.getElementById('pillars-services-data');
    if (dataEl) {
      try {
        servicesData = JSON.parse(dataEl.textContent || '[]');
      } catch (e) {}
    }
    if (!servicesData.length && drawer.hasAttribute('data-services')) {
      try {
        servicesData = JSON.parse(drawer.getAttribute('data-services') || '[]');
      } catch (e) {}
    }

    function formatSlideNum(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function updateShelfPanels() {
      if (!servicesData || servicesData.length < totalSlides) return;
      var prevIdx = ((currentIndex - 1) % totalSlides + totalSlides) % totalSlides;
      var nextIdx = (currentIndex + 1) % totalSlides;

      var prevService = servicesData[prevIdx];
      var nextService = servicesData[nextIdx];

      if (shelfPrev && prevService) {
        if (shelfPrevImg) shelfPrevImg.src = prevService.image;
        if (shelfPrevNum) shelfPrevNum.textContent = prevService.number;
        if (shelfPrevTitle) shelfPrevTitle.textContent = prevService.title;
        shelfPrev.setAttribute(
          'aria-label',
          'Previous pillar: Pillar ' + prevService.number + ' ' + prevService.title
        );
      }

      if (shelfNext && nextService) {
        if (shelfNextImg) shelfNextImg.src = nextService.image;
        if (shelfNextNum) shelfNextNum.textContent = nextService.number;
        if (shelfNextTitle) shelfNextTitle.textContent = nextService.title;
        shelfNext.setAttribute(
          'aria-label',
          'Next pillar: Pillar ' + nextService.number + ' ' + nextService.title
        );
      }
    }

    function updateDots() {
      dots.forEach(function (dot, idx) {
        if (idx === currentIndex) {
          dot.setAttribute('aria-selected', 'true');
          dot.classList.remove(
            'w-2',
            'sm:w-2.5',
            'bg-base-content/30',
            'hover:bg-base-content/50'
          );
          dot.classList.add('w-7', 'sm:w-9', 'bg-secondary');
        } else {
          dot.setAttribute('aria-selected', 'false');
          dot.classList.remove('w-7', 'sm:w-9', 'bg-secondary');
          dot.classList.add(
            'w-2',
            'sm:w-2.5',
            'bg-base-content/30',
            'hover:bg-base-content/50'
          );
        }
      });
    }

    function goToSlide(index) {
      var nextIndex = ((index % totalSlides) + totalSlides) % totalSlides;

      slides.forEach(function (slide, idx) {
        if (idx === nextIndex) {
          slide.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
          slide.classList.add('opacity-100', 'pointer-events-auto', 'z-10');
        } else {
          slide.classList.remove('opacity-100', 'pointer-events-auto', 'z-10');
          slide.classList.add('opacity-0', 'pointer-events-none', 'z-0');
        }
      });

      currentIndex = nextIndex;
      updateDots();

      if (counterEl) {
        counterEl.textContent =
          formatSlideNum(currentIndex + 1) + ' / ' + formatSlideNum(totalSlides);
      }

      updateShelfPanels();
      resetProgressAndTimer();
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
      if (progressBar) {
        progressBar.style.width = (progress * 100) + '%';
      }

      if (elapsed >= intervalMs) {
        goToSlide(currentIndex + 1);
      } else {
        animFrameId = requestAnimationFrame(tick);
      }
    }

    function startAutoSlide() {
      if (prefersReducedMotion) return;
      isPaused = false;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      lastTickTime = null;
      animFrameId = requestAnimationFrame(tick);
    }

    function pauseAutoSlide() {
      isPaused = true;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      lastTickTime = null;
    }

    function resetProgressAndTimer() {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      elapsed = 0;
      lastTickTime = null;
      if (progressBar) {
        progressBar.style.width = '0%';
      }
      if (!isPaused && !prefersReducedMotion) {
        startAutoSlide();
      }
    }

    // Dot navigation
    dots.forEach(function (dot) {
      var idx = parseInt(dot.getAttribute('data-service-dot') || '0', 10);
      dot.addEventListener('click', function () {
        goToSlide(idx);
      });
    });

    // Prev / Next button navigation
    if (btnPrev) {
      btnPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }
    if (btnNext) {
      btnNext.addEventListener('click', function (e) {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    // Shelf peeking panel click & keyboard navigation
    function handleShelfAction(panel, delta) {
      if (!panel) return;
      panel.addEventListener('click', function () {
        goToSlide(currentIndex + delta);
      });
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToSlide(currentIndex + delta);
        }
      });
    }
    handleShelfAction(shelfPrev, -1);
    handleShelfAction(shelfNext, 1);

    // Hover pause and resume on outer drawer
    drawer.addEventListener('mouseenter', pauseAutoSlide, { passive: true });
    drawer.addEventListener('mouseleave', startAutoSlide, { passive: true });

    // Touch swipe support on mobile (<768px)
    var touchStartX = 0;
    drawer.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches && e.touches.length > 0) {
          touchStartX = e.touches[0].clientX;
        }
        pauseAutoSlide();
      },
      { passive: true }
    );

    drawer.addEventListener(
      'touchend',
      function (e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
          var deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            if (deltaX < 0) {
              goToSlide(currentIndex + 1);
            } else {
              goToSlide(currentIndex - 1);
            }
          }
        }
        startAutoSlide();
      },
      { passive: true }
    );

    // Initial state
    if (counterEl) {
      counterEl.textContent =
        formatSlideNum(currentIndex + 1) + ' / ' + formatSlideNum(totalSlides);
    }
    updateDots();
    updateShelfPanels();
    resetProgressAndTimer();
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

  document.addEventListener('DOMContentLoaded', function () {
    initThemeController();
    initNavbarMegaMenu();
    initSmoothScroll();
    initServicePillarShowcase();
    initMobileIndustriesToggle();
    initHeroTimeline();
    initCardMicroInteractions();
    initStatCountersAndProgressLines();
    initContactFormConfirmation();
  });
})();
