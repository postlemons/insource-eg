(function () {
  'use strict';

  var STORAGE_KEY = 'insource-theme';
  var LIGHT_THEME = 'winter';
  var DARK_THEME = 'insource-dark';
  var TOGGLE_SELECTOR =
    '[data-insource-theme-toggle], #insource-theme-toggle, #admin-theme-toggle, #admin-login-theme-toggle';

  var docEl = document.documentElement;
  var darkMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var reducedMotionMedia = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  var transitionSeq = 0;
  var activeViewTransition = null;
  var activeAnimations = [];
  var fallbackTimer = null;
  var safetyTimer = null;
  var taggedIcons = [];

  function isValidTheme(val) {
    return val === LIGHT_THEME || val === DARK_THEME;
  }

  function getSystemTheme() {
    return darkMedia && darkMedia.matches ? DARK_THEME : LIGHT_THEME;
  }

  function getSavedTheme() {
    try {
      var val = localStorage.getItem(STORAGE_KEY);
      return isValidTheme(val) ? val : null;
    } catch (e) {
      return null;
    }
  }

  function persistThemePreference(theme) {
    try {
      // Revert to system default when the user switches back to match OS preference
      if (theme === getSystemTheme()) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, theme);
      }
    } catch (e) {}
  }

  function isReducedMotion() {
    return Boolean(reducedMotionMedia && reducedMotionMedia.matches);
  }

  function syncColorSchemeMeta(theme, hasExplicitOverride) {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) return;
    if (hasExplicitOverride) {
      meta.setAttribute('content', theme === LIGHT_THEME ? 'light' : 'dark');
    } else {
      meta.setAttribute('content', 'light dark');
    }
  }

  function getAllToggles() {
    return Array.prototype.slice.call(document.querySelectorAll(TOGGLE_SELECTOR));
  }

  function syncAllToggles(theme) {
    var isLight = theme === LIGHT_THEME;
    getAllToggles().forEach(function (input) {
      if (input.type === 'checkbox') {
        input.checked = isLight;
      }
    });
  }

  function applyThemeDom(theme, hasExplicitOverride) {
    docEl.setAttribute('data-theme', theme);
    docEl.style.colorScheme = theme === LIGHT_THEME ? 'light' : 'dark';
    syncColorSchemeMeta(theme, hasExplicitOverride);
    syncAllToggles(theme);
  }

  function clearTaggedIcons() {
    while (taggedIcons.length > 0) {
      var icon = taggedIcons.pop();
      if (icon && icon.style) {
        icon.style.viewTransitionName = '';
      }
    }
  }

  function cancelActiveAnimations() {
    while (activeAnimations.length > 0) {
      var anim = activeAnimations.pop();
      try {
        if (anim && typeof anim.cancel === 'function') {
          anim.cancel();
        }
      } catch (e) {}
    }
  }

  function clearTransitionState() {
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    cancelActiveAnimations();
    clearTaggedIcons();
    docEl.removeAttribute('data-theme-transition');
    docEl.removeAttribute('data-theme-direction');
  }

  function getToggleIcons(toggleInput) {
    var container = toggleInput && toggleInput.closest ? toggleInput.closest('label') : null;
    if (!container) return { sun: null, moon: null, container: toggleInput };
    return {
      sun: container.querySelector('.swap-off'),
      moon: container.querySelector('.swap-on'),
      container: container,
    };
  }

  function getRevealGeometry(originEl) {
    var vw = window.innerWidth || docEl.clientWidth || 1024;
    var vh = window.innerHeight || docEl.clientHeight || 768;
    var x = vw / 2;
    var y = vh / 2;
    var startRadius = 0;

    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      var rect = originEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
        // Start seamlessly at the circular button perimeter so no tiny dot pokes behind the icon
        startRadius = Math.round(Math.min(rect.width, rect.height) / 2);
      }
    }

    var maxRadius =
      Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 2;

    // Scale duration smoothly with viewport diagonal so mobile feels brisk and desktop feels silky
    var duration = Math.round(Math.min(620, Math.max(460, 380 + maxRadius * 0.12)));

    return {
      x: x,
      y: y,
      startRadius: startRadius,
      maxRadius: maxRadius,
      duration: duration,
    };
  }

  function runFallbackTransition(nextTheme, hasExplicitOverride) {
    var seq = ++transitionSeq;
    clearTransitionState();

    docEl.setAttribute('data-theme-transition', 'fallback');
    // Ensure transition styles are active before changing theme tokens
    void docEl.offsetWidth;
    applyThemeDom(nextTheme, hasExplicitOverride);

    fallbackTimer = window.setTimeout(function () {
      if (seq !== transitionSeq) return;
      docEl.removeAttribute('data-theme-transition');
      fallbackTimer = null;
    }, 360);
  }

  function setTheme(nextTheme, options) {
    if (!isValidTheme(nextTheme)) return;
    var opts = options || {};
    var persist = opts.persist !== false;
    var animate = opts.animate !== false;
    var originToggle = opts.toggle || null;

    var currentTheme = docEl.getAttribute('data-theme');
    if (!isValidTheme(currentTheme)) {
      currentTheme = getSavedTheme() || getSystemTheme();
    }

    if (persist) {
      persistThemePreference(nextTheme);
    }

    var hasExplicitOverride = persist ? getSavedTheme() !== null : Boolean(opts.hasExplicitOverride);

    // Cancel any in-flight transition cleanly
    if (activeViewTransition && typeof activeViewTransition.skipTransition === 'function') {
      try {
        activeViewTransition.skipTransition();
      } catch (e) {}
      activeViewTransition = null;
    }

    // Skip spatial animation if unchanged, reduced motion, background tab, or animation disabled
    if (
      !animate ||
      nextTheme === currentTheme ||
      isReducedMotion() ||
      document.hidden
    ) {
      transitionSeq += 1;
      clearTransitionState();
      applyThemeDom(nextTheme, hasExplicitOverride);
      return;
    }

    // Fallback for browsers without View Transitions API
    if (typeof document.startViewTransition !== 'function') {
      runFallbackTransition(nextTheme, hasExplicitOverride);
      return;
    }

    var seq = ++transitionSeq;
    clearTransitionState();

    var goingLight = nextTheme === LIGHT_THEME;
    var parts = getToggleIcons(originToggle);
    var oldIcon = goingLight ? parts.sun : parts.moon;
    var newIcon = goingLight ? parts.moon : parts.sun;
    var geom = getRevealGeometry(parts.container);

    // Keep checkbox visually in the OLD state until startViewTransition captures the old snapshot
    if (originToggle && originToggle.type === 'checkbox') {
      originToggle.checked = currentTheme === LIGHT_THEME;
    }

    if (oldIcon && oldIcon.style) {
      oldIcon.style.viewTransitionName = 'theme-toggle-icon';
      taggedIcons.push(oldIcon);
    }

    docEl.setAttribute('data-theme-transition', 'view');
    docEl.setAttribute('data-theme-direction', goingLight ? 'to-light' : 'to-dark');

    var vt;
    try {
      vt = document.startViewTransition(function () {
        if (oldIcon && oldIcon.style) {
          oldIcon.style.viewTransitionName = '';
        }
        if (newIcon && newIcon.style) {
          newIcon.style.viewTransitionName = 'theme-toggle-icon';
          taggedIcons.push(newIcon);
        }
        applyThemeDom(nextTheme, hasExplicitOverride);
      });
    } catch (err) {
      clearTransitionState();
      applyThemeDom(nextTheme, hasExplicitOverride);
      return;
    }

    activeViewTransition = vt;

    if (vt && vt.ready && typeof vt.ready.then === 'function') {
      vt.ready
        .then(function () {
          if (seq !== transitionSeq) return;
          try {
            var clipAnim = docEl.animate(
              {
                clipPath: [
                  'circle(' + geom.startRadius + 'px at ' + geom.x + 'px ' + geom.y + 'px)',
                  'circle(' + geom.maxRadius + 'px at ' + geom.x + 'px ' + geom.y + 'px)',
                ],
              },
              {
                duration: geom.duration,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                fill: 'both',
                pseudoElement: '::view-transition-new(root)',
              }
            );
            activeAnimations.push(clipAnim);

            var fadeAnim = docEl.animate(
              { opacity: [0, 1] },
              {
                duration: 95,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
                pseudoElement: '::view-transition-new(root)',
              }
            );
            activeAnimations.push(fadeAnim);
          } catch (e) {}
        })
        .catch(function () {
          // Swallow AbortError from skipped or superseded transitions
        });
    }

    safetyTimer = window.setTimeout(function () {
      if (seq !== transitionSeq) return;
      if (activeViewTransition === vt) {
        activeViewTransition = null;
      }
      clearTransitionState();
    }, geom.duration + 600);

    if (vt && vt.finished && typeof vt.finished.finally === 'function') {
      vt.finished
        .catch(function () {})
        .finally(function () {
          if (activeViewTransition === vt) {
            activeViewTransition = null;
          }
          if (seq !== transitionSeq) return;
          clearTransitionState();
        });
    }
  }

  function bindToggle(toggle) {
    if (!toggle || toggle.dataset.themeTransitionBound === 'true') return;
    toggle.dataset.themeTransitionBound = 'true';

    toggle.addEventListener('change', function () {
      var nextTheme = toggle.checked ? LIGHT_THEME : DARK_THEME;
      setTheme(nextTheme, { persist: true, animate: true, toggle: toggle });
    });
  }

  function init() {
    var saved = getSavedTheme();
    var initialTheme =
      saved ||
      (isValidTheme(docEl.getAttribute('data-theme')) ? docEl.getAttribute('data-theme') : null) ||
      getSystemTheme();

    applyThemeDom(initialTheme, saved !== null);

    getAllToggles().forEach(bindToggle);

    if (darkMedia && darkMedia.addEventListener) {
      darkMedia.addEventListener('change', function (e) {
        if (getSavedTheme()) return;
        setTheme(e.matches ? DARK_THEME : LIGHT_THEME, {
          persist: false,
          animate: !isReducedMotion(),
          hasExplicitOverride: false,
        });
      });
    }

    window.addEventListener('storage', function (e) {
      if (e.key !== STORAGE_KEY) return;
      var syncedSaved = getSavedTheme();
      var syncedTheme = syncedSaved || getSystemTheme();
      setTheme(syncedTheme, {
        persist: false,
        animate: false,
        hasExplicitOverride: syncedSaved !== null,
      });
    });
  }

  window.InsourceTheme = {
    getTheme: function () {
      var attr = docEl.getAttribute('data-theme');
      return isValidTheme(attr) ? attr : getSavedTheme() || getSystemTheme();
    },
    setTheme: setTheme,
    bindToggles: function () {
      getAllToggles().forEach(bindToggle);
      syncAllToggles(window.InsourceTheme.getTheme());
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
