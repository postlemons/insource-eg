(function () {
  'use strict';

  var ALLOWED_TABS = ['analytics', 'traffic', 'alerts', 'content', 'blog', 'inbox', 'integrations'];
  var TAB_TITLES = {
    analytics: 'Overview & Analytics',
    traffic: 'Traffic Inspector',
    alerts: 'Security Alerts & Access Log',
    content: 'Site copy',
    blog: 'Journal',
    inbox: 'Lead inbox',
    integrations: 'Integrations & Protection'
  };

  var state = {
    csrfToken: '',
    adminBasePath: '/analytics/manage',
    user: null,
    activeTab: 'analytics',
    tabHandlers: {},
    cmsSectionsByKey: new Map(),
    builtinImages: [],
    posts: [],
    postsById: new Map(),
    blogFilter: { q: '', status: 'all' },
    slugManuallyEdited: false,
    leads: [],
    leadsById: new Map(),
    savedWebhookUrl: '',
    webhookSecretSet: false,
    webhookProvider: 'custom',
    webhookEvents: ['lead.created'],
    webhookChatId: '',
    webhookChannels: [],
    savedGoogleSheetUrl: '',
    savedGoogleSheetId: '',
    savedGoogleSheetTab: '',
    savedGoogleSheetTitle: '',
    googleSaEmail: '',
    googleSaConfigured: false,
    googleSaSource: 'none',
    googleSaEditorOpen: false,
    gsheetUnlocked: false,
    spamSensitivity: 'balanced',
    spamBlockedKeywords: '',
    spamBlockedDomains: '',
    spamAllowedDomains: '',
    loginMaxAttempts: 5,
    loginWindowMinutes: 15,
    loginBlockMinutes: 30,
    currentClientIp: '',
    trafficByVisitId: new Map(),
    activeLeadId: null,
    inboxSearchTimer: null,
    pickerCallback: null,
    confirmCallback: null
  };

  function readBootstrapData() {
    var el = document.getElementById('admin-bootstrap-data');
    if (!el || !el.textContent) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (e) {
      return null;
    }
  }

  function syncCsrfToken(token) {
    if (!token || typeof token !== 'string') return;
    state.csrfToken = token;
    var meta = document.querySelector('meta[name="csrf-token"]');
    if (meta) meta.setAttribute('content', token);
    var logoutCsrf = document.querySelector('#admin-logout-form input[name="_csrf"]');
    if (logoutCsrf) logoutCsrf.value = token;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNumber(val) {
    var num = Number(val || 0);
    if (!Number.isFinite(num)) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  }

  function formatDate(isoStr, withTime) {
    if (!isoStr) return '—';
    var d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr);
    var opts = { month: 'short', day: 'numeric', year: 'numeric' };
    if (withTime !== false) {
      opts.hour = '2-digit';
      opts.minute = '2-digit';
    }
    return new Intl.DateTimeFormat('en-US', opts).format(d);
  }

  function showToast(message, variant) {
    var container = document.getElementById('admin-toast');
    if (!container) return;

    while (container.children.length >= 3) {
      container.removeChild(container.firstElementChild);
    }

    var alertClass = 'alert-success';
    if (variant === 'error') alertClass = 'alert-error';
    else if (variant === 'info') alertClass = 'alert-info';
    else if (variant === 'warning') alertClass = 'alert-warning';

    var toastEl = document.createElement('div');
    toastEl.setAttribute('role', 'status');
    toastEl.className = 'alert ' + alertClass + ' shadow-lg pointer-events-auto text-sm max-w-sm flex items-center justify-between gap-3';

    var textSpan = document.createElement('span');
    textSpan.textContent = String(message || '');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-ghost btn-xs';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', function () {
      if (toastEl.parentNode === container) container.removeChild(toastEl);
    });

    toastEl.appendChild(textSpan);
    toastEl.appendChild(closeBtn);
    container.appendChild(toastEl);

    window.setTimeout(function () {
      if (toastEl.parentNode === container) container.removeChild(toastEl);
    }, 4200);
  }

  function createSkeletonController(opts) {
    var getTargets = opts && typeof opts.getTargets === 'function' ? opts.getTargets : function () { return []; };
    var getStatusEl = opts && typeof opts.getStatusEl === 'function' ? opts.getStatusEl : function () { return null; };
    var defaultMessage = (opts && opts.message) || 'Loading dashboard metrics…';
    var minDwellMs = opts && typeof opts.minDwellMs === 'number' ? opts.minDwellMs : 220;
    var seq = 0;
    var statusTimer = null;
    var lastAnnouncement = '';
    var lockedNodes = [];

    function prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function unlockHeights() {
      for (var i = 0; i < lockedNodes.length; i++) {
        var entry = lockedNodes[i];
        if (entry && entry.node) entry.node.style.minHeight = entry.prevMinHeight;
      }
      lockedNodes = [];
    }

    function lockHeights(targets) {
      unlockHeights();
      targets.forEach(function (root) {
        if (!root) return;
        var candidates = root.classList.contains('dash-card')
          ? [root]
          : Array.prototype.slice.call(root.querySelectorAll('.dash-card'));
        candidates.forEach(function (node) {
          var h = node.getBoundingClientRect().height;
          if (h > 0) {
            lockedNodes.push({ node: node, prevMinHeight: node.style.minHeight || '' });
            node.style.minHeight = h.toFixed(2) + 'px';
          }
        });
      });
    }

    function setBusy(busy, message) {
      var targets = getTargets().filter(Boolean);
      var statusEl = getStatusEl();
      if (busy) {
        lockHeights(targets);
        targets.forEach(function (el) {
          el.setAttribute('aria-busy', 'true');
          el.setAttribute('aria-hidden', 'true');
          el.inert = true;
        });
        if (statusEl) {
          clearTimeout(statusTimer);
          var msg = message || defaultMessage;
          statusTimer = setTimeout(function () {
            if (msg === lastAnnouncement) msg += '\u00A0';
            lastAnnouncement = msg;
            statusEl.textContent = msg;
          }, 100);
        }
      } else {
        targets.forEach(function (el) {
          el.removeAttribute('aria-busy');
          el.removeAttribute('aria-hidden');
          el.inert = false;
        });
        if (statusEl) {
          clearTimeout(statusTimer);
          statusEl.textContent = '';
        }
        requestAnimationFrame(function () {
          unlockHeights();
        });
      }
    }

    async function run(fetchFn, commitFn, message) {
      var token = ++seq;
      var started = Date.now();
      var dwell = prefersReducedMotion() ? 0 : minDwellMs;
      setBusy(true, message);
      try {
        var result = await fetchFn();
        if (token !== seq) return result;
        var elapsed = Date.now() - started;
        if (dwell > elapsed) {
          await new Promise(function (resolve) { setTimeout(resolve, dwell - elapsed); });
        }
        if (token !== seq) return result;
        if (typeof commitFn === 'function') commitFn(result);
        setBusy(false);
        return result;
      } catch (err) {
        if (token === seq) setBusy(false);
        throw err;
      }
    }

    return {
      setBusy: setBusy,
      run: run
    };
  }

  async function apiFetch(url, options) {
    var opts = options ? Object.assign({}, options) : {};
    var method = (opts.method || 'GET').toUpperCase();
    var headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
    var isFormData = typeof FormData !== 'undefined' && opts.body instanceof FormData;

    if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
      if (state.csrfToken) {
        headers['x-csrf-token'] = state.csrfToken;
      }
      if (!isFormData && opts.body != null && typeof opts.body === 'object') {
        headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(opts.body);
      }
    }

    opts.method = method;
    opts.headers = headers;
    opts.credentials = 'same-origin';

    var res = await fetch(url, opts);

    if (res.status === 401) {
      showToast('Your session has expired. Redirecting to sign in…', 'warning');
      window.location.assign(state.adminBasePath + '/login');
      throw new Error('Unauthorized');
    }

    var contentType = res.headers.get('content-type') || '';
    var payload = null;
    if (contentType.indexOf('application/json') !== -1) {
      payload = await res.json();
    } else {
      var text = await res.text();
      payload = { ok: res.ok, error: text };
    }

    if (!res.ok || (payload && payload.ok === false)) {
      var errMsg = (payload && payload.error) ? payload.error : ('Request failed (' + res.status + ')');
      throw new Error(errMsg);
    }

    return payload;
  }

  function openConfirmModal(config) {
    var modal = document.getElementById('admin-confirm-modal');
    var titleEl = document.getElementById('admin-confirm-title');
    var msgEl = document.getElementById('admin-confirm-message');
    var proceedBtn = document.getElementById('admin-confirm-proceed-btn');
    if (!modal || !proceedBtn) {
      if (config && typeof config.onConfirm === 'function') config.onConfirm();
      return;
    }
    if (titleEl) titleEl.textContent = config.title || 'Confirm Action';
    if (msgEl) msgEl.textContent = config.message || 'Are you sure you want to proceed?';
    proceedBtn.textContent = config.confirmLabel || 'Confirm';
    state.confirmCallback = config.onConfirm || null;
    modal.showModal();
  }

  function initSharedModals() {
    var confirmModal = document.getElementById('admin-confirm-modal');
    var cancelBtn = document.getElementById('admin-confirm-cancel-btn');
    var proceedBtn = document.getElementById('admin-confirm-proceed-btn');

    if (cancelBtn && confirmModal) {
      cancelBtn.addEventListener('click', function () {
        state.confirmCallback = null;
        confirmModal.close();
      });
    }

    if (proceedBtn && confirmModal) {
      proceedBtn.addEventListener('click', function () {
        var cb = state.confirmCallback;
        state.confirmCallback = null;
        confirmModal.close();
        if (typeof cb === 'function') cb();
      });
    }

    var pickerModal = document.getElementById('admin-media-picker-modal');
    var pickerCloseBtn = document.getElementById('picker-close-btn');

    if (pickerCloseBtn && pickerModal) {
      pickerCloseBtn.addEventListener('click', function () {
        state.pickerCallback = null;
        pickerModal.close();
      });
    }
  }

  function renderPickerGrids() {
    var biGrid = document.getElementById('picker-builtin-grid');
    var pickerModal = document.getElementById('admin-media-picker-modal');

    function makeThumbCard(url, label) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'group rounded-xl border border-base-content/15 hover:border-[#95eb4b] bg-base-200/50 p-1.5 text-left transition-colors flex flex-col gap-1.5 cursor-pointer';

      var imgWrap = document.createElement('div');
      imgWrap.className = 'aspect-[16/10] w-full rounded-lg overflow-hidden bg-base-300';
      var img = document.createElement('img');
      img.src = url;
      img.alt = label;
      img.loading = 'lazy';
      img.className = 'w-full h-full object-cover group-hover:scale-105 transition-transform';
      imgWrap.appendChild(img);

      var cap = document.createElement('span');
      cap.className = 'text-[11px] font-medium truncate w-full px-0.5';
      cap.textContent = label;

      btn.appendChild(imgWrap);
      btn.appendChild(cap);

      btn.addEventListener('click', function () {
        var cb = state.pickerCallback;
        state.pickerCallback = null;
        if (pickerModal) pickerModal.close();
        if (typeof cb === 'function') cb(url);
      });

      return btn;
    }

    if (biGrid) {
      biGrid.textContent = '';
      state.builtinImages.forEach(function (b) {
        biGrid.appendChild(makeThumbCard(b.url, b.filename));
      });
    }
  }

  function openMediaPicker(onSelect) {
    var pickerModal = document.getElementById('admin-media-picker-modal');
    if (!pickerModal) return;
    state.pickerCallback = onSelect;
    renderPickerGrids();
    pickerModal.showModal();
  }

  function initThemeToggle() {
    if (window.InsourceTheme && typeof window.InsourceTheme.bindToggles === 'function') {
      window.InsourceTheme.bindToggles();
      return;
    }

    var toggle = document.getElementById('admin-theme-toggle');
    if (!toggle) return;
    var current = document.documentElement.getAttribute('data-theme') || 'insource-dark';
    toggle.checked = current === 'winter';

    toggle.addEventListener('change', function () {
      var nextTheme = toggle.checked ? 'winter' : 'insource-dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme === 'winter' ? 'light' : 'dark';
      try {
        localStorage.setItem('insource-theme', nextTheme);
      } catch (e) {}
    });
  }

  function resolveInitialTab() {
    try {
      var params = new URLSearchParams(window.location.search);
      var queryTab = params.get('tab');
      if (queryTab && ALLOWED_TABS.indexOf(queryTab) !== -1) return queryTab;
      var hashTab = window.location.hash.replace(/^#/, '');
      if (hashTab && ALLOWED_TABS.indexOf(hashTab) !== -1) return hashTab;
    } catch (e) {}
    return 'analytics';
  }

  function switchTab(tabName, options) {
    if (ALLOWED_TABS.indexOf(tabName) === -1) return;
    state.activeTab = tabName;

    var tabButtons = document.querySelectorAll('#admin-nav [data-admin-tab]');
    tabButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-admin-tab') === tabName;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
        btn.classList.add('menu-active');
      } else {
        btn.removeAttribute('aria-current');
        btn.classList.remove('menu-active');
      }
    });

    var mobileButtons = document.querySelectorAll('#admin-mobile-dock [data-mobile-admin-tab]');
    mobileButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-mobile-admin-tab') === tabName;
      btn.classList.toggle('dock-active', isActive);
      btn.classList.toggle('text-[#233927]', isActive);
      btn.classList.toggle('dark:text-[#95eb4b]', isActive);
    });

    ALLOWED_TABS.forEach(function (name) {
      var panel = document.getElementById('admin-tab-' + name);
      if (!panel) return;
      var active = name === tabName;
      panel.classList.toggle('hidden', !active);
      panel.hidden = !active;
    });

    var titleEl = document.getElementById('admin-page-title');
    if (titleEl) {
      titleEl.textContent = TAB_TITLES[tabName] || 'Admin Dashboard';
    }

    var drawerToggle = document.getElementById('admin-drawer-toggle');
    if (drawerToggle && drawerToggle.checked) {
      drawerToggle.checked = false;
    }

    if (!options || options.updateUrl !== false) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('tab', tabName);
        url.hash = '';
        window.history.replaceState(null, '', url.toString());
      } catch (e) {}
    }

    var handler = state.tabHandlers[tabName];
    if (typeof handler === 'function') {
      handler(tabName);
    }
  }

  function initTabs() {
    var nav = document.getElementById('admin-nav');
    if (!nav) return;

    nav.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-admin-tab]');
      if (!btn) return;
      var tabName = btn.getAttribute('data-admin-tab');
      if (tabName) switchTab(tabName);
    });

    var mobileDock = document.getElementById('admin-mobile-dock');
    if (mobileDock) {
      mobileDock.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-mobile-admin-tab]');
        if (!btn) return;
        var tabName = btn.getAttribute('data-mobile-admin-tab');
        if (tabName) {
          switchTab(tabName);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    switchTab(resolveInitialTab(), { updateUrl: false });
  }

  // =========================================================================
  // 1. ANALYTICS & EXTERNAL TRACKING CONTROLLER
  // =========================================================================

  var ANALYTICS_ARCHIVE_STORAGE_KEY = 'insource-analytics-archive-v1';
  var analyticsActiveView = 'all';
  var lastAnalyticsSnapshot = null;

  function loadAnalyticsArchive() {
    try {
      var raw = localStorage.getItem(ANALYTICS_ARCHIVE_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            widgets: parsed.widgets && typeof parsed.widgets === 'object' ? parsed.widgets : {},
            items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {}
          };
        }
      }
    } catch (e) {}
    return { widgets: {}, items: {} };
  }

  function saveAnalyticsArchive(archiveObj) {
    try {
      localStorage.setItem(ANALYTICS_ARCHIVE_STORAGE_KEY, JSON.stringify(archiveObj));
    } catch (e) {}
  }

  function isAnalyticsItemArchived(key) {
    var arch = loadAnalyticsArchive();
    return Boolean(arch.items && arch.items[key]);
  }

  function getArchivedCount() {
    var arch = loadAnalyticsArchive();
    return Object.keys(arch.widgets || {}).length + Object.keys(arch.items || {}).length;
  }

  function applyAnalyticsVisibility() {
    var arch = loadAnalyticsArchive();
    var panel = document.getElementById('admin-tab-analytics');
    if (!panel) return;

    var cards = panel.querySelectorAll('[data-analytics-card]');
    cards.forEach(function (card) {
      var cardId = card.getAttribute('data-analytics-card');
      var group = card.getAttribute('data-analytics-group') || 'traffic';
      var isArchived = Boolean(cardId && arch.widgets[cardId]);
      var matchesView = analyticsActiveView === 'all' || analyticsActiveView === group;
      card.classList.toggle('hidden', isArchived || !matchesView);
    });

    var kpiWrap = panel.querySelector('[data-analytics-group="traffic"]:not([data-analytics-card])');
    if (kpiWrap) {
      var showKpi = analyticsActiveView === 'all' || analyticsActiveView === 'traffic';
      kpiWrap.classList.toggle('hidden', !showKpi);
    }

    var countBadge = document.getElementById('analytics-archived-count');
    var totalArchived = getArchivedCount();
    if (countBadge) {
      countBadge.textContent = String(totalArchived);
      countBadge.className = 'badge badge-xs border-0 font-semibold tabular-nums ' +
        (totalArchived > 0 ? 'bg-[#95eb4b] text-[#0b120e]' : 'bg-base-300 text-base-content/80');
    }
  }

  function renderArchivedModalList() {
    var listEl = document.getElementById('analytics-archived-list');
    var restoreAllBtn = document.getElementById('analytics-restore-all-btn');
    if (!listEl) return;

    var arch = loadAnalyticsArchive();
    var widgetEntries = Object.keys(arch.widgets || {}).map(function (id) {
      return { kind: 'widget', key: id, label: arch.widgets[id] || id };
    });
    var itemEntries = Object.keys(arch.items || {}).map(function (key) {
      return { kind: 'item', key: key, label: arch.items[key] || key };
    });
    var allEntries = widgetEntries.concat(itemEntries);

    if (restoreAllBtn) {
      restoreAllBtn.classList.toggle('hidden', allEntries.length === 0);
    }

    if (allEntries.length === 0) {
      listEl.innerHTML =
        '<p class="text-xs text-base-content/55 text-center py-8">Nothing archived yet. Tap the archive icon on any card or row to hide it from your view.</p>';
      return;
    }

    listEl.innerHTML = allEntries.map(function (entry) {
      var tag = entry.kind === 'widget' ? 'Card' : 'Item';
      return (
        '<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-base-200/50 border border-base-content/10 text-xs">' +
          '<div class="min-w-0 flex items-center gap-2">' +
            '<span class="badge badge-xs badge-ghost font-mono uppercase shrink-0">' + tag + '</span>' +
            '<span class="font-medium text-base-content truncate">' + escapeHtml(entry.label) + '</span>' +
          '</div>' +
          '<button type="button" data-restore-kind="' + entry.kind + '" data-restore-key="' + escapeHtml(entry.key) + '" class="btn btn-xs btn-ghost rounded-full border border-[#95eb4b]/40 text-[#233927] dark:text-[#95eb4b] shrink-0">Restore</button>' +
        '</div>'
      );
    }).join('');
  }

  function formatDurationSec(secInput) {
    var sec = Math.max(0, Math.round(Number(secInput || 0)));
    if (sec === 0) return '0s';
    var mins = Math.floor(sec / 60);
    var rem = sec % 60;
    return mins > 0 ? (mins + 'm ' + (rem < 10 ? '0' : '') + rem + 's') : (rem + 's');
  }

  function formatCompactNumber(val) {
    var n = Number(val || 0);
    if (!Number.isFinite(n)) return '0';
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return formatNumber(n);
  }

  function formatSignedDelta(val) {
    var n = Number(val || 0);
    if (!Number.isFinite(n) || n === 0) return '0';
    return n > 0 ? ('+' + formatNumber(n)) : formatNumber(n);
  }

  function botBadgeClass(cat) {
    if (cat === 'suspected_bot') return 'badge-error badge-soft';
    if (cat === 'ai_crawler') return 'badge-warning badge-soft';
    if (cat === 'verified_crawler') return 'badge-info badge-soft';
    return 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0';
  }

  function botStatusDotClass(cat) {
    if (cat === 'suspected_bot') return 'status-error';
    if (cat === 'ai_crawler') return 'status-warning';
    if (cat === 'verified_crawler') return 'status-info';
    return 'status-success';
  }

  function botShortLabel(cat) {
    if (cat === 'suspected_bot') return 'Suspected bot';
    if (cat === 'ai_crawler') return 'AI crawler';
    if (cat === 'verified_crawler') return 'Verified bot';
    return 'Human';
  }

  function formatDeviceLabel(dev) {
    if (dev === 'mobile') return 'Mobile';
    if (dev === 'tablet') return 'Tablet';
    if (dev === 'bot') return 'Bot / Crawler';
    return 'Desktop';
  }

  function flagFrameSvg(inner, label) {
    return (
      '<svg class="w-5 h-3.5 rounded-[3px] shrink-0 ring-1 ring-base-content/15 shadow-2xs" viewBox="0 0 24 16" role="img" aria-label="' +
      escapeHtml(label) +
      '">' +
      inner +
      '</svg>'
    );
  }

  function countryFlagSvg(rawCode, countryName) {
    var code = String(rawCode || '').trim().toUpperCase();
    var label = countryName || code || 'Region';
    var map = {
      EG: '<rect width="24" height="5.34" fill="#CE1126"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><path d="M12 6.2l1.1 1.4-.4 2.1h-1.4l-.4-2.1L12 6.2z" fill="#C09300"/>',
      SA: '<rect width="24" height="16" fill="#006C35"/><rect x="5" y="5.5" width="14" height="2.2" rx="1" fill="#FFFFFF"/><rect x="6" y="9.8" width="12" height="1.2" rx="0.6" fill="#FFFFFF"/>',
      AE: '<rect width="24" height="5.34" fill="#00732F"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><rect width="6.5" height="16" fill="#FF0000"/>',
      KW: '<rect width="24" height="5.34" fill="#007A3D"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#CE1126"/><polygon points="0,0 7,5.33 7,10.67 0,16" fill="#111111"/>',
      QA: '<rect width="24" height="16" fill="#8A1538"/><polygon points="0,0 7,0 9,2 7,4 9,6 7,8 9,10 7,12 9,14 7,16 0,16" fill="#FFFFFF"/>',
      BH: '<rect width="24" height="16" fill="#CE1126"/><polygon points="0,0 7,0 9.5,2 7,4 9.5,6 7,8 9.5,10 7,12 9.5,14 7,16 0,16" fill="#FFFFFF"/>',
      OM: '<rect width="24" height="5.34" fill="#FFFFFF"/><rect y="5.33" width="24" height="5.34" fill="#DB161B"/><rect y="10.66" width="24" height="5.34" fill="#008000"/><rect width="7" height="16" fill="#DB161B"/>',
      JO: '<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#007A3D"/><polygon points="0,0 10.5,8 0,16" fill="#CE1126"/><circle cx="3.6" cy="8" r="1.1" fill="#FFFFFF"/>',
      PS: '<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#007A3D"/><polygon points="0,0 10.5,8 0,16" fill="#CE1126"/>',
      LB: '<rect width="24" height="16" fill="#ED1C24"/><rect y="4" width="24" height="8" fill="#FFFFFF"/><polygon points="12,5 9.2,11 14.8,11" fill="#00A651"/>',
      MA: '<rect width="24" height="16" fill="#C1272D"/><polygon points="12,4.5 13.4,8.6 10,6.2 14,6.2 10.6,8.6" fill="none" stroke="#006233" stroke-width="1.2"/>',
      TN: '<rect width="24" height="16" fill="#E70013"/><circle cx="12" cy="8" r="4" fill="#FFFFFF"/><circle cx="12.3" cy="8" r="2.7" fill="#E70013"/><circle cx="13.2" cy="8" r="2.2" fill="#FFFFFF"/>',
      DZ: '<rect width="12" height="16" fill="#006233"/><rect x="12" width="12" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="3.4" fill="#D21034"/><circle cx="13" cy="8" r="2.6" fill="#FFFFFF"/>',
      IQ: '<rect width="24" height="5.34" fill="#CE1126"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><rect x="8" y="7" width="8" height="2" rx="0.8" fill="#007A3D"/>',
      US: '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2" fill="#B22234"/><rect y="4" width="24" height="2" fill="#B22234"/><rect y="8" width="24" height="2" fill="#B22234"/><rect y="12" width="24" height="2" fill="#B22234"/><rect y="14.5" width="24" height="1.5" fill="#B22234"/><rect width="10.5" height="9" fill="#3C3B6E"/><circle cx="3" cy="2.5" r="0.7" fill="#FFF"/><circle cx="6" cy="2.5" r="0.7" fill="#FFF"/><circle cx="8.5" cy="2.5" r="0.7" fill="#FFF"/><circle cx="4.5" cy="5" r="0.7" fill="#FFF"/><circle cx="7.5" cy="5" r="0.7" fill="#FFF"/><circle cx="3" cy="7.2" r="0.7" fill="#FFF"/><circle cx="6" cy="7.2" r="0.7" fill="#FFF"/><circle cx="8.5" cy="7.2" r="0.7" fill="#FFF"/>',
      GB: '<rect width="24" height="16" fill="#012169"/><path d="M0 0l24 16M24 0L0 16" stroke="#FFFFFF" stroke-width="3"/><path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.3"/><path d="M12 0v16M0 8h24" stroke="#FFFFFF" stroke-width="4.5"/><path d="M12 0v16M0 8h24" stroke="#C8102E" stroke-width="2.5"/>',
      CA: '<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#D80621"/><rect x="18" width="6" height="16" fill="#D80621"/><polygon points="12,4 13.4,7 15.5,6.5 14,9.5 14.8,11 12.6,10.5 12.6,12.5 11.4,12.5 11.4,10.5 9.2,11 10,9.5 8.5,6.5 10.6,7" fill="#D80621"/>',
      DE: '<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#DD0000"/><rect y="10.66" width="24" height="5.34" fill="#FFCE00"/>',
      FR: '<rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
      NL: '<rect width="24" height="5.34" fill="#AE1C28"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#21468B"/>',
      BE: '<rect width="8" height="16" fill="#111111"/><rect x="8" width="8" height="16" fill="#FAE042"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
      ES: '<rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/>',
      IT: '<rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#CE2B37"/>',
      CH: '<rect width="24" height="16" fill="#D52B1E"/><rect x="10.3" y="3.5" width="3.4" height="9" fill="#FFFFFF"/><rect x="7.5" y="6.3" width="9" height="3.4" fill="#FFFFFF"/>',
      SE: '<rect width="24" height="16" fill="#006AA7"/><rect x="7" width="3" height="16" fill="#FECC00"/><rect y="6.5" width="24" height="3" fill="#FECC00"/>',
      PL: '<rect width="24" height="8" fill="#FFFFFF"/><rect y="8" width="24" height="8" fill="#DC143C"/>',
      IE: '<rect width="8" height="16" fill="#169B62"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#FF883E"/>',
      TR: '<rect width="24" height="16" fill="#E30A17"/><circle cx="10.2" cy="8" r="3.8" fill="#FFFFFF"/><circle cx="11.3" cy="8" r="3" fill="#E30A17"/><polygon points="15.2,6.4 15.8,8 17.4,8 16.1,8.9 16.6,10.4 15.2,9.5 13.8,10.4 14.3,8.9 13,8 14.6,8" fill="#FFFFFF"/>',
      IN: '<rect width="24" height="5.34" fill="#FF9933"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#138808"/><circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" stroke-width="0.9"/>',
      PK: '<rect width="24" height="16" fill="#01411C"/><rect width="6.5" height="16" fill="#FFFFFF"/><circle cx="15" cy="8" r="3.4" fill="#FFFFFF"/><circle cx="16.1" cy="7.5" r="2.8" fill="#01411C"/>',
      SG: '<rect width="24" height="8" fill="#EF3340"/><rect y="8" width="24" height="8" fill="#FFFFFF"/><circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF"/><circle cx="6.5" cy="4" r="1.8" fill="#EF3340"/>',
      JP: '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.2" fill="#BC002D"/>',
      CN: '<rect width="24" height="16" fill="#DE2910"/><circle cx="5.2" cy="5.2" r="2" fill="#FFDE00"/>',
      AU: '<rect width="24" height="16" fill="#012169"/><rect width="10" height="7" fill="#012169"/><path d="M5 0v7M0 3.5h10" stroke="#FFF" stroke-width="1.8"/><path d="M5 0v7M0 3.5h10" stroke="#C8102E" stroke-width="1"/><circle cx="17.5" cy="5" r="1" fill="#FFF"/><circle cx="19" cy="11" r="1" fill="#FFF"/><circle cx="15" cy="12" r="1" fill="#FFF"/>',
      BR: '<rect width="24" height="16" fill="#009C3B"/><polygon points="12,2 21,8 12,14 3,8" fill="#FFDF00"/><circle cx="12" cy="8" r="3" fill="#002776"/>',
      ZA: '<rect width="24" height="8" fill="#E03C31"/><rect y="8" width="24" height="8" fill="#001489"/><path d="M0 0l10 8-10 8" fill="#111111"/><path d="M0 2l8 6-8 6M8 8h16" stroke="#007749" stroke-width="3" fill="none"/>',
      NG: '<rect width="8" height="16" fill="#008751"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#008751"/>'
    };
    if (map[code]) return flagFrameSvg(map[code], label);
    return '<span class="inline-flex items-center justify-center w-6 h-4 rounded-[3px] bg-base-200 ring-1 ring-base-content/15 font-mono text-[9px] font-bold text-base-content/75 shrink-0">' + escapeHtml(code.slice(0, 2) || '??') + '</span>';
  }

  function platformIconSvg(rawName) {
    var n = String(rawName || '').toLowerCase();
    if (n.indexOf('google') !== -1) {
      return '<span class="dash-mini-icon bg-[#4285F4]/12 text-[#2563eb] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.2 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C17 3.5 14.8 2.5 12.2 2.5 6.9 2.5 2.7 6.8 2.7 12s4.2 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6h-8.9z"/></svg></span>';
    }
    if (n.indexOf('linkedin') !== -1) {
      return '<span class="dash-mini-icon bg-[#0A66C2]/12 text-[#0A66C2] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2 2 0 1 0 5.25 7.5A2 2 0 1 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.37 8.22 13.48 9.25 13.02 9.97V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.43 11.09 17.07 12.12 17.07 13.63V19.5H20.44V13.02Z"/></svg></span>';
    }
    if (n.indexOf('facebook') !== -1 || n.indexOf('meta') !== -1) {
      return '<span class="dash-mini-icon bg-[#1877F2]/12 text-[#1877F2] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg></span>';
    }
    if (n.indexOf('instagram') !== -1) {
      return '<span class="dash-mini-icon bg-[#E1306C]/12 text-[#db2777] dark:text-[#f472b6]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></span>';
    }
    if (n.indexOf('whatsapp') !== -1) {
      return '<span class="dash-mini-icon bg-[#25D366]/15 text-[#15803d] dark:text-[#4ade80]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/></svg></span>';
    }
    if (n.indexOf('youtube') !== -1) {
      return '<span class="dash-mini-icon bg-[#FF0000]/12 text-[#dc2626] dark:text-[#f87171]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.3 3.2-5.3 3.2z"/></svg></span>';
    }
    if (n === 'x' || n.indexOf('twitter') !== -1 || n.indexOf('x /') !== -1) {
      return '<span class="dash-mini-icon bg-base-content/10 text-base-content" aria-hidden="true"><svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>';
    }
    if (n.indexOf('bing') !== -1 || n.indexOf('search') !== -1) {
      return '<span class="dash-mini-icon bg-[#0f766e]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>';
    }
    if (n.indexOf('direct') !== -1) {
      return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 0 0 18 14 14 0 0 0 0-18M3 12h18"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span>';
  }

  function browserIconSvg(rawName) {
    var n = String(rawName || '').toLowerCase();
    if (n.indexOf('chrome') !== -1 || n.indexOf('chromium') !== -1) {
      return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M21 12h-9M6.7 6.2l4.4 7.6M11.1 20.8l4.4-7.6"/></svg></span>';
    }
    if (n.indexOf('safari') !== -1) {
      return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/></svg></span>';
    }
    if (n.indexOf('firefox') !== -1) {
      return '<span class="dash-mini-icon bg-[#ea580c]/12 text-[#c2410c] dark:text-[#fb923c]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 0 5 5c0-1.5-.8-2.8-2-3.5"/></svg></span>';
    }
    if (n.indexOf('edge') !== -1) {
      return '<span class="dash-mini-icon bg-[#0d9488]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><path d="M20.5 14a8.5 8.5 0 1 1-4.8-10.2A5 5 0 0 1 17 13H9.5"/></svg></span>';
    }
    if (n.indexOf('bot') !== -1 || n.indexOf('curl') !== -1 || n.indexOf('python') !== -1 || n.indexOf('crawler') !== -1) {
      return '<span class="dash-mini-icon bg-error/12 text-error" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9 17h6"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/></svg></span>';
  }

  function osIconSvg(rawName) {
    var n = String(rawName || '').toLowerCase();
    if (n.indexOf('windows') !== -1) {
      return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5l7.5-1v7H3v-6zm8.5-1.1L21 3v8.5h-9.5V4.4zM3 12.5h7.5v7L3 18.5v-6zm8.5 0H21V21l-9.5-1.4v-7.1z"/></svg></span>';
    }
    if (n.indexOf('mac') !== -1 || n.indexOf('ios') !== -1 || n.indexOf('apple') !== -1) {
      return '<span class="dash-mini-icon bg-base-content/10 text-base-content" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.7-3.1-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4-.1 0-2.4-.9-2.4-3.4zM14.4 6.1c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z"/></svg></span>';
    }
    if (n.indexOf('android') !== -1) {
      return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round"><path d="M6 10a6 6 0 0 1 12 0v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6z"/><path d="M8.5 5L7 3M15.5 5L17 3"/></svg></span>';
    }
    if (n.indexOf('linux') !== -1 || n.indexOf('ubuntu') !== -1 || n.indexOf('server') !== -1) {
      return '<span class="dash-mini-icon bg-warning/15 text-warning" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg></span>';
  }

  function deviceIconSvg(rawDevice) {
    var d = String(rawDevice || '').toLowerCase();
    if (d === 'mobile') {
      return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg></span>';
    }
    if (d === 'tablet') {
      return '<span class="dash-mini-icon bg-[#0d9488]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 17h.01"/></svg></span>';
    }
    if (d === 'bot') {
      return '<span class="dash-mini-icon bg-error/12 text-error" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9 17h6"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-[#233927]/12 text-[#233927] dark:bg-[#95eb4b]/15 dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg></span>';
  }

  function routeIconSvg(rawPath) {
    var p = String(rawPath || '/').toLowerCase().replace(/^\/ar(?=\/|$)/, '') || '/';
    if (p === '/') {
      return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v11a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg></span>';
    }
    if (p.indexOf('/services') === 0) {
      return '<span class="dash-mini-icon bg-[#0f766e]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>';
    }
    if (p.indexOf('/pricing') === 0) {
      return '<span class="dash-mini-icon bg-warning/15 text-warning" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg></span>';
    }
    if (p.indexOf('/blog') === 0) {
      return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg></span>';
    }
    if (p.indexOf('/contact') === 0) {
      return '<span class="dash-mini-icon bg-[#95eb4b]/25 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>';
  }

  function riskMeterHtml(scoreRaw) {
    var score = Math.max(0, Math.min(100, Math.round(Number(scoreRaw || 0))));
    var filled = score === 0 ? 0 : Math.max(1, Math.min(5, Math.ceil(score / 20)));
    var segColor = score >= 65 ? 'bg-error' : (score >= 35 ? 'bg-warning' : 'bg-[#233927] dark:bg-[#95eb4b]');
    var bars = '';
    for (var i = 1; i <= 5; i++) {
      bars += '<span class="w-1.5 h-2.5 rounded-[2px] ' + (i <= filled ? segColor : 'bg-base-content/12') + '"></span>';
    }
    return '<span class="inline-flex items-center gap-1.5" title="Risk score: ' + score + '/100"><span class="inline-flex items-center gap-0.5" aria-hidden="true">' + bars + '</span><span class="font-mono text-[11px] tabular-nums text-base-content/75">' + score + '</span></span>';
  }

  function makeArchiveItemBtnHtml(itemKey, itemLabel, extraClass) {
    return (
      '<button type="button" data-archive-item="' + escapeHtml(itemKey) + '" data-archive-label="' + escapeHtml(itemLabel) + '" ' +
        'aria-label="Archive ' + escapeHtml(itemLabel) + '" title="Archive from view" ' +
        'class="btn btn-ghost btn-xs btn-circle text-base-content/40 hover:text-error ' + (extraClass || '') + '">' +
        '<svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>' +
      '</button>'
    );
  }

  function renderShareBars(container, items, nameKey, emptyMsg, hatchClass, iconFn) {
    if (!container) return;
    if (!Array.isArray(items) || items.length === 0) {
      container.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">' + escapeHtml(emptyMsg) + '</p>';
      return;
    }
    container.innerHTML = items.map(function (item) {
      var label = item[nameKey] || 'Unknown';
      var pctVal = Math.max(4, Number(item.sharePct || 0));
      var iconMarkup = typeof iconFn === 'function' ? iconFn(label) : '';
      return (
        '<div class="space-y-1.5">' +
          '<div class="flex items-center justify-between text-xs gap-2">' +
            '<div class="flex items-center gap-2 min-w-0">' + iconMarkup + '<span class="font-medium text-base-content truncate">' + escapeHtml(label) + '</span></div>' +
            '<span class="tabular-nums text-base-content/70 shrink-0">' + escapeHtml(formatNumber(item.visits)) + ' · <strong class="text-base-content">' + escapeHtml(String(item.sharePct)) + '%</strong></span>' +
          '</div>' +
          '<div class="dash-hatch-track h-1.5" aria-hidden="true">' +
            '<div class="dash-hatch-fill ' + hatchClass + '" style="width:' + pctVal + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  var analyticsInsightsList = [];
  var analyticsActiveInsightIdx = 0;

  function renderActiveInsight() {
    if (!Array.isArray(analyticsInsightsList) || analyticsInsightsList.length === 0) return;
    var idx = ((analyticsActiveInsightIdx % analyticsInsightsList.length) + analyticsInsightsList.length) % analyticsInsightsList.length;
    analyticsActiveInsightIdx = idx;
    var item = analyticsInsightsList[idx];
    var badgeEl = document.getElementById('analytics-insight-badge');
    var metricEl = document.getElementById('analytics-insight-metric');
    var headlineEl = document.getElementById('analytics-insight-headline');
    var bodyEl = document.getElementById('analytics-insight-body');
    var dotsEl = document.getElementById('analytics-insight-dots');

    if (badgeEl) badgeEl.textContent = item.badge || 'Insights';
    if (metricEl) metricEl.textContent = item.metric || '—';
    if (headlineEl) headlineEl.textContent = item.headline || '';
    if (bodyEl) bodyEl.textContent = item.body || '';
    if (dotsEl) {
      dotsEl.innerHTML = analyticsInsightsList.map(function (_ins, i) {
        return '<button type="button" data-insight-slide="' + i + '" aria-label="Show insight ' + (i + 1) + '" class="h-1 flex-1 rounded-full transition-colors cursor-pointer ' + (i === idx ? 'bg-[#95eb4b]' : 'bg-white/25 hover:bg-white/45') + '"></button>';
      }).join('');
    }
  }

  function renderSteppedTrendSvg(daily, fallbackScroll) {
    var svg = document.getElementById('analytics-stepped-svg');
    var peakBadge = document.getElementById('analytics-stepped-peak-badge');
    if (!svg) return;

    var pts = Array.isArray(daily) ? daily.slice(-14) : [];
    var hasScrollData = pts.some(function (p) { return Number(p.avgScrollPct || 0) > 0; });
    var series = pts.map(function (p) {
      return {
        label: String(p.date || '').slice(5),
        value: hasScrollData ? Number(p.avgScrollPct || 0) : Number(p.pageviews || 0)
      };
    });

    if (series.length === 0) {
      if (peakBadge) peakBadge.textContent = String(Math.round(Number(fallbackScroll || 0))) + '% avg';
      svg.innerHTML =
        '<line x1="0" y1="30" x2="280" y2="30" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 3" />' +
        '<line x1="0" y1="70" x2="280" y2="70" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 3" />' +
        '<line x1="0" y1="104" x2="280" y2="104" stroke="currentColor" stroke-opacity="0.12" />' +
        '<text x="140" y="64" text-anchor="middle" fill="currentColor" fill-opacity="0.45" font-size="11">Trend plots once daily sessions arrive</text>';
      return;
    }

    var maxVal = series.reduce(function (m, p) { return Math.max(m, p.value); }, hasScrollData ? 100 : 1);
    if (maxVal <= 0) maxVal = 1;
    var peakIdx = 0;
    series.forEach(function (p, i) { if (p.value >= series[peakIdx].value) peakIdx = i; });
    if (peakBadge) {
      peakBadge.textContent = hasScrollData
        ? ('Peak: ' + series[peakIdx].value + '%')
        : ('Peak: ' + formatCompactNumber(series[peakIdx].value) + ' views');
    }

    var W = 280;
    var topY = 18;
    var baseY = 100;
    var spanY = baseY - topY;
    var stepW = W / Math.max(1, series.length);

    var stepPath = '';
    var areaPath = '';
    var guides = '';
    var peakX = stepW / 2;
    var peakY = baseY;

    series.forEach(function (pt, idx) {
      var x0 = Number((idx * stepW).toFixed(1));
      var x1 = Number(((idx + 1) * stepW).toFixed(1));
      var y = Number((baseY - Math.max(4, (pt.value / maxVal) * spanY)).toFixed(1));
      if (idx === 0) {
        stepPath = 'M ' + x0 + ' ' + y + ' H ' + x1;
        areaPath = 'M ' + x0 + ' ' + baseY + ' V ' + y + ' H ' + x1;
      } else {
        stepPath += ' V ' + y + ' H ' + x1;
        areaPath += ' V ' + y + ' H ' + x1;
      }
      if (idx === peakIdx) {
        peakX = Number(((x0 + x1) / 2).toFixed(1));
        peakY = y;
      }
      guides += '<line x1="' + x0 + '" y1="' + topY + '" x2="' + x0 + '" y2="' + baseY + '" stroke="currentColor" stroke-opacity="0.05" />';
    });
    areaPath += ' V ' + baseY + ' Z';

    var firstLbl = series[0].label;
    var midLbl = series[Math.floor(series.length / 2)].label;
    var lastLbl = series[series.length - 1].label;

    svg.innerHTML =
      '<defs>' +
        '<linearGradient id="dash-step-grad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#95eb4b" stop-opacity="0.34" />' +
          '<stop offset="100%" stop-color="#95eb4b" stop-opacity="0.02" />' +
        '</linearGradient>' +
      '</defs>' +
      guides +
      '<line x1="0" y1="' + baseY + '" x2="' + W + '" y2="' + baseY + '" stroke="currentColor" stroke-opacity="0.12" />' +
      '<path d="' + areaPath + '" fill="url(#dash-step-grad)" />' +
      '<path d="' + stepPath + '" fill="none" stroke="#4ea81e" stroke-width="2.2" stroke-linejoin="round" />' +
      '<circle cx="' + peakX + '" cy="' + peakY + '" r="5" fill="#95eb4b" fill-opacity="0.3" />' +
      '<circle cx="' + peakX + '" cy="' + peakY + '" r="3" fill="#95eb4b" stroke="#233927" stroke-width="1.5" />' +
      '<text x="2" y="115" fill="currentColor" fill-opacity="0.48" font-size="9.5" font-family="monospace">' + escapeHtml(firstLbl) + '</text>' +
      '<text x="140" y="115" text-anchor="middle" fill="currentColor" fill-opacity="0.48" font-size="9.5" font-family="monospace">' + escapeHtml(midLbl) + '</text>' +
      '<text x="278" y="115" text-anchor="end" fill="currentColor" fill-opacity="0.48" font-size="9.5" font-family="monospace">' + escapeHtml(lastLbl) + '</text>';
  }

  function renderDotMatrix(container, weekdays, key, peakDay, isTeal) {
    if (!container) return;
    var list = Array.isArray(weekdays) && weekdays.length === 7
      ? weekdays
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return { day: d, views: 0, sessions: 0, conversions: 0 }; });
    var maxVal = list.reduce(function (m, w) { return Math.max(m, Number(w[key] || 0)); }, 1);
    container.innerHTML = list.map(function (w) {
      var val = Number(w[key] || 0);
      var dots = val > 0 ? Math.max(1, Math.min(6, Math.round((val / maxVal) * 6))) : 1;
      var peakCls = (w.day === peakDay && val > 0) ? (isTeal ? ' is-peak-teal' : ' is-peak') : '';
      var dotCls = isTeal ? 'dash-dot is-soft' : 'dash-dot';
      var dotsHtml = '';
      for (var i = 0; i < dots; i++) dotsHtml += '<span class="' + dotCls + '"></span>';
      return '<div class="dash-dot-col' + peakCls + '" title="' + escapeHtml(w.day + ': ' + formatNumber(val)) + '">' + dotsHtml + '</div>';
    }).join('');
  }

  function updateFunnelTooltipFromBtn(btn) {
    var tooltip = document.getElementById('analytics-funnel-tooltip');
    var grid = document.getElementById('analytics-funnel-grid');
    if (!btn || !tooltip) return;
    if (grid) {
      grid.querySelectorAll('[data-funnel-idx]').forEach(function (el) {
        el.classList.toggle('is-active', el === btn);
      });
    }
    var count = Number(btn.getAttribute('data-funnel-count') || 0);
    var label = btn.getAttribute('data-funnel-label') || '';
    var conv = btn.getAttribute('data-funnel-conv') || '0';
    var drop = btn.getAttribute('data-funnel-drop') || '0';
    tooltip.innerHTML =
      '<strong class="text-base-content tabular-nums">' + escapeHtml(formatNumber(count)) + '</strong>' +
      '<span class="text-base-content/65">' + escapeHtml(label) + '</span>' +
      '<span class="text-base-content/30">|</span>' +
      '<span class="text-base-content/65">Step retention: <strong class="text-[#233927] dark:text-[#95eb4b] tabular-nums">' + escapeHtml(conv) + '%</strong></span>' +
      '<span class="text-base-content/30">|</span>' +
      '<span class="text-base-content/65">Drop-off: <strong class="text-base-content tabular-nums">-' + escapeHtml(drop) + '%</strong></span>';
  }

  function renderAnalytics(data) {
    if (!data || !data.totals || !data.localeSplit) return;
    lastAnalyticsSnapshot = data;

    var totalViewsEl = document.getElementById('analytics-total-views');
    var enPctEl = document.getElementById('analytics-en-pct');
    var arPctEl = document.getElementById('analytics-ar-pct');
    var conversionsEl = document.getElementById('analytics-conversions');
    var enDescEl = document.getElementById('analytics-en-views-desc');
    var arDescEl = document.getElementById('analytics-ar-views-desc');
    var convDescEl = document.getElementById('analytics-conversion-rate-desc');
    var avgTimeEl = document.getElementById('analytics-avg-visit-time');
    var avgScrollEl = document.getElementById('analytics-avg-scroll');
    var sessionsEl = document.getElementById('analytics-unique-sessions');
    var ppsDescEl = document.getElementById('analytics-pages-per-session-desc');
    var bounceEl = document.getElementById('analytics-bounce-rate');
    var uniqueFpEl = document.getElementById('analytics-unique-fingerprints');
    var humanViewsEl = document.getElementById('analytics-human-views');
    var humanSharePctEl = document.getElementById('analytics-human-share-pct');
    var suspectedBotsEl = document.getElementById('analytics-suspected-bots');
    var botRateDescEl = document.getElementById('analytics-bot-rate-desc');
    var crawlersCountEl = document.getElementById('analytics-crawlers-count');
    var crawlersDescEl = document.getElementById('analytics-crawlers-desc');
    var splitSummaryEl = document.getElementById('analytics-split-summary');
    var splitBarEn = document.getElementById('analytics-split-bar-en');
    var splitBarAr = document.getElementById('analytics-split-bar-ar');
    var dailyChartEl = document.getElementById('analytics-daily-chart');
    var dailyDetailEl = document.getElementById('analytics-daily-detail');
    var platformsEl = document.getElementById('analytics-top-platforms');
    var browsersEl = document.getElementById('analytics-top-browsers');
    var osEl = document.getElementById('analytics-top-os');
    var botBreakdownEl = document.getElementById('analytics-bot-breakdown');
    var botAgentsEl = document.getElementById('analytics-bot-agents');
    var sectionsEl = document.getElementById('analytics-top-sections');
    var countriesEl = document.getElementById('analytics-top-countries');
    var devicesEl = document.getElementById('analytics-devices');
    var referrersEl = document.getElementById('analytics-referrers');
    var clicksEl = document.getElementById('analytics-top-clicks');
    var fingerprintsTbody = document.getElementById('analytics-fingerprints-tbody');
    var tbody = document.getElementById('analytics-top-pages');

    var verifiedCrawlers = Number(data.totals.verifiedCrawlers || 0);
    var aiCrawlers = Number(data.totals.aiCrawlers || 0);
    var pageviews = Number(data.totals.pageviews || 0);
    var humanViews = Number(data.totals.humanViews || 0);
    var humanSharePct = pageviews > 0 ? Math.round((humanViews / pageviews) * 100) : 0;
    var botsTotal = Number(data.totals.suspectedBots || 0) + verifiedCrawlers + aiCrawlers;
    var botsSharePct = pageviews > 0 ? Math.round((botsTotal / pageviews) * 100) : 0;

    if (totalViewsEl) totalViewsEl.textContent = formatNumber(pageviews);
    if (enPctEl) enPctEl.textContent = String(data.localeSplit.enPct) + '%';
    if (arPctEl) arPctEl.textContent = String(data.localeSplit.arPct) + '%';
    if (conversionsEl) conversionsEl.textContent = formatNumber(data.totals.conversions);
    if (enDescEl) enDescEl.textContent = formatNumber(data.totals.enViews) + ' English visits';
    if (arDescEl) arDescEl.textContent = formatNumber(data.totals.arViews) + ' Arabic visits';
    if (convDescEl) convDescEl.textContent = String(data.totals.conversionRate) + '% conversion rate';
    if (avgTimeEl) avgTimeEl.textContent = formatDurationSec(data.totals.avgVisitSec);
    if (avgScrollEl) avgScrollEl.textContent = String(Math.round(Number(data.totals.avgScrollPct || 0))) + '%';
    if (sessionsEl) sessionsEl.textContent = formatNumber(data.totals.uniqueSessions);
    if (ppsDescEl) ppsDescEl.textContent = String(Number(data.totals.pagesPerSession || 0)) + ' pages / session';
    if (bounceEl) bounceEl.textContent = String(Number(data.totals.bounceRatePct || 0)) + '%';
    if (uniqueFpEl) uniqueFpEl.textContent = formatNumber(data.totals.uniqueFingerprints);
    if (humanViewsEl) humanViewsEl.textContent = formatNumber(humanViews);
    if (humanSharePctEl) humanSharePctEl.textContent = String(humanSharePct) + '%';
    if (suspectedBotsEl) suspectedBotsEl.textContent = formatNumber(data.totals.suspectedBots);
    if (botRateDescEl) botRateDescEl.textContent = String(Number(data.totals.botRatePct || 0)) + '% automated share';
    if (crawlersCountEl) crawlersCountEl.textContent = formatNumber(verifiedCrawlers + aiCrawlers);
    if (crawlersDescEl) crawlersDescEl.textContent = formatNumber(verifiedCrawlers) + ' search · ' + formatNumber(aiCrawlers) + ' AI';

    var barHuman = document.getElementById('analytics-bar-human');
    var barEn = document.getElementById('analytics-bar-en');
    var barAr = document.getElementById('analytics-bar-ar');
    var barBots = document.getElementById('analytics-bar-bots');
    if (barHuman) barHuman.style.width = Math.max(4, humanSharePct) + '%';
    if (barEn) barEn.style.width = Math.max(4, Number(data.localeSplit.enPct || 0)) + '%';
    if (barAr) barAr.style.width = Math.max(4, Number(data.localeSplit.arPct || 0)) + '%';
    if (barBots) barBots.style.width = Math.max(4, botsSharePct) + '%';

    var bilingualBalanceEl = document.getElementById('analytics-bilingual-balance');
    if (bilingualBalanceEl) {
      bilingualBalanceEl.innerHTML =
        '<span class="text-[#233927] dark:text-[#95eb4b]">' + escapeHtml(String(data.localeSplit.enPct)) + '% EN</span> · ' +
        escapeHtml(String(data.localeSplit.arPct)) + '% AR';
    }

    // Period-over-period comparisons
    var comp = data.comparison || {};
    var periodLbl = document.getElementById('analytics-period-label');
    if (periodLbl && comp.days) periodLbl.textContent = 'Last ' + comp.days + 'd';
    var viewsDeltaPill = document.getElementById('analytics-views-delta-pill');
    if (viewsDeltaPill) {
      var dp = comp.pageviewsDeltaPct;
      var cls = dp == null ? 'is-flat' : (dp > 0 ? 'is-up' : (dp < 0 ? 'is-down' : 'is-flat'));
      var arrow = dp == null ? '•' : (dp > 0 ? '▲' : (dp < 0 ? '▼' : '•'));
      viewsDeltaPill.className = 'dash-delta-pill ' + cls;
      viewsDeltaPill.innerHTML = '<span aria-hidden="true">' + arrow + '</span><span>' + (dp == null ? 'Baseline' : (Math.abs(dp) + '%')) + '</span>';
    }
    var sessionsDeltaEl = document.getElementById('analytics-sessions-delta');
    if (sessionsDeltaEl) {
      var sd = Number(comp.uniqueSessionsDelta || 0);
      sessionsDeltaEl.textContent = formatSignedDelta(sd);
      sessionsDeltaEl.className = 'font-display text-sm font-semibold tabular-nums ' + (sd >= 0 ? 'text-[#233927] dark:text-[#95eb4b]' : 'text-error');
    }
    var leadsDeltaEl = document.getElementById('analytics-leads-delta');
    if (leadsDeltaEl) {
      var ld = Number(comp.conversionsDelta || 0);
      leadsDeltaEl.textContent = formatSignedDelta(ld);
      leadsDeltaEl.className = 'font-display text-sm font-semibold tabular-nums ' + (ld >= 0 ? 'text-[#233927] dark:text-[#95eb4b]' : 'text-error');
    }

    // 5-Stage Hatched Funnel
    var funnelGrid = document.getElementById('analytics-funnel-grid');
    if (funnelGrid && Array.isArray(data.funnel) && data.funnel.length > 0) {
      var maxFunnel = data.funnel.reduce(function (m, s) { return Math.max(m, Number(s.count || 0)); }, 1);
      funnelGrid.innerHTML = data.funnel.map(function (st, idx) {
        var stCount = Number(st.count || 0);
        var barH = stCount > 0 ? Math.max(18, Math.round((stCount / maxFunnel) * 100)) : 6;
        return (
          '<button type="button" data-funnel-idx="' + idx + '" data-funnel-label="' + escapeHtml(st.label) + '" data-funnel-count="' + escapeHtml(String(st.count)) + '" data-funnel-conv="' + escapeHtml(String(st.conversionFromPrevPct)) + '" data-funnel-drop="' + escapeHtml(String(st.dropOffPct)) + '" class="dash-funnel-col' + (idx === 1 ? ' is-active' : '') + '">' +
            '<div class="space-y-0.5 pb-2">' +
              '<span class="block text-[11px] font-medium text-base-content/60 truncate">' + escapeHtml(st.label) + '</span>' +
              '<span class="block font-display text-lg sm:text-2xl font-semibold tracking-tight tabular-nums text-base-content">' + escapeHtml(formatCompactNumber(st.count)) + '</span>' +
            '</div>' +
            '<div class="flex-1 flex items-end pt-2"><div class="dash-funnel-bar-body' + (stCount === 0 ? ' opacity-35' : '') + '" style="height:' + barH + '%"></div></div>' +
          '</button>'
        );
      }).join('');
      var defaultStageBtn = funnelGrid.querySelector('[data-funnel-idx="1"]') || funnelGrid.querySelector('[data-funnel-idx="0"]');
      if (defaultStageBtn) updateFunnelTooltipFromBtn(defaultStageBtn);
    }

    // Dot-Matrix Sparklines + Peak Badges
    var sessPeakPill = document.getElementById('analytics-sessions-peak-pill');
    var leadsPeakPill = document.getElementById('analytics-leads-peak-pill');
    if (sessPeakPill) sessPeakPill.textContent = 'Peak: ' + (data.peakViewsDay || '—');
    if (leadsPeakPill) leadsPeakPill.textContent = 'Highest: ' + (data.peakConversionsDay || '—');
    renderDotMatrix(document.getElementById('analytics-dot-sessions'), data.weekdayDistribution, 'views', data.peakViewsDay, false);
    renderDotMatrix(document.getElementById('analytics-dot-leads'), data.weekdayDistribution, 'conversions', data.peakConversionsDay, true);

    // Stepped Reading Depth SVG
    renderSteppedTrendSvg(data.dailySeries, data.totals.avgScrollPct);

    // Insights Spotlight Carousel
    if (Array.isArray(data.insights) && data.insights.length > 0) {
      analyticsInsightsList = data.insights;
      analyticsActiveInsightIdx = 0;
      renderActiveInsight();
    }

    if (splitSummaryEl) {
      splitSummaryEl.textContent = 'EN ' + data.localeSplit.enPct + '% · AR ' + data.localeSplit.arPct + '%';
    }
    if (splitBarEn) {
      splitBarEn.style.width = Math.min(100, Math.max(0, Number(data.localeSplit.enPct || 0))) + '%';
    }
    if (splitBarAr) {
      splitBarAr.style.width = Math.min(100, Math.max(0, Number(data.localeSplit.arPct || 0))) + '%';
    }

    if (dailyChartEl) {
      dailyChartEl.textContent = '';
      var daily = Array.isArray(data.dailySeries) ? data.dailySeries.slice(-21) : [];
      if (daily.length === 0) {
        var emptyChart = document.createElement('div');
        emptyChart.className = 'w-full h-full flex items-center justify-center rounded-xl border border-dashed border-base-content/12 text-xs text-base-content/55';
        emptyChart.textContent = 'Visit any public page to see daily traffic bars appear here.';
        dailyChartEl.appendChild(emptyChart);
        if (dailyDetailEl) dailyDetailEl.textContent = 'Waiting for daily activity';
      } else {
        var maxDaily = daily.reduce(function (m, pt) { return Math.max(m, Number(pt.pageviews || 0)); }, 1);
        var lastDetail = '';
        daily.forEach(function (pt) {
          var total = Number(pt.pageviews || 0);
          var enV = Number(pt.enViews || 0);
          var arV = Number(pt.arViews || 0);
          var botV = Number(pt.botViews || 0);
          var totalH = Math.max(8, Math.round((total / maxDaily) * 100));
          var enShare = total > 0 ? Math.round((enV / total) * 100) : 0;
          var arShare = Math.max(0, 100 - enShare);
          var detailStr = String(pt.date || '') + ' · ' + total + ' views (EN ' + enV + ', AR ' + arV + ', Bots ' + botV + ')' + (pt.conversions ? ', ' + pt.conversions + ' leads' : '');
          lastDetail = detailStr;

          var col = document.createElement('button');
          col.type = 'button';
          col.setAttribute('data-daily-bar-detail', detailStr);
          col.className = 'flex-1 min-w-[24px] sm:min-w-[16px] h-full flex flex-col justify-end items-center gap-1.5 group cursor-pointer focus:outline-none';
          col.title = detailStr;

          var barTrack = document.createElement('div');
          barTrack.className = 'w-full max-w-[30px] flex-1 flex items-end';

          var barStack = document.createElement('div');
          barStack.className = 'w-full rounded-t-md overflow-hidden flex flex-col justify-end transition-opacity group-hover:opacity-85 group-focus:ring-2 group-focus:ring-[#95eb4b]';
          barStack.style.height = totalH + '%';

          if (arShare > 0) {
            var arSeg = document.createElement('div');
            arSeg.className = 'w-full dash-hatch-sage';
            arSeg.style.height = arShare + '%';
            barStack.appendChild(arSeg);
          }
          if (enShare > 0) {
            var enSeg = document.createElement('div');
            enSeg.className = 'w-full dash-hatch-lime';
            enSeg.style.height = enShare + '%';
            barStack.appendChild(enSeg);
          }

          barTrack.appendChild(barStack);
          col.appendChild(barTrack);

          var lbl = document.createElement('span');
          lbl.className = 'text-[10px] font-mono text-base-content/50 tabular-nums';
          lbl.textContent = String(pt.date || '').slice(5);
          col.appendChild(lbl);

          dailyChartEl.appendChild(col);
        });
        if (dailyDetailEl) dailyDetailEl.textContent = lastDetail;
      }
    }

    renderShareBars(platformsEl, data.topPlatforms, 'platform', 'No platform visits recorded yet.', 'dash-hatch-lime', platformIconSvg);
    renderShareBars(browsersEl, data.topBrowsers, 'browser', 'No browser agents recorded yet.', 'dash-hatch-teal', browserIconSvg);
    renderShareBars(osEl, data.topOperatingSystems, 'os', 'No OS signals recorded yet.', 'dash-hatch-sage', osIconSvg);

    if (botBreakdownEl) {
      var bots = Array.isArray(data.botBreakdown) ? data.botBreakdown : [];
      if (bots.length === 0) {
        botBreakdownEl.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">No traffic classification recorded yet.</p>';
      } else {
        botBreakdownEl.innerHTML = bots.map(function (b) {
          var hatchCls = b.category === 'human' ? 'dash-hatch-lime' : (b.category === 'suspected_bot' ? 'dash-hatch-rose' : (b.category === 'ai_crawler' ? 'dash-hatch-amber' : 'dash-hatch-teal'));
          return (
            '<div class="dash-subcard p-3 space-y-2">' +
              '<div class="flex items-center justify-between gap-2 text-xs">' +
                '<div class="flex items-center gap-2 min-w-0">' +
                  '<span class="status status-xs ' + botStatusDotClass(b.category) + '" aria-hidden="true"></span>' +
                  '<span class="badge badge-xs font-medium ' + botBadgeClass(b.category) + '">' + escapeHtml(b.label) + '</span>' +
                '</div>' +
                '<span class="tabular-nums text-base-content/75 shrink-0">' + escapeHtml(formatNumber(b.visits)) + ' (' + escapeHtml(String(b.sharePct)) + '%)</span>' +
              '</div>' +
              '<div class="dash-hatch-track h-1.5" aria-hidden="true">' +
                '<div class="dash-hatch-fill ' + hatchCls + '" style="width:' + Math.max(4, Number(b.sharePct || 0)) + '%"></div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (botAgentsEl) {
      var agents = (Array.isArray(data.topBotAgents) ? data.topBotAgents : []).filter(function (ag) {
        return !isAnalyticsItemArchived('bot:' + String(ag.agent || ''));
      });
      if (agents.length === 0) {
        botAgentsEl.innerHTML = '<tr class="block md:table-row"><td colspan="5" class="block md:table-cell text-center py-8 text-xs text-base-content/55">No active bots or crawlers in this view.</td></tr>';
      } else {
        botAgentsEl.innerHTML = agents.map(function (ag) {
          var key = 'bot:' + String(ag.agent || '');
          var lbl = 'Bot: ' + String(ag.agent || '');
          return (
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/6 bg-base-100 p-3 md:p-0 hover:bg-base-200/30 text-xs">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 font-medium text-base-content">' +
                '<div class="flex items-center justify-between gap-2 md:block">' +
                  '<span class="break-words">' + escapeHtml(ag.agent) + '</span>' +
                  makeArchiveItemBtnHtml(key, lbl, 'md:hidden shrink-0') +
                '</div>' +
                '<div class="flex items-center justify-between gap-2 mt-2 md:hidden">' +
                  '<span class="badge badge-xs font-medium ' + botBadgeClass(ag.category) + '">' + escapeHtml(botShortLabel(ag.category)) + '</span>' +
                  '<span class="inline-flex items-center gap-2 tabular-nums text-base-content/75"><strong>' + escapeHtml(formatNumber(ag.visits)) + '</strong>' + riskMeterHtml(ag.avgScore) + '</span>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell"><span class="badge badge-xs font-medium ' + botBadgeClass(ag.category) + '">' + escapeHtml(botShortLabel(ag.category)) + '</span></td>' +
              '<td class="hidden md:table-cell text-end tabular-nums font-semibold">' + escapeHtml(formatNumber(ag.visits)) + '</td>' +
              '<td class="hidden md:table-cell text-end">' + riskMeterHtml(ag.avgScore) + '</td>' +
              '<td class="hidden md:table-cell text-end">' + makeArchiveItemBtnHtml(key, lbl, '') + '</td>' +
            '</tr>'
          );
        }).join('');
      }
    }

    if (sectionsEl) {
      var secs = (Array.isArray(data.topSections) ? data.topSections : []).filter(function (sec) {
        return !isAnalyticsItemArchived('section:' + String(sec.path || '') + '|' + String(sec.sectionLabel || ''));
      });
      if (secs.length === 0) {
        sectionsEl.innerHTML =
          '<div class="md:col-span-2 py-10 text-center text-xs text-base-content/55 rounded-xl border border-dashed border-base-content/12">No active section reads in this view.</div>';
      } else {
        var maxSec = secs.reduce(function (m, s) { return Math.max(m, Number(s.reads || 0)); }, 1);
        sectionsEl.innerHTML = secs.map(function (sec) {
          var pct = Math.max(6, Math.round((Number(sec.reads || 0) / maxSec) * 100));
          var key = 'section:' + String(sec.path || '') + '|' + String(sec.sectionLabel || '');
          var lbl = 'Section: ' + String(sec.sectionLabel || '');
          return (
            '<div class="dash-subcard p-3.5 space-y-2">' +
              '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">' +
                '<div class="min-w-0 flex items-center gap-2">' +
                  routeIconSvg(sec.path) +
                  '<span class="font-medium text-sm text-base-content break-words">' + escapeHtml(sec.sectionLabel) + '</span>' +
                  '<span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-base-200 text-base-content/60 shrink-0">' + escapeHtml(sec.path) + '</span>' +
                '</div>' +
                '<div class="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 text-xs tabular-nums">' +
                  '<div><span class="font-semibold text-base-content">' + escapeHtml(formatNumber(sec.reads)) + ' reads</span>' +
                  '<span class="text-base-content/55 ms-1.5">avg ' + escapeHtml(formatDurationSec(sec.avgDwellSec)) + '</span></div>' +
                  makeArchiveItemBtnHtml(key, lbl, 'h-6 w-6 min-h-0') +
                '</div>' +
              '</div>' +
              '<div class="dash-hatch-track h-1.5" aria-hidden="true">' +
                '<div class="dash-hatch-fill dash-hatch-lime" style="width:' + pct + '%"></div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (countriesEl) {
      var countries = Array.isArray(data.topCountries) ? data.topCountries : [];
      if (countries.length === 0) {
        countriesEl.innerHTML =
          '<div class="py-10 text-center text-xs text-base-content/55 rounded-xl border border-dashed border-base-content/12">No country signals recorded yet. Regions populate automatically on live visitor sessions.</div>';
      } else {
        var maxC = countries.reduce(function (m, c) { return Math.max(m, Number(c.visits || 0)); }, 1);
        countriesEl.innerHTML = countries.map(function (c) {
          var pct = Math.max(6, Math.round((Number(c.visits || 0) / maxC) * 100));
          return (
            '<div class="dash-subcard p-3 space-y-2">' +
              '<div class="flex items-center justify-between gap-3">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                  countryFlagSvg(c.countryCode, c.countryName) +
                  '<span class="text-sm font-medium text-base-content truncate">' + escapeHtml(c.countryName) + '</span>' +
                  '<span class="text-[10px] font-mono text-base-content/45 uppercase shrink-0">' + escapeHtml(c.countryCode) + '</span>' +
                '</div>' +
                '<div class="flex items-center gap-2 shrink-0 text-xs tabular-nums">' +
                  '<span class="font-semibold text-base-content">' + escapeHtml(formatNumber(c.visits)) + '</span>' +
                  '<span class="text-base-content/55">' + escapeHtml(String(c.sharePct)) + '%</span>' +
                '</div>' +
              '</div>' +
              '<div class="dash-hatch-track h-1.5" aria-hidden="true">' +
                '<div class="dash-hatch-fill dash-hatch-lime" style="width:' + pct + '%"></div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (devicesEl) {
      var devs = Array.isArray(data.deviceBreakdown) ? data.deviceBreakdown : [];
      if (devs.length === 0) {
        devicesEl.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">No device data yet.</p>';
      } else {
        devicesEl.innerHTML = devs.map(function (d) {
          var lbl = formatDeviceLabel(d.device);
          return (
            '<div class="space-y-1.5">' +
              '<div class="flex items-center justify-between text-xs gap-2">' +
                '<div class="flex items-center gap-2 min-w-0">' + deviceIconSvg(d.device) + '<span class="font-medium text-base-content">' + escapeHtml(lbl) + '</span></div>' +
                '<span class="tabular-nums text-base-content/70">' + escapeHtml(formatNumber(d.visits)) + ' · <strong class="text-base-content">' + escapeHtml(String(d.sharePct)) + '%</strong></span>' +
              '</div>' +
              '<div class="dash-hatch-track h-1.5" aria-hidden="true">' +
                '<div class="dash-hatch-fill ' + (d.device === 'bot' ? 'dash-hatch-rose' : 'dash-hatch-lime') + '" style="width:' + Math.max(4, Number(d.sharePct || 0)) + '%"></div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (referrersEl) {
      var refs = (Array.isArray(data.topReferrers) ? data.topReferrers : []).filter(function (ref) {
        return !isAnalyticsItemArchived('referrer:' + String(ref.source || ''));
      });
      if (refs.length === 0) {
        referrersEl.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">No active traffic sources in this view.</p>';
      } else {
        referrersEl.innerHTML = refs.map(function (ref) {
          var key = 'referrer:' + String(ref.source || '');
          var lbl = 'Source: ' + String(ref.source || '');
          return (
            '<div class="flex items-center justify-between gap-2 py-1.5 border-b border-base-content/8 last:border-b-0 text-xs">' +
              '<div class="flex items-center gap-2 min-w-0">' + platformIconSvg(ref.source) + '<span class="font-medium text-base-content truncate">' + escapeHtml(ref.source) + '</span></div>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<span class="tabular-nums text-base-content/70">' + escapeHtml(formatNumber(ref.visits)) + ' (' + escapeHtml(String(ref.sharePct)) + '%)</span>' +
                makeArchiveItemBtnHtml(key, lbl, 'h-6 w-6 min-h-0') +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (clicksEl) {
      var clks = (Array.isArray(data.topClicks) ? data.topClicks : []).filter(function (clk) {
        return !isAnalyticsItemArchived('click:' + String(clk.path || '') + '|' + String(clk.label || ''));
      });
      if (clks.length === 0) {
        clicksEl.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">No active CTA clicks in this view.</p>';
      } else {
        clicksEl.innerHTML = clks.map(function (clk) {
          var key = 'click:' + String(clk.path || '') + '|' + String(clk.label || '');
          var lbl = 'CTA: ' + String(clk.label || '');
          return (
            '<div class="flex items-center justify-between gap-2 py-1.5 border-b border-base-content/8 last:border-b-0 text-xs">' +
              '<div class="min-w-0">' +
                '<div class="font-medium text-base-content truncate">' + escapeHtml(clk.label) + '</div>' +
                '<div class="font-mono text-[10px] text-base-content/50 truncate">' + escapeHtml(clk.path) + ' → ' + escapeHtml(clk.targetHref) + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<span class="badge badge-xs bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0 font-semibold tabular-nums">' +
                  escapeHtml(formatNumber(clk.clicks)) +
                '</span>' +
                makeArchiveItemBtnHtml(key, lbl, 'h-6 w-6 min-h-0') +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (fingerprintsTbody) {
      var fps = (Array.isArray(data.recentFingerprints) ? data.recentFingerprints : []).filter(function (fp) {
        var fpKey = 'fp:' + String(fp.fingerprintHash || 'unknown') + '|' + String(fp.path || '/') + '|' + String(fp.createdAt || '');
        return !isAnalyticsItemArchived(fpKey);
      });
      if (fps.length === 0) {
        fingerprintsTbody.innerHTML =
          '<tr class="block md:table-row"><td colspan="7" class="block md:table-cell text-center py-8 text-xs text-base-content/55">No active visitor fingerprints in this view.</td></tr>';
      } else {
        fingerprintsTbody.innerHTML = fps.map(function (fp) {
          var fpShort = String(fp.fingerprintHash || '—').slice(0, 12);
          var fpKey = 'fp:' + String(fp.fingerprintHash || 'unknown') + '|' + String(fp.path || '/') + '|' + String(fp.createdAt || '');
          var fpLbl = 'Visitor ' + fpShort + ' (' + String(fp.path || '/') + ')';
          var hwLine =
            (fp.screenRes && fp.screenRes !== '—' ? escapeHtml(fp.screenRes) : 'No JS') +
            (fp.pixelRatio && fp.pixelRatio !== 1 ? (' @' + escapeHtml(String(fp.pixelRatio)) + 'x') : '') +
            (fp.cpuCores ? (' · ' + escapeHtml(String(fp.cpuCores)) + 'c') : '') +
            (fp.deviceMemoryGb ? (' · ' + escapeHtml(String(fp.deviceMemoryGb)) + 'GB') : '');
          var gpuLine = fp.webglRenderer
            ? '<div class="text-[10px] text-base-content/50 truncate max-w-full md:max-w-[210px]" title="' + escapeHtml(fp.webglRenderer) + '">' + escapeHtml(fp.webglRenderer) + '</div>'
            : '';
          var sigLine = Array.isArray(fp.botSignals) && fp.botSignals.length > 0
            ? '<div class="text-[10px] font-mono text-base-content/50 mt-0.5 max-w-[160px] ms-auto truncate" title="' + escapeHtml(fp.botSignals.join(', ')) + '">' + escapeHtml(fp.botSignals.slice(0, 2).join(', ')) + '</div>'
            : '';
          var verdictBadge =
            '<span class="badge badge-xs font-medium ' + botBadgeClass(fp.botCategory) + '">' +
              escapeHtml(botShortLabel(fp.botCategory)) +
            '</span>';
          var riskPart = Number(fp.botScore || 0) > 0 ? riskMeterHtml(fp.botScore) : '';
          var flagHtml = fp.countryCode ? countryFlagSvg(fp.countryCode, fp.countryName) : '';
          return (
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/6 bg-base-100 p-3.5 md:p-0 hover:bg-base-200/30 align-top text-xs">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 md:whitespace-nowrap">' +
                '<div class="flex items-center justify-between gap-2 md:block">' +
                  '<div class="flex items-center gap-2 min-w-0">' +
                    deviceIconSvg(fp.deviceClass) +
                    '<div class="min-w-0">' +
                      '<div class="font-mono font-semibold text-base-content">' + escapeHtml(fpShort) + '</div>' +
                      '<div class="text-[10px] text-base-content/50 uppercase mt-0.5">' + escapeHtml(fp.locale || 'en') + ' · ' + escapeHtml(formatDeviceLabel(fp.deviceClass)) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="flex items-center gap-1.5 md:hidden shrink-0">' +
                    verdictBadge +
                    makeArchiveItemBtnHtml(fpKey, fpLbl, '') +
                  '</div>' +
                '</div>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-2.5 mt-2.5 border-t border-base-content/8 md:border-0 md:mt-0 md:py-2.5 md:px-3 md:min-w-[145px]">' +
                '<div class="font-mono text-base-content break-all">' + escapeHtml(fp.path || '/') + '</div>' +
                '<div class="flex items-center gap-1.5 text-[11px] text-base-content/60 mt-1">' + platformIconSvg(fp.platform) + '<span>' + escapeHtml(fp.platform || 'Direct') + '</span></div>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-2 md:py-2.5 md:px-3 md:min-w-[155px]">' +
                '<div class="flex items-center gap-1.5">' + browserIconSvg(fp.browser) + '<span class="font-medium text-base-content">' + escapeHtml(fp.browser || 'Unknown') + (fp.browserVersion ? (' ' + escapeHtml(fp.browserVersion)) : '') + '</span></div>' +
                '<div class="text-[11px] text-base-content/60 mt-0.5 ps-8">' + escapeHtml(fp.os || 'Unknown') + (fp.osVersion ? (' ' + escapeHtml(fp.osVersion)) : '') + '</div>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-1.5 md:py-2.5 md:px-3 md:min-w-[165px]">' +
                '<div class="font-mono text-[11px] text-base-content/75">' + hwLine + '</div>' +
                gpuLine +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-1.5 md:py-2.5 md:px-3 md:whitespace-nowrap">' +
                '<div class="flex items-center justify-between md:block text-[11px]">' +
                  '<div class="inline-flex items-center gap-1.5 text-base-content/85">' + flagHtml + '<span>' + escapeHtml(fp.countryCode || '—') + (fp.timezone ? (' · ' + escapeHtml(fp.timezone)) : '') + '</span></div>' +
                  '<span class="text-base-content/55 tabular-nums md:block mt-0.5">' +
                    (Number(fp.durationSec || 0) > 0 ? (escapeHtml(formatDurationSec(fp.durationSec)) + ' · ' + escapeHtml(String(fp.maxScrollPct || 0)) + '% scroll') : 'Server hit') +
                  '</span>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell text-end whitespace-nowrap"><div class="inline-flex flex-col items-end gap-1">' + verdictBadge + riskPart + '</div>' + sigLine + '</td>' +
              '<td class="hidden md:table-cell text-end">' + makeArchiveItemBtnHtml(fpKey, fpLbl, '') + '</td>' +
            '</tr>'
          );
        }).join('');
      }
    }

    if (tbody) {
      var rows = (Array.isArray(data.topPages) ? data.topPages : []).filter(function (r) {
        return !isAnalyticsItemArchived('page:' + String(r.path || '/'));
      });
      if (rows.length === 0) {
        tbody.innerHTML =
          '<tr class="block md:table-row"><td colspan="6" class="block md:table-cell text-center py-10 text-xs sm:text-sm text-base-content/55">No active routes in this view.</td></tr>';
      } else {
        var maxViews = rows.reduce(function (m, r) { return Math.max(m, Number(r.views || 0)); }, 1);
        tbody.innerHTML = rows.map(function (row) {
          var pathStr = String(row.path || '/');
          var key = 'page:' + pathStr;
          var barPct = Math.max(5, Math.round((Number(row.views || 0) / maxViews) * 100));
          var durText = Number(row.avgDurationSec || 0) > 0 ? formatDurationSec(row.avgDurationSec) : '—';
          var scrollText = Number(row.avgScrollPct || 0) > 0 ? (String(row.avgScrollPct) + '%') : '—';
          return (
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/6 bg-base-100 p-3.5 md:p-0 hover:bg-base-200/30">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 min-w-[170px]">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<div class="flex items-center gap-2.5 min-w-0">' +
                    routeIconSvg(pathStr) +
                    '<div class="min-w-0 flex-1">' +
                      '<div class="font-medium text-sm text-base-content break-all">' + escapeHtml(pathStr) + '</div>' +
                      '<div class="mt-1 dash-hatch-track h-1.5 md:max-w-[170px]" aria-hidden="true">' +
                        '<div class="dash-hatch-fill dash-hatch-lime" style="width:' + barPct + '%"></div>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                  makeArchiveItemBtnHtml(key, pathStr, 'md:hidden shrink-0') +
                '</div>' +
                '<div class="grid grid-cols-4 gap-2 mt-3 pt-2.5 border-t border-base-content/8 md:hidden text-xs tabular-nums">' +
                  '<div><span class="block text-[10px] text-base-content/50">Views</span><strong class="text-base-content">' + escapeHtml(formatNumber(row.views)) + '</strong></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">EN / AR</span><span class="text-base-content/75">' + escapeHtml(formatNumber(row.enViews)) + ' / ' + escapeHtml(formatNumber(row.arViews)) + '</span></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">Time</span><span class="text-base-content/75">' + escapeHtml(durText) + '</span></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">Scroll</span><span class="text-base-content/75">' + escapeHtml(scrollText) + '</span></div>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums font-semibold text-base-content">' + escapeHtml(formatNumber(row.views)) + '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums whitespace-nowrap">' +
                '<span class="badge badge-xs bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b] border-0 font-mono">EN ' + escapeHtml(formatNumber(row.enViews)) + '</span>' +
                '<span class="badge badge-xs badge-ghost font-mono ms-1">AR ' + escapeHtml(formatNumber(row.arViews)) + '</span>' +
              '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums text-base-content/75 whitespace-nowrap">' + escapeHtml(durText) + '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums text-base-content/75">' + escapeHtml(scrollText) + '</td>' +
              '<td class="hidden md:table-cell text-end">' + makeArchiveItemBtnHtml(key, pathStr, '') + '</td>' +
            '</tr>'
          );
        }).join('');
      }
    }

    applyAnalyticsVisibility();
  }

  var analyticsSkeleton = createSkeletonController({
    getTargets: function () { return [document.getElementById('analytics-data-region')]; },
    getStatusEl: function () { return document.getElementById('analytics-loading-status'); },
    message: 'Loading overview analytics metrics…',
    minDwellMs: 240
  });

  async function loadAnalytics(daysOverride) {
    var daysSelect = document.getElementById('analytics-days-select');
    var refreshIcon = document.querySelector('#analytics-refresh-btn svg');
    var days = daysOverride || (daysSelect ? Number(daysSelect.value) : 30) || 30;
    if (refreshIcon) refreshIcon.classList.add('animate-spin');
    try {
      return await analyticsSkeleton.run(
        function () {
          return apiFetch('/api/admin/analytics?days=' + encodeURIComponent(String(days)));
        },
        function (data) {
          renderAnalytics(data);
        },
        'Loading analytics for the last ' + days + ' days…'
      );
    } finally {
      if (refreshIcon) refreshIcon.classList.remove('animate-spin');
    }
  }

  function updateTrackingBadges(settings) {
    var umamiBadge = document.getElementById('umami-status-badge');
    var ga4Badge = document.getElementById('ga4-status-badge');
    var umamiActive = Boolean(settings && settings.umamiWebsiteId && settings.umamiWebsiteId.trim().length > 0);
    var ga4Active = Boolean(settings && settings.ga4MeasurementId && settings.ga4MeasurementId.trim().length > 0);

    if (umamiBadge) {
      umamiBadge.textContent = 'Umami: ' + (umamiActive ? 'Active' : 'Off');
      umamiBadge.className = 'badge badge-xs ' + (umamiActive ? 'bg-[#95eb4b] text-[#0b120e] border-0 font-bold' : 'badge-soft');
    }
    if (ga4Badge) {
      ga4Badge.textContent = 'GA4: ' + (ga4Active ? 'Active' : 'Off');
      ga4Badge.className = 'badge badge-xs ' + (ga4Active ? 'bg-[#95eb4b] text-[#0b120e] border-0 font-bold' : 'badge-soft');
    }
  }

  function populateTrackingForm(settings) {
    if (!settings) return;
    var umamiIdInput = document.getElementById('umami-id-input');
    var umamiUrlInput = document.getElementById('umami-url-input');
    var ga4IdInput = document.getElementById('ga4-id-input');

    if (umamiIdInput && typeof settings.umamiWebsiteId === 'string' && document.activeElement !== umamiIdInput) {
      umamiIdInput.value = settings.umamiWebsiteId;
    }
    if (umamiUrlInput && typeof settings.umamiScriptUrl === 'string' && document.activeElement !== umamiUrlInput) {
      umamiUrlInput.value = settings.umamiScriptUrl;
    }
    if (ga4IdInput && typeof settings.ga4MeasurementId === 'string' && document.activeElement !== ga4IdInput) {
      ga4IdInput.value = settings.ga4MeasurementId;
    }
    updateTrackingBadges(settings);
  }

  function setTrackingStatus(message, isError) {
    var statusEl = document.getElementById('tracking-form-status');
    if (!statusEl) return;
    if (!message) {
      statusEl.className = 'hidden mt-3';
      statusEl.textContent = '';
      return;
    }
    statusEl.className = 'alert ' + (isError ? 'alert-error' : 'alert-success') + ' alert-soft text-sm mt-3';
    statusEl.textContent = message;
  }

  function initAnalyticsAndTracking() {
    var panel = document.getElementById('admin-tab-analytics');
    var daysSelect = document.getElementById('analytics-days-select');
    var refreshBtn = document.getElementById('analytics-refresh-btn');
    var viewTabs = document.getElementById('analytics-view-tabs');
    var heroModeToggle = document.getElementById('analytics-hero-mode-toggle');
    var funnelView = document.getElementById('analytics-hero-funnel-view');
    var dailyView = document.getElementById('analytics-hero-daily-view');
    var heroSubtitle = document.getElementById('analytics-hero-subtitle');
    var insightPrevBtn = document.getElementById('analytics-insight-prev');
    var insightNextBtn = document.getElementById('analytics-insight-next');
    var insightDotsEl = document.getElementById('analytics-insight-dots');
    var archivedBtn = document.getElementById('analytics-archived-btn');
    var archivedModal = document.getElementById('analytics-archived-modal');
    var archivedCloseBtn = document.getElementById('analytics-archived-close-btn');
    var archivedListEl = document.getElementById('analytics-archived-list');
    var restoreAllBtn = document.getElementById('analytics-restore-all-btn');
    var trackingForm = document.getElementById('admin-tracking-form');
    var saveTrackingBtn = document.getElementById('save-tracking-btn');

    if (viewTabs) {
      viewTabs.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-analytics-view]');
        if (!btn) return;
        analyticsActiveView = btn.getAttribute('data-analytics-view') || 'all';
        viewTabs.querySelectorAll('[data-analytics-view]').forEach(function (tabBtn) {
          var active = tabBtn === btn;
          tabBtn.setAttribute('aria-selected', active ? 'true' : 'false');
          tabBtn.className = 'btn btn-xs sm:btn-sm h-8 rounded-full border-0 px-3.5 font-medium ' +
            (active ? 'bg-[#95eb4b] text-[#0b120e]' : 'btn-ghost text-base-content/70');
        });
        if (typeof btn.scrollIntoView === 'function') {
          try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
        }
        applyAnalyticsVisibility();
      });
    }

    if (heroModeToggle && funnelView && dailyView) {
      heroModeToggle.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-hero-mode]');
        if (!btn) return;
        var mode = btn.getAttribute('data-hero-mode');
        var isFunnel = mode !== 'daily';
        heroModeToggle.querySelectorAll('[data-hero-mode]').forEach(function (b) {
          var active = b === btn;
          b.setAttribute('aria-selected', active ? 'true' : 'false');
          b.className = 'btn btn-xs h-7 rounded-full border-0 px-3 ' +
            (active ? 'font-semibold bg-[#95eb4b] text-[#0b120e]' : 'font-medium btn-ghost text-base-content/70');
        });
        funnelView.classList.toggle('hidden', !isFunnel);
        funnelView.hidden = !isFunnel;
        dailyView.classList.toggle('hidden', isFunnel);
        dailyView.hidden = isFunnel;
        if (heroSubtitle) {
          heroSubtitle.textContent = isFunnel
            ? 'Hover or tap any stage to inspect step conversion and drop-off.'
            : 'Hover or tap any day bar to inspect English, Arabic, and bot counts.';
        }
      });
    }

    if (insightPrevBtn) {
      insightPrevBtn.addEventListener('click', function () {
        analyticsActiveInsightIdx -= 1;
        renderActiveInsight();
      });
    }
    if (insightNextBtn) {
      insightNextBtn.addEventListener('click', function () {
        analyticsActiveInsightIdx += 1;
        renderActiveInsight();
      });
    }
    if (insightDotsEl) {
      insightDotsEl.addEventListener('click', function (event) {
        var dotBtn = event.target.closest('[data-insight-slide]');
        if (!dotBtn) return;
        analyticsActiveInsightIdx = Number(dotBtn.getAttribute('data-insight-slide') || 0);
        renderActiveInsight();
      });
    }

    if (panel) {
      panel.addEventListener('click', function (event) {
        var funnelBtn = event.target.closest('[data-funnel-idx]');
        if (funnelBtn) {
          updateFunnelTooltipFromBtn(funnelBtn);
          return;
        }

        var barBtn = event.target.closest('[data-daily-bar-detail]');
        if (barBtn) {
          var detailEl = document.getElementById('analytics-daily-detail');
          if (detailEl) detailEl.textContent = barBtn.getAttribute('data-daily-bar-detail') || '';
          return;
        }

        var widgetBtn = event.target.closest('[data-archive-widget]');
        if (widgetBtn) {
          var widgetId = widgetBtn.getAttribute('data-archive-widget');
          if (!widgetId) return;
          var card = panel.querySelector('[data-analytics-card="' + CSS.escape(widgetId) + '"]');
          var cardLabel = (card && card.getAttribute('data-analytics-card-label')) || widgetId;
          var arch = loadAnalyticsArchive();
          arch.widgets[widgetId] = cardLabel;
          saveAnalyticsArchive(arch);
          applyAnalyticsVisibility();
          showToast('Archived "' + cardLabel + '" from view.', 'info');
          return;
        }

        var itemBtn = event.target.closest('[data-archive-item]');
        if (itemBtn) {
          var itemKey = itemBtn.getAttribute('data-archive-item');
          var itemLabel = itemBtn.getAttribute('data-archive-label') || itemKey;
          if (!itemKey) return;
          var arch2 = loadAnalyticsArchive();
          arch2.items[itemKey] = itemLabel;
          saveAnalyticsArchive(arch2);
          if (lastAnalyticsSnapshot) {
            renderAnalytics(lastAnalyticsSnapshot);
          } else {
            applyAnalyticsVisibility();
          }
          showToast('Archived from view. Restore anytime via Archived.', 'info');
        }
      });

      panel.addEventListener('mouseover', function (event) {
        var funnelBtn = event.target.closest('[data-funnel-idx]');
        if (funnelBtn) {
          updateFunnelTooltipFromBtn(funnelBtn);
          return;
        }
        var barBtn = event.target.closest('[data-daily-bar-detail]');
        if (!barBtn) return;
        var detailEl = document.getElementById('analytics-daily-detail');
        if (detailEl) detailEl.textContent = barBtn.getAttribute('data-daily-bar-detail') || '';
      });

      panel.addEventListener('focusin', function (event) {
        var funnelBtn = event.target.closest('[data-funnel-idx]');
        if (funnelBtn) updateFunnelTooltipFromBtn(funnelBtn);
      });
    }

    if (archivedBtn && archivedModal) {
      archivedBtn.addEventListener('click', function () {
        renderArchivedModalList();
        archivedModal.showModal();
      });
    }

    if (archivedCloseBtn && archivedModal) {
      archivedCloseBtn.addEventListener('click', function () {
        archivedModal.close();
      });
    }

    if (archivedListEl) {
      archivedListEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-restore-kind]');
        if (!btn) return;
        var kind = btn.getAttribute('data-restore-kind');
        var key = btn.getAttribute('data-restore-key');
        if (!kind || !key) return;
        var arch = loadAnalyticsArchive();
        if (kind === 'widget') delete arch.widgets[key];
        else delete arch.items[key];
        saveAnalyticsArchive(arch);
        renderArchivedModalList();
        if (lastAnalyticsSnapshot) renderAnalytics(lastAnalyticsSnapshot);
        else applyAnalyticsVisibility();
        showToast('Restored to dashboard view.', 'success');
      });
    }

    if (restoreAllBtn) {
      restoreAllBtn.addEventListener('click', function () {
        saveAnalyticsArchive({ widgets: {}, items: {} });
        renderArchivedModalList();
        if (lastAnalyticsSnapshot) renderAnalytics(lastAnalyticsSnapshot);
        else applyAnalyticsVisibility();
        showToast('All archived items and cards restored.', 'success');
      });
    }

    applyAnalyticsVisibility();

    if (daysSelect) {
      daysSelect.addEventListener('change', function () {
        loadAnalytics().catch(function (err) {
          showToast(err.message || 'Unable to load analytics.', 'error');
        });
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        refreshBtn.disabled = true;
        loadAnalytics()
          .then(function () { showToast('Analytics updated.', 'success'); })
          .catch(function (err) { showToast(err.message || 'Unable to refresh analytics.', 'error'); })
          .finally(function () {
            refreshBtn.disabled = false;
          });
      });
    }

    if (trackingForm) {
      trackingForm.addEventListener('submit', function (event) {
        event.preventDefault();
        setTrackingStatus('', false);

        var umamiIdInput = document.getElementById('umami-id-input');
        var umamiUrlInput = document.getElementById('umami-url-input');
        var ga4IdInput = document.getElementById('ga4-id-input');

        var payload = {
          umamiWebsiteId: umamiIdInput ? umamiIdInput.value.trim() : '',
          umamiScriptUrl: umamiUrlInput ? umamiUrlInput.value.trim() : '',
          ga4MeasurementId: ga4IdInput ? ga4IdInput.value.trim() : ''
        };

        var origLabel = saveTrackingBtn ? saveTrackingBtn.textContent : 'Save Tracking Settings';
        if (saveTrackingBtn) {
          saveTrackingBtn.disabled = true;
          saveTrackingBtn.textContent = 'Saving…';
          saveTrackingBtn.setAttribute('aria-busy', 'true');
        }

        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (res) {
            if (res && res.settings) populateTrackingForm(res.settings);
            setTrackingStatus('', false);
            showToast('Tracking settings saved. Public pages updated.', 'success');
          })
          .catch(function (err) {
            var msg = err.message || 'Could not save tracking settings.';
            setTrackingStatus(msg, true);
            showToast(msg, 'error');
          })
          .finally(function () {
            if (saveTrackingBtn) {
              saveTrackingBtn.disabled = false;
              saveTrackingBtn.textContent = origLabel;
              saveTrackingBtn.removeAttribute('aria-busy');
            }
          });
      });
    }
  }

  // =========================================================================
  // 2. SITE COPY & MEDIA CONTROLLER (#admin-tab-content)
  // =========================================================================

  function setSectionsSnapshot(sectionsArr) {
    state.cmsSectionsByKey.clear();
    if (!Array.isArray(sectionsArr)) return;
    sectionsArr.forEach(function (s) {
      if (s && s.sectionKey) state.cmsSectionsByKey.set(s.sectionKey, s);
    });
  }

  function isPreviewableImageUrl(val) {
    return (
      val.indexOf('/images/') === 0 ||
      val.indexOf('https://') === 0 ||
      val.indexOf('http://') === 0
    );
  }

  function collectSectionPayload(sectionEl) {
    var en = {};
    var ar = {};
    var fields = sectionEl.querySelectorAll('[data-cms-field]');
    fields.forEach(function (el) {
      var key = el.getAttribute('data-cms-field');
      var loc = el.getAttribute('data-cms-locale');
      if (!key) return;
      var val = String(el.value || '').trim();
      if (loc === 'ar') ar[key] = val;
      else en[key] = val;
    });
    return { en: en, ar: ar };
  }

  function isSectionDirty(sectionEl) {
    var key = sectionEl.getAttribute('data-cms-section');
    if (!key) return false;
    var snap = state.cmsSectionsByKey.get(key);
    if (!snap) return true;
    var current = collectSectionPayload(sectionEl);
    var keys = Object.keys(current.en);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var baseEnVal = typeof snap.en[k] === 'string' ? snap.en[k].trim() : '';
      var baseArVal = typeof snap.ar[k] === 'string' ? snap.ar[k].trim() : '';
      if ((current.en[k] || '') !== baseEnVal || (current.ar[k] || '') !== baseArVal) {
        return true;
      }
    }
    return false;
  }

  function applySectionDtoToDom(sectionDto) {
    if (!sectionDto || !sectionDto.sectionKey) return;
    state.cmsSectionsByKey.set(sectionDto.sectionKey, sectionDto);
    var sectionEl = document.querySelector('[data-cms-section="' + CSS.escape(sectionDto.sectionKey) + '"]');
    if (!sectionEl) return;

    var badge = sectionEl.querySelector('[data-cms-status-badge]');
    if (badge) {
      var customized = Boolean(sectionDto.hasOverrideEn || sectionDto.hasOverrideAr);
      badge.textContent = customized ? 'Customized' : 'Default';
      badge.className = customized
        ? 'badge badge-sm bg-[#95eb4b] text-[#0b120e] border-0 font-bold'
        : 'badge badge-ghost badge-sm';
    }

    var fields = sectionEl.querySelectorAll('[data-cms-field]');
    fields.forEach(function (el) {
      var key = el.getAttribute('data-cms-field');
      var loc = el.getAttribute('data-cms-locale');
      var source = loc === 'ar' ? sectionDto.ar : sectionDto.en;
      if (source && typeof source[key] === 'string') {
        el.value = source[key];
        var preview = sectionEl.querySelector('[data-cms-preview="' + sectionDto.sectionKey + ':' + key + ':' + loc + '"]');
        if (preview && source[key]) {
          preview.src = source[key];
        }
      }
    });
  }

  async function saveSingleCmsSection(sectionKey) {
    var sectionEl = document.querySelector('[data-cms-section="' + CSS.escape(sectionKey) + '"]');
    if (!sectionEl) return null;
    var payload = collectSectionPayload(sectionEl);
    var res = await apiFetch('/api/admin/content/' + encodeURIComponent(sectionKey), {
      method: 'PUT',
      body: payload
    });
    if (res && res.section) {
      applySectionDtoToDom(res.section);
    }
    return res;
  }

  function initContentAndMedia() {
    var tabRoot = document.getElementById('admin-tab-content');
    if (!tabRoot) return;

    var saveAllBtn = document.getElementById('admin-save-content-btn');
    var filterInput = document.getElementById('cms-section-filter');
    var expandAllBtn = document.getElementById('cms-expand-all-btn');
    var collapseAllBtn = document.getElementById('cms-collapse-all-btn');

    if (filterInput) {
      filterInput.addEventListener('input', function () {
        var q = filterInput.value.trim().toLowerCase();
        var cards = tabRoot.querySelectorAll('[data-cms-section]');
        cards.forEach(function (card) {
          var hay = card.getAttribute('data-cms-search-text') || '';
          card.classList.toggle('hidden', Boolean(q && hay.indexOf(q) === -1));
        });
      });
    }

    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', function () {
        tabRoot.querySelectorAll('.cms-section-toggle').forEach(function (cb) { cb.checked = true; });
      });
    }

    if (collapseAllBtn) {
      collapseAllBtn.addEventListener('click', function () {
        tabRoot.querySelectorAll('.cms-section-toggle').forEach(function (cb) { cb.checked = false; });
      });
    }

    if (saveAllBtn) {
      saveAllBtn.addEventListener('click', function () {
        var allSections = Array.prototype.slice.call(tabRoot.querySelectorAll('[data-cms-section]'));
        var dirty = allSections.filter(isSectionDirty);
        if (dirty.length === 0) {
          var expanded = allSections.find(function (el) {
            var cb = el.querySelector('.cms-section-toggle');
            return cb && cb.checked;
          });
          if (expanded) dirty = [expanded];
        }

        if (dirty.length === 0) {
          showToast('All sections are already up to date.', 'info');
          return;
        }

        var origLabel = saveAllBtn.textContent;
        saveAllBtn.disabled = true;
        saveAllBtn.textContent = 'Saving…';

        Promise.all(dirty.map(function (el) {
          return saveSingleCmsSection(el.getAttribute('data-cms-section'));
        }))
          .then(function () {
            return apiFetch('/api/admin/content');
          })
          .then(function (fresh) {
            if (fresh && Array.isArray(fresh.sections)) {
              fresh.sections.forEach(applySectionDtoToDom);
            }
            showToast('Saved ' + dirty.length + ' section' + (dirty.length === 1 ? '' : 's') + '.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to save changes.', 'error');
          })
          .finally(function () {
            saveAllBtn.disabled = false;
            saveAllBtn.textContent = origLabel;
          });
      });
    }

    tabRoot.addEventListener('input', function (event) {
      var input = event.target;
      if (!input || !input.hasAttribute('data-cms-field')) return;
      var sectionEl = input.closest('[data-cms-section]');
      if (!sectionEl) return;
      var secKey = sectionEl.getAttribute('data-cms-section');
      var fieldKey = input.getAttribute('data-cms-field');
      var loc = input.getAttribute('data-cms-locale');
      var preview = sectionEl.querySelector('[data-cms-preview="' + secKey + ':' + fieldKey + ':' + loc + '"]');
      if (preview) {
        var val = input.value.trim();
        if (isPreviewableImageUrl(val)) {
          preview.src = val;
        }
      }
    });

    tabRoot.addEventListener('click', function (event) {
      var pickBtn = event.target.closest('[data-cms-pick-image]');
      if (pickBtn) {
        var secKey = pickBtn.getAttribute('data-target-section');
        var fKey = pickBtn.getAttribute('data-target-field');
        var loc = pickBtn.getAttribute('data-target-locale');
        var secEl = tabRoot.querySelector('[data-cms-section="' + CSS.escape(secKey) + '"]');
        if (!secEl) return;
        openMediaPicker(function (chosenUrl) {
          var targetInput = secEl.querySelector('[data-cms-field="' + fKey + '"][data-cms-locale="' + loc + '"]');
          var preview = secEl.querySelector('[data-cms-preview="' + secKey + ':' + fKey + ':' + loc + '"]');
          if (targetInput) {
            targetInput.value = chosenUrl;
            targetInput.dispatchEvent(new Event('input', { bubbles: true }));
          }
          if (preview) preview.src = chosenUrl;
        });
        return;
      }

      var syncBtn = event.target.closest('[data-cms-sync-image]');
      if (syncBtn) {
        var sKey = syncBtn.getAttribute('data-cms-sync-image');
        var fieldK = syncBtn.getAttribute('data-field-key');
        var sEl = tabRoot.querySelector('[data-cms-section="' + CSS.escape(sKey) + '"]');
        if (!sEl) return;
        var enInp = sEl.querySelector('[data-cms-field="' + fieldK + '"][data-cms-locale="en"]');
        var arInp = sEl.querySelector('[data-cms-field="' + fieldK + '"][data-cms-locale="ar"]');
        var arPrev = sEl.querySelector('[data-cms-preview="' + sKey + ':' + fieldK + ':ar"]');
        if (enInp && arInp) {
          arInp.value = enInp.value;
          if (arPrev && enInp.value) arPrev.src = enInp.value;
          showToast('Copied English image path to Arabic.', 'info');
        }
        return;
      }

      var saveSecBtn = event.target.closest('[data-cms-save-section]');
      if (saveSecBtn) {
        var keyToSave = saveSecBtn.getAttribute('data-cms-save-section');
        if (!keyToSave) return;
        var orig = saveSecBtn.textContent;
        saveSecBtn.disabled = true;
        saveSecBtn.textContent = 'Saving…';
        saveSingleCmsSection(keyToSave)
          .then(function () {
            showToast('Section saved.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Could not save section.', 'error');
          })
          .finally(function () {
            saveSecBtn.disabled = false;
            saveSecBtn.textContent = orig;
          });
        return;
      }

      var resetSecBtn = event.target.closest('[data-cms-reset-section]');
      if (resetSecBtn) {
        var keyToReset = resetSecBtn.getAttribute('data-cms-reset-section');
        var label = resetSecBtn.getAttribute('data-section-label') || keyToReset;
        if (!keyToReset) return;
        openConfirmModal({
          title: 'Reset ' + label,
          message: 'Restore default English and Arabic copy for "' + label + '"?',
          confirmLabel: 'Reset to Default',
          onConfirm: function () {
            apiFetch('/api/admin/content/' + encodeURIComponent(keyToReset), { method: 'DELETE' })
              .then(function (res) {
                if (res && res.section) applySectionDtoToDom(res.section);
                showToast(label + ' restored to defaults.', 'success');
              })
              .catch(function (err) {
                showToast(err.message || 'Could not reset section.', 'error');
              });
          }
        });
      }
    });
  }

  // =========================================================================
  // 3. BILINGUAL BLOG MANAGER CONTROLLER (#admin-tab-blog)
  // =========================================================================

  function toSlug(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function syncPostsState(postsArr) {
    state.posts = Array.isArray(postsArr) ? postsArr : [];
    state.postsById.clear();
    state.posts.forEach(function (p) {
      if (p && p.id) state.postsById.set(p.id, p);
    });
    var navBadge = document.getElementById('admin-nav-blog-count');
    if (navBadge) navBadge.textContent = String(state.posts.length);
  }

  function renderBlogTable() {
    var tbody = document.getElementById('admin-blog-tbody');
    if (!tbody) return;

    var q = state.blogFilter.q.trim().toLowerCase();
    var statusFilter = state.blogFilter.status;

    var filtered = state.posts.filter(function (p) {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      var hay = [p.titleEn, p.titleAr, p.slug, p.categoryEn, p.categoryAr].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    tbody.textContent = '';
    if (filtered.length === 0) {
      var trEmpty = document.createElement('tr');
      var tdEmpty = document.createElement('td');
      tdEmpty.colSpan = 5;
      tdEmpty.className = 'text-center py-8 text-sm text-base-content/65';
      tdEmpty.textContent = 'No blog posts match the current filter.';
      trEmpty.appendChild(tdEmpty);
      tbody.appendChild(trEmpty);
      return;
    }

    filtered.forEach(function (post) {
      var tr = document.createElement('tr');
      tr.setAttribute('data-post-id', post.id);
      tr.setAttribute('data-post-status', post.status);

      var tdTitle = document.createElement('td');
      tdTitle.className = 'min-w-[220px]';
      var divEn = document.createElement('div');
      divEn.className = 'font-bold text-sm text-base-content';
      divEn.textContent = post.titleEn;
      var divAr = document.createElement('div');
      divAr.dir = 'rtl';
      divAr.className = 'text-xs text-base-content/75 mt-0.5';
      divAr.textContent = post.titleAr;
      var divSlug = document.createElement('div');
      divSlug.className = 'font-mono text-[11px] text-base-content/55 mt-0.5';
      divSlug.textContent = '/blog/' + post.slug;
      tdTitle.appendChild(divEn);
      tdTitle.appendChild(divAr);
      tdTitle.appendChild(divSlug);

      var tdCat = document.createElement('td');
      tdCat.className = 'min-w-[140px]';
      var catEn = document.createElement('div');
      catEn.className = 'text-xs font-semibold';
      catEn.textContent = post.categoryEn;
      var catAr = document.createElement('div');
      catAr.dir = 'rtl';
      catAr.className = 'text-xs text-base-content/70';
      catAr.textContent = post.categoryAr;
      tdCat.appendChild(catEn);
      tdCat.appendChild(catAr);

      var tdStatus = document.createElement('td');
      var badge = document.createElement('span');
      badge.setAttribute('data-post-status-badge', '');
      if (post.status === 'published') {
        badge.className = 'badge badge-sm bg-[#95eb4b] text-[#0b120e] border-0 font-bold';
        badge.textContent = 'Published';
      } else {
        badge.className = 'badge badge-warning badge-sm font-semibold';
        badge.textContent = 'Draft';
      }
      tdStatus.appendChild(badge);

      var tdDate = document.createElement('td');
      tdDate.className = 'whitespace-nowrap text-xs text-base-content/75 tabular-nums';
      var dateLine = document.createElement('div');
      dateLine.textContent = formatDate(post.updatedAt || post.publishedAt || post.createdAt, false);
      var readLine = document.createElement('div');
      readLine.className = 'text-[11px] text-base-content/55';
      readLine.textContent = String(post.readingTimeMin || 4) + ' min read';
      tdDate.appendChild(dateLine);
      tdDate.appendChild(readLine);

      var tdActions = document.createElement('td');
      tdActions.className = 'text-end whitespace-nowrap';
      var actWrap = document.createElement('div');
      actWrap.className = 'inline-flex flex-nowrap items-center justify-end gap-1';

      if (post.status === 'published') {
        var viewLink = document.createElement('a');
        viewLink.href = '/blog/' + encodeURIComponent(post.slug);
        viewLink.target = '_blank';
        viewLink.rel = 'noopener noreferrer';
        viewLink.className = 'btn btn-ghost btn-xs rounded-full';
        viewLink.textContent = 'Open ↗';
        actWrap.appendChild(viewLink);
      }

      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-ghost btn-xs rounded-full font-medium';
      editBtn.setAttribute('data-post-edit', post.id);
      editBtn.textContent = 'Edit';

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-xs rounded-full border-base-content/15';
      toggleBtn.setAttribute('data-post-toggle', post.id);
      toggleBtn.textContent = post.status === 'published' ? 'Unpublish' : 'Publish';

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-xs rounded-full text-error hover:bg-error/10';
      delBtn.setAttribute('data-post-delete', post.id);
      delBtn.textContent = 'Delete';

      actWrap.appendChild(editBtn);
      actWrap.appendChild(toggleBtn);
      actWrap.appendChild(delBtn);
      tdActions.appendChild(actWrap);

      tr.appendChild(tdTitle);
      tr.appendChild(tdCat);
      tr.appendChild(tdStatus);
      tr.appendChild(tdDate);
      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    });
  }

  function applyMarkdownAction(textarea, action) {
    if (!textarea) return;
    var start = textarea.selectionStart || 0;
    var end = textarea.selectionEnd || 0;
    var val = textarea.value || '';
    var selected = val.slice(start, end);
    var isRtl = textarea.dir === 'rtl';
    var replacement = '';

    if (action === 'bold') {
      var boldDefault = isRtl ? 'نص عريض' : 'bold text';
      replacement = '**' + (selected || boldDefault) + '**';
    } else if (action === 'heading') {
      var headDefault = isRtl ? 'عنوان القسم' : 'Section Heading';
      var prefix = (start > 0 && val[start - 1] !== '\n') ? '\n## ' : '## ';
      replacement = prefix + (selected || headDefault);
    } else if (action === 'quote') {
      var quoteDefault = isRtl ? 'اقتباس تشغيلي مهم' : 'Key operational takeaway';
      var lines = (selected || quoteDefault).split('\n').map(function (l) { return '> ' + l; }).join('\n');
      replacement = (start > 0 && val[start - 1] !== '\n' ? '\n' : '') + lines;
    } else if (action === 'bullet') {
      var bulletDefault = isRtl ? 'عنصر قائمة' : 'Action item';
      var bLines = (selected || bulletDefault).split('\n').map(function (l) { return '- ' + l; }).join('\n');
      replacement = (start > 0 && val[start - 1] !== '\n' ? '\n' : '') + bLines;
    }

    textarea.value = val.slice(0, start) + replacement + val.slice(end);
    textarea.focus();
    textarea.selectionStart = start;
    textarea.selectionEnd = start + replacement.length;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function initBlogManager() {
    var form = document.getElementById('admin-blog-form');
    var tbody = document.getElementById('admin-blog-tbody');
    var newBtn = document.getElementById('admin-new-post-btn');
    var resetBtn = document.getElementById('blog-form-reset-btn');
    var autoSlugBtn = document.getElementById('blog-auto-slug-btn');
    var searchInput = document.getElementById('blog-search-input');
    var saveBtn = document.getElementById('admin-save-post-btn');
    var headingEl = document.getElementById('blog-editor-heading');
    var featPreview = document.getElementById('blog-featured-preview');
    var featInput = document.getElementById('blog-featured-input');
    var featPickBtn = document.getElementById('blog-featured-pick-btn');
    var wordCountEnEl = document.getElementById('blog-wordcount-en');
    var wordCountArEl = document.getElementById('blog-wordcount-ar');

    if (!form) return;

    function countWords(text) {
      var trimmed = String(text || '').trim();
      return trimmed ? trimmed.split(/\s+/).length : 0;
    }

    function updateWordCounts() {
      if (wordCountEnEl && form.elements.bodyEn) {
        var enWords = countWords(form.elements.bodyEn.value);
        wordCountEnEl.textContent = enWords + (enWords === 1 ? ' word' : ' words');
      }
      if (wordCountArEl && form.elements.bodyAr) {
        var arWords = countWords(form.elements.bodyAr.value);
        wordCountArEl.textContent = arWords + (arWords === 1 ? ' word' : ' words');
      }
    }

    function resetBlogForm() {
      form.reset();
      form.elements.id.value = '';
      form.elements.status.value = 'draft';
      form.elements.authorName.value = 'Insource Editorial';
      form.elements.featuredImage.value = '/images/brand-hero.webp';
      if (featPreview) featPreview.src = '/images/brand-hero.webp';
      if (headingEl) headingEl.textContent = 'Create new article';
      state.slugManuallyEdited = false;
      updateWordCounts();
    }

    function populateBlogForm(post) {
      form.elements.id.value = post.id || '';
      form.elements.status.value = post.status || 'draft';
      form.elements.slug.value = post.slug || '';
      form.elements.authorName.value = post.authorName || 'Insource Editorial';
      form.elements.featuredImage.value = post.featuredImage || '/images/brand-hero.webp';
      form.elements.featuredImageAltEn.value = post.featuredImageAltEn || '';
      form.elements.featuredImageAltAr.value = post.featuredImageAltAr || '';
      form.elements.categoryEn.value = post.categoryEn || '';
      form.elements.categoryAr.value = post.categoryAr || '';
      form.elements.titleEn.value = post.titleEn || '';
      form.elements.titleAr.value = post.titleAr || '';
      form.elements.excerptEn.value = post.excerptEn || '';
      form.elements.excerptAr.value = post.excerptAr || '';
      form.elements.bodyEn.value = post.bodyEn || '';
      form.elements.bodyAr.value = post.bodyAr || '';
      form.elements.seoTitleEn.value = post.seoTitleEn || '';
      form.elements.seoTitleAr.value = post.seoTitleAr || '';
      form.elements.seoDescEn.value = post.seoDescEn || '';
      form.elements.seoDescAr.value = post.seoDescAr || '';
      form.elements.readingTimeMin.value = post.readingTimeMin ? String(post.readingTimeMin) : '';
      if (featPreview) featPreview.src = post.featuredImage || '/images/brand-hero.webp';
      if (headingEl) headingEl.textContent = 'Editing: ' + post.titleEn;
      state.slugManuallyEdited = true;
      updateWordCounts();
    }

    if (form.elements.bodyEn) {
      form.elements.bodyEn.addEventListener('input', updateWordCounts);
    }
    if (form.elements.bodyAr) {
      form.elements.bodyAr.addEventListener('input', updateWordCounts);
    }
    updateWordCounts();

    if (newBtn) {
      newBtn.addEventListener('click', function () {
        resetBlogForm();
        var card = document.getElementById('admin-blog-editor-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (form.elements.titleEn) form.elements.titleEn.focus();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetBlogForm);
    }

    if (form.elements.titleEn) {
      form.elements.titleEn.addEventListener('input', function () {
        if (!form.elements.id.value && !state.slugManuallyEdited) {
          form.elements.slug.value = toSlug(form.elements.titleEn.value);
        }
      });
    }

    if (form.elements.slug) {
      form.elements.slug.addEventListener('input', function () {
        state.slugManuallyEdited = form.elements.slug.value.trim().length > 0;
      });
    }

    if (autoSlugBtn) {
      autoSlugBtn.addEventListener('click', function () {
        state.slugManuallyEdited = false;
        form.elements.slug.value = toSlug(form.elements.titleEn.value);
      });
    }

    if (featInput && featPreview) {
      featInput.addEventListener('input', function () {
        var v = featInput.value.trim();
        if (isPreviewableImageUrl(v)) {
          featPreview.src = v;
        }
      });
    }

    if (featPickBtn) {
      featPickBtn.addEventListener('click', function () {
        openMediaPicker(function (url) {
          if (featInput) featInput.value = url;
          if (featPreview) featPreview.src = url;
        });
      });
    }

    form.addEventListener('click', function (event) {
      var mdBtn = event.target.closest('[data-md-target][data-md-action]');
      if (!mdBtn) return;
      var targetName = mdBtn.getAttribute('data-md-target');
      var action = mdBtn.getAttribute('data-md-action');
      var textarea = form.elements[targetName];
      applyMarkdownAction(textarea, action);
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.blogFilter.q = searchInput.value;
        renderBlogTable();
      });
    }

    var filterBtns = document.querySelectorAll('[data-blog-status-filter]');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.blogFilter.status = btn.getAttribute('data-blog-status-filter') || 'all';
        filterBtns.forEach(function (b) {
          b.classList.toggle('btn-active', b === btn);
        });
        renderBlogTable();
      });
    });

    if (tbody) {
      tbody.addEventListener('click', function (event) {
        var editBtn = event.target.closest('[data-post-edit]');
        if (editBtn) {
          var id = editBtn.getAttribute('data-post-edit');
          var post = state.postsById.get(id);
          if (post) {
            populateBlogForm(post);
            var card = document.getElementById('admin-blog-editor-card');
            if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        var toggleBtn = event.target.closest('[data-post-toggle]');
        if (toggleBtn) {
          var tId = toggleBtn.getAttribute('data-post-toggle');
          var targetPost = state.postsById.get(tId);
          if (!targetPost) return;
          var nextStatus = targetPost.status === 'published' ? 'draft' : 'published';
          toggleBtn.disabled = true;
          apiFetch('/api/admin/posts/' + encodeURIComponent(tId), {
            method: 'PUT',
            body: {
              slug: targetPost.slug,
              status: nextStatus,
              categoryEn: targetPost.categoryEn,
              categoryAr: targetPost.categoryAr,
              titleEn: targetPost.titleEn,
              titleAr: targetPost.titleAr,
              excerptEn: targetPost.excerptEn,
              excerptAr: targetPost.excerptAr,
              bodyEn: targetPost.bodyEn,
              bodyAr: targetPost.bodyAr,
              featuredImage: targetPost.featuredImage,
              featuredImageAltEn: targetPost.featuredImageAltEn,
              featuredImageAltAr: targetPost.featuredImageAltAr,
              authorName: targetPost.authorName,
              readingTimeMin: targetPost.readingTimeMin,
              seoTitleEn: targetPost.seoTitleEn,
              seoTitleAr: targetPost.seoTitleAr,
              seoDescEn: targetPost.seoDescEn,
              seoDescAr: targetPost.seoDescAr
            }
          })
            .then(function (res) {
              if (res && res.post) {
                var idx = state.posts.findIndex(function (p) { return p.id === res.post.id; });
                if (idx !== -1) state.posts[idx] = res.post;
                syncPostsState(state.posts);
                renderBlogTable();
                if (form.elements.id.value === res.post.id) populateBlogForm(res.post);
                showToast(
                  res.post.status === 'published' ? 'Post published.' : 'Post moved to drafts.',
                  'success'
                );
              }
            })
            .catch(function (err) {
              toggleBtn.disabled = false;
              showToast(err.message || 'Status update failed.', 'error');
            });
          return;
        }

        var delBtn = event.target.closest('[data-post-delete]');
        if (delBtn) {
          var dId = delBtn.getAttribute('data-post-delete');
          var pDel = state.postsById.get(dId);
          if (!pDel) return;
          openConfirmModal({
            title: 'Delete Blog Post',
            message: 'Permanently delete "' + pDel.titleEn + '"?',
            confirmLabel: 'Delete Post',
            onConfirm: function () {
              apiFetch('/api/admin/posts/' + encodeURIComponent(dId), { method: 'DELETE' })
                .then(function () {
                  syncPostsState(state.posts.filter(function (p) { return p.id !== dId; }));
                  renderBlogTable();
                  if (form.elements.id.value === dId) resetBlogForm();
                  showToast('Blog post deleted.', 'success');
                })
                .catch(function (err) {
                  showToast(err.message || 'Could not delete post.', 'error');
                });
            }
          });
        }
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var editingId = form.elements.id.value.trim();
      var rawRead = form.elements.readingTimeMin.value.trim();
      var payload = {
        slug: form.elements.slug.value.trim() || toSlug(form.elements.titleEn.value),
        status: form.elements.status.value === 'published' ? 'published' : 'draft',
        categoryEn: form.elements.categoryEn.value.trim(),
        categoryAr: form.elements.categoryAr.value.trim(),
        titleEn: form.elements.titleEn.value.trim(),
        titleAr: form.elements.titleAr.value.trim(),
        excerptEn: form.elements.excerptEn.value.trim(),
        excerptAr: form.elements.excerptAr.value.trim(),
        bodyEn: form.elements.bodyEn.value.trim(),
        bodyAr: form.elements.bodyAr.value.trim(),
        featuredImage: form.elements.featuredImage.value.trim() || '/images/brand-hero.webp',
        featuredImageAltEn: form.elements.featuredImageAltEn.value.trim(),
        featuredImageAltAr: form.elements.featuredImageAltAr.value.trim(),
        authorName: form.elements.authorName.value.trim() || 'Insource Editorial',
        readingTimeMin: rawRead ? Number(rawRead) : undefined,
        seoTitleEn: form.elements.seoTitleEn.value.trim(),
        seoTitleAr: form.elements.seoTitleAr.value.trim(),
        seoDescEn: form.elements.seoDescEn.value.trim(),
        seoDescAr: form.elements.seoDescAr.value.trim()
      };

      var origLabel = saveBtn ? saveBtn.textContent : 'Save Post';
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving…';
      }

      var url = editingId ? ('/api/admin/posts/' + encodeURIComponent(editingId)) : '/api/admin/posts';
      var method = editingId ? 'PUT' : 'POST';

      apiFetch(url, { method: method, body: payload })
        .then(function (res) {
          if (res && res.post) {
            if (editingId) {
              var idx = state.posts.findIndex(function (p) { return p.id === res.post.id; });
              if (idx !== -1) state.posts[idx] = res.post;
              else state.posts.unshift(res.post);
            } else {
              state.posts.unshift(res.post);
            }
            syncPostsState(state.posts);
            renderBlogTable();
            populateBlogForm(res.post);
            showToast(editingId ? 'Blog post updated.' : 'Blog post created.', 'success');
          }
        })
        .catch(function (err) {
          showToast(err.message || 'Could not save blog post.', 'error');
        })
        .finally(function () {
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = origLabel;
          }
        });
    });
  }

  // =========================================================================
  // 4. CONTACT INBOX & SPAM QUARANTINE (#admin-tab-inbox)
  // =========================================================================

  var SAMPLE_SEO_SPAM_MESSAGE =
    'Hi insource-eg.com ,\n\n' +
    'I recently came across your website and wanted to ask if you\'re looking to improve your online visibility.\n\n' +
    'We can help with SEO, Local SEO, Google Ads, Social Media Ads, and AI Search Optimization.\n\n' +
    'If interested, May I send you a quote & price list?\n\n' +
    'Regards\n' +
    'Rosabel Edney | Online Marketing Manager\n\n' +
    'You asked for help with: SEO, Google Ads, Meta / social ads, New website, Local SEO & Maps, AI search (GEO), Not sure yet';

  function syncBadgeSpec(status) {
    if (status === 'synced') {
      return { label: 'Synced', cls: 'bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]' };
    }
    if (status === 'failed') {
      return { label: 'Failed', cls: 'badge-error' };
    }
    if (status === 'pending') {
      return { label: 'Pending', cls: 'badge-warning' };
    }
    if (status === 'skipped_spam') {
      return { label: 'Blocked (Spam)', cls: 'badge-error badge-soft' };
    }
    return { label: 'Not Configured', cls: 'badge-ghost border border-base-content/15 text-base-content/75' };
  }

  function updateNavNewLeadsBadge(leadsArr) {
    if (!Array.isArray(leadsArr)) return;
    var navNew = document.getElementById('admin-nav-new-leads-count');
    var mobileNavNew = document.getElementById('admin-mobile-new-leads-count');
    var qualified = leadsArr.filter(function (l) { return l && l.status !== 'Spam' && !l.isSpam; });
    var spamList = leadsArr.filter(function (l) { return l && (l.status === 'Spam' || l.isSpam); });
    var newCount = qualified.filter(function (l) { return l.status === 'New'; }).length;
    var repliedCount = qualified.filter(function (l) { return l.status === 'Replied'; }).length;
    var spamCount = spamList.length;

    if (navNew) navNew.textContent = String(newCount);
    if (mobileNavNew) {
      mobileNavNew.textContent = String(newCount);
      mobileNavNew.classList.toggle('hidden', newCount <= 0);
    }

    var totalEl = document.getElementById('inbox-stat-total');
    var newEl = document.getElementById('inbox-stat-new');
    var repliedEl = document.getElementById('inbox-stat-replied');
    var spamEl = document.getElementById('inbox-stat-spam');
    var spamPillBadge = document.getElementById('inbox-pill-spam-count');

    if (totalEl) totalEl.textContent = String(qualified.length);
    if (newEl) newEl.textContent = String(newCount);
    if (repliedEl) repliedEl.textContent = String(repliedCount);
    if (spamEl) {
      spamEl.textContent = String(spamCount);
      spamEl.className = 'mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ' + (spamCount > 0 ? 'text-error' : 'text-base-content');
    }
    if (spamPillBadge) {
      spamPillBadge.textContent = String(spamCount);
      spamPillBadge.className = 'badge badge-xs border-0 tabular-nums font-bold ' + (spamCount > 0 ? 'bg-error/15 text-error' : 'bg-base-300 text-base-content/65');
    }
  }

  function renderLeadRowHtml(lead) {
    var sync = syncBadgeSpec(lead.webhookStatus);
    var localeLabel = String(lead.locale || 'en').toUpperCase();
    var isArchived = lead.status === 'Archived';
    var isSpam = lead.status === 'Spam' || Boolean(lead.isSpam);
    var spamScore = Number(lead.spamScore || 0);
    var topReason = Array.isArray(lead.spamReasons) && lead.spamReasons.length > 0 ? lead.spamReasons[0] : '';

    var attemptsLine = lead.webhookAttempts > 0
      ? '<div class="text-[11px] font-mono text-base-content/55 tabular-nums mt-1">Attempts: ' +
        escapeHtml(lead.webhookAttempts) +
        (lead.webhookLastStatusCode !== null ? ' · HTTP ' + escapeHtml(lead.webhookLastStatusCode) : '') +
        '</div>'
      : '';
    var errLine = lead.webhookStatus === 'failed' && lead.webhookLastError
      ? '<p data-lead-sync-error class="text-xs text-error mt-1 max-w-[230px] break-words leading-snug">' +
        escapeHtml(lead.webhookLastError) +
        '</p>'
      : '';
    var volumeLine = lead.monthlyVolume
      ? '<div class="text-xs text-base-content/60 mt-0.5">' + escapeHtml(lead.monthlyVolume) + '</div>'
      : '';
    var spamSignalLine = (isSpam || spamScore > 0)
      ? '<div class="mt-1.5 space-y-1">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            (isSpam ? '<span class="badge badge-xs badge-error badge-soft font-semibold">Spam</span>' : '') +
            riskMeterHtml(spamScore) +
          '</div>' +
          (topReason ? '<p class="text-[11px] text-base-content/60 truncate max-w-[210px]" title="' + escapeHtml((lead.spamReasons || []).join(' • ')) + '">' + escapeHtml(topReason) + '</p>' : '') +
        '</div>'
      : '';

    var archiveBtnCls = isArchived
      ? 'btn-ghost border border-[#95eb4b]/40 text-[#233927] dark:text-[#95eb4b]'
      : 'btn-ghost border border-base-content/12 text-base-content/70 hover:text-error';

    var actionsHtml = isSpam
      ? '<button type="button" data-lead-brief-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-ghost rounded-full border border-base-content/12 flex-1 md:flex-none">Brief</button>' +
        '<button type="button" data-lead-not-spam-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 rounded-full bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b] font-semibold flex-1 md:flex-none">Not spam</button>' +
        '<button type="button" data-lead-delete-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-ghost rounded-full border border-error/25 text-error flex-1 md:flex-none">Delete</button>'
      : '<button type="button" data-lead-brief-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-ghost rounded-full border border-base-content/12 flex-1 md:flex-none">Brief</button>' +
        '<button type="button" data-lead-retry-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-outline rounded-full border-base-content/15 flex-1 md:flex-none">Retry sync</button>' +
        '<button type="button" data-lead-spam-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-ghost rounded-full border border-error/25 text-error/85 hover:bg-error/10 flex-1 md:flex-none">Spam</button>' +
        '<button type="button" data-lead-archive-btn="' + escapeHtml(lead.id) + '" data-lead-archive-target="' + (isArchived ? 'New' : 'Archived') + '" class="btn btn-xs h-8 md:h-6 rounded-full ' + archiveBtnCls + ' flex-1 md:flex-none">' + (isArchived ? 'Restore' : 'Archive') + '</button>';

    return (
      '<tr data-lead-id="' + escapeHtml(lead.id) + '" class="block md:table-row rounded-2xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/8 bg-base-100 p-4 md:p-0 hover:bg-base-200/35 align-top">' +
        '<td class="block md:table-cell p-0 md:py-3 md:px-3 md:whitespace-nowrap">' +
          '<div class="flex items-center justify-between gap-2 md:block">' +
            '<div>' +
              '<div class="font-mono text-xs font-semibold tabular-nums text-base-content">' + escapeHtml(lead.referenceId) + '</div>' +
              '<time datetime="' + escapeHtml(lead.createdAt) + '" class="block text-[11px] sm:text-xs text-base-content/55 tabular-nums mt-0.5">' + escapeHtml(formatDate(lead.createdAt, true)) + '</time>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 md:hidden">' +
              '<span class="badge badge-xs badge-ghost font-mono uppercase">' + escapeHtml(localeLabel) + '</span>' +
              '<span data-lead-sync-badge class="badge badge-xs font-medium ' + sync.cls + '">' + escapeHtml(sync.label) + '</span>' +
            '</div>' +
          '</div>' +
        '</td>' +
        '<td class="block md:table-cell p-0 pt-2.5 mt-2.5 border-t border-base-content/8 md:border-0 md:mt-0 md:py-3 md:px-3 md:min-w-[200px]">' +
          '<div class="font-medium text-sm text-base-content">' + escapeHtml(lead.fullName) + '</div>' +
          '<div class="text-xs text-base-content/70">' + escapeHtml(lead.company) + '</div>' +
          '<div class="text-xs text-base-content/65 break-all mt-0.5"><a href="mailto:' + escapeHtml(lead.email) + '" class="link link-hover">' + escapeHtml(lead.email) + '</a></div>' +
          '<div class="font-mono text-xs text-base-content/55 tabular-nums">' + escapeHtml(lead.phone) + '</div>' +
        '</td>' +
        '<td class="hidden md:table-cell"><span class="badge badge-sm badge-ghost font-mono text-[11px] uppercase">' + escapeHtml(localeLabel) + '</span></td>' +
        '<td class="block md:table-cell p-0 pt-2 md:py-3 md:px-3 md:min-w-[160px]">' +
          '<div class="text-xs sm:text-sm font-medium text-base-content">' + escapeHtml(lead.focusArea) + '</div>' +
          volumeLine +
          spamSignalLine +
        '</td>' +
        '<td class="block md:table-cell p-0 pt-3 md:py-3 md:px-3">' +
          '<select data-lead-status-select="' + escapeHtml(lead.id) + '" aria-label="Workflow status for ' + escapeHtml(lead.referenceId) + '" class="select select-xs sm:select-sm w-full md:w-28 rounded-lg bg-base-200/50 border-base-content/15">' +
            '<option value="New"' + (lead.status === 'New' ? ' selected' : '') + '>New</option>' +
            '<option value="Replied"' + (lead.status === 'Replied' ? ' selected' : '') + '>Replied</option>' +
            '<option value="Archived"' + (lead.status === 'Archived' ? ' selected' : '') + '>Archived</option>' +
            '<option value="Spam"' + (lead.status === 'Spam' ? ' selected' : '') + '>Spam</option>' +
          '</select>' +
        '</td>' +
        '<td class="hidden md:table-cell md:min-w-[165px]">' +
          '<span data-lead-sync-badge class="badge badge-sm font-medium ' + sync.cls + '">' + escapeHtml(sync.label) + '</span>' +
          attemptsLine +
          errLine +
        '</td>' +
        '<td class="block md:table-cell p-0 pt-3 mt-3 border-t border-base-content/8 md:border-0 md:mt-0 md:py-3 md:px-3 md:text-end md:whitespace-nowrap">' +
          '<div class="flex flex-wrap md:flex-nowrap md:inline-flex md:justify-end gap-1.5">' + actionsHtml + '</div>' +
        '</td>' +
      '</tr>'
    );
  }

  var refreshInboxLeadsFn = null;
  var applySettingsToIntegrationsUiFn = null;

  function initInboxController() {
    var root = document.getElementById('admin-tab-inbox');
    if (!root) return;

    var searchInput = document.getElementById('inbox-search-input');
    var statusFilter = document.getElementById('inbox-status-filter');
    var localeFilter = document.getElementById('inbox-locale-filter');
    var exportCsvBtn = document.getElementById('export-csv-btn');
    var countBadge = document.getElementById('inbox-count-badge');
    var tbody = document.getElementById('inbox-leads-tbody');
    var quickPillsEl = document.getElementById('inbox-quick-pills');
    var openIntegrationsBtn = document.getElementById('inbox-open-integrations-btn');
    var scanSpamBtn = document.getElementById('inbox-scan-spam-btn');

    var briefModal = document.getElementById('lead-brief-modal');
    var briefForm = document.getElementById('lead-brief-form');
    var briefStatusSelect = document.getElementById('lead-brief-status');
    var briefNotesInput = document.getElementById('lead-brief-notes');
    var briefSaveBtn = document.getElementById('lead-brief-save-btn');
    var briefCloseBtn = document.getElementById('lead-brief-close-btn');
    var briefNotSpamBtn = document.getElementById('lead-brief-not-spam-btn');
    var briefBlockDomainBtn = document.getElementById('lead-brief-block-domain-btn');

    var inboxHideArchivedAndSpam = true;

    function buildFilterQuery() {
      var params = new URLSearchParams();
      var q = searchInput ? searchInput.value.trim() : '';
      var st = statusFilter ? statusFilter.value.trim() : '';
      var loc = localeFilter ? localeFilter.value.trim() : '';
      if (st) params.set('status', st);
      if (loc) params.set('locale', loc);
      if (q) params.set('q', q);
      return params.toString();
    }

    function syncExportHref() {
      if (!exportCsvBtn) return;
      var qs = buildFilterQuery();
      exportCsvBtn.setAttribute('href', qs ? ('/api/admin/leads/export.csv?' + qs) : '/api/admin/leads/export.csv');
    }

    function syncQuickPillsUi(activeValue) {
      if (!quickPillsEl) return;
      quickPillsEl.querySelectorAll('[data-inbox-pill]').forEach(function (btn) {
        var val = btn.getAttribute('data-inbox-pill');
        var isActive = val === activeValue;
        btn.className = 'btn btn-xs sm:btn-sm h-8 rounded-full border-0 px-3.5 font-medium ' +
          (val === 'Spam' ? 'gap-1.5 ' : '') +
          (isActive ? 'bg-[#95eb4b] text-[#0b120e]' : 'btn-ghost text-base-content/70');
      });
    }

    function renderLeadsTable(leads) {
      state.leads = Array.isArray(leads) ? leads : [];
      state.leadsById.clear();
      state.leads.forEach(function (l) { state.leadsById.set(l.id, l); });

      if (!buildFilterQuery()) {
        updateNavNewLeadsBadge(state.leads);
      }

      var statusVal = statusFilter ? statusFilter.value.trim() : '';
      var visibleLeads = (!statusVal && inboxHideArchivedAndSpam)
        ? state.leads.filter(function (l) { return l && l.status !== 'Archived' && l.status !== 'Spam' && !l.isSpam; })
        : state.leads;

      if (countBadge) {
        countBadge.textContent = visibleLeads.length + ' ' + (visibleLeads.length === 1 ? 'lead' : 'leads');
      }
      if (!tbody) return;

      if (visibleLeads.length === 0) {
        var emptyHint = statusVal === 'Spam'
          ? 'No quarantined spam messages. Your inbox is clean!'
          : 'No contact leads match the current filters.';
        tbody.innerHTML =
          '<tr id="inbox-empty-row" class="block md:table-row"><td colspan="7" class="block md:table-cell text-center py-10 text-sm text-base-content/60">' + escapeHtml(emptyHint) + '</td></tr>';
        return;
      }

      tbody.innerHTML = visibleLeads.map(renderLeadRowHtml).join('');
    }

    function refreshInboxCounts() {
      apiFetch('/api/admin/leads')
        .then(function (allData) {
          if (allData && Array.isArray(allData.leads)) {
            updateNavNewLeadsBadge(allData.leads);
          }
        })
        .catch(function () {});
    }

    function patchLeadRow(updatedLead) {
      state.leadsById.set(updatedLead.id, updatedLead);
      var idx = state.leads.findIndex(function (l) { return l.id === updatedLead.id; });
      if (idx !== -1) state.leads[idx] = updatedLead;
      if (!buildFilterQuery()) {
        updateNavNewLeadsBadge(state.leads);
      } else {
        refreshInboxCounts();
      }

      var statusVal = statusFilter ? statusFilter.value.trim() : '';
      var shouldDropFromActive =
        !statusVal &&
        inboxHideArchivedAndSpam &&
        (updatedLead.status === 'Archived' || updatedLead.status === 'Spam' || updatedLead.isSpam);
      if (shouldDropFromActive || (statusVal && statusVal !== updatedLead.status)) {
        loadLeads();
        return;
      }

      if (tbody) {
        var row = tbody.querySelector('tr[data-lead-id="' + CSS.escape(updatedLead.id) + '"]');
        if (row) row.outerHTML = renderLeadRowHtml(updatedLead);
      }
    }

    async function loadLeads(alsoRefreshCounts) {
      syncExportHref();
      var qs = buildFilterQuery();
      var url = qs ? ('/api/admin/leads?' + qs) : '/api/admin/leads';
      try {
        var data = await apiFetch(url);
        renderLeadsTable(data && Array.isArray(data.leads) ? data.leads : []);
        if (alsoRefreshCounts && qs) {
          refreshInboxCounts();
        }
      } catch (err) {
        showToast(err.message || 'Failed to load leads.', 'error');
      }
    }
    refreshInboxLeadsFn = function () { return loadLeads(true); };

    if (openIntegrationsBtn) {
      openIntegrationsBtn.addEventListener('click', function () {
        switchTab('integrations');
      });
    }

    if (scanSpamBtn) {
      scanSpamBtn.addEventListener('click', function () {
        scanSpamBtn.disabled = true;
        var origHtml = scanSpamBtn.innerHTML;
        scanSpamBtn.textContent = 'Scanning…';
        apiFetch('/api/admin/leads/scan-spam', { method: 'POST', body: {} })
          .then(function (data) {
            var r = data && data.result;
            return loadLeads(true).then(function () {
              if (!r || r.flagged === 0) {
                showToast('Scanned ' + (r ? r.scanned : 0) + ' unreviewed leads — no new spam found.', 'info');
              } else {
                showToast('Moved ' + r.flagged + ' spam message' + (r.flagged === 1 ? '' : 's') + ' into Spam quarantine.', 'success');
              }
            });
          })
          .catch(function (err) {
            showToast(err.message || 'Spam scan failed.', 'error');
          })
          .finally(function () {
            scanSpamBtn.disabled = false;
            scanSpamBtn.innerHTML = origHtml;
          });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        syncExportHref();
        clearTimeout(state.inboxSearchTimer);
        state.inboxSearchTimer = setTimeout(loadLeads, 200);
      });
    }

    if (quickPillsEl) {
      quickPillsEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-inbox-pill]');
        if (!btn) return;
        var pillVal = btn.getAttribute('data-inbox-pill');
        if (pillVal === 'active') {
          inboxHideArchivedAndSpam = true;
          if (statusFilter) statusFilter.value = '';
        } else {
          inboxHideArchivedAndSpam = false;
          if (statusFilter) statusFilter.value = pillVal || '';
        }
        syncQuickPillsUi(pillVal);
        syncExportHref();
        loadLeads();
      });
    }

    if (statusFilter) {
      statusFilter.addEventListener('change', function () {
        var val = statusFilter.value.trim();
        inboxHideArchivedAndSpam = false;
        syncQuickPillsUi(val);
        syncExportHref();
        loadLeads();
      });
    }

    if (localeFilter) {
      localeFilter.addEventListener('change', function () {
        syncExportHref();
        loadLeads();
      });
    }

    if (tbody) {
      tbody.addEventListener('change', function (event) {
        var selectEl = event.target.closest('[data-lead-status-select]');
        if (!selectEl) return;
        var leadId = selectEl.getAttribute('data-lead-status-select');
        if (!leadId) return;
        var prevLead = state.leadsById.get(leadId);
        var prevStatus = (prevLead && prevLead.status) || 'New';
        selectEl.disabled = true;

        apiFetch('/api/admin/leads/' + encodeURIComponent(leadId), {
          method: 'PATCH',
          body: { status: selectEl.value }
        })
          .then(function (data) {
            if (data && data.lead) {
              patchLeadRow(data.lead);
              showToast('Lead ' + data.lead.referenceId + ' marked as ' + data.lead.status + '.', 'success');
            }
          })
          .catch(function (err) {
            selectEl.value = prevStatus;
            showToast(err.message || 'Failed to update lead status.', 'error');
          })
          .finally(function () {
            selectEl.disabled = false;
          });
      });

      tbody.addEventListener('click', function (event) {
        var spamBtn = event.target.closest('[data-lead-spam-btn]');
        if (spamBtn) {
          var sId = spamBtn.getAttribute('data-lead-spam-btn');
          if (!sId) return;
          spamBtn.disabled = true;
          apiFetch('/api/admin/leads/' + encodeURIComponent(sId), {
            method: 'PATCH',
            body: { markAsSpam: true }
          })
            .then(function (data) {
              if (data && data.lead) {
                patchLeadRow(data.lead);
                showToast('Quarantined ' + data.lead.referenceId + ' as Spam.', 'info');
              }
            })
            .catch(function (err) {
              spamBtn.disabled = false;
              showToast(err.message || 'Failed to mark as spam.', 'error');
            });
          return;
        }

        var notSpamBtn = event.target.closest('[data-lead-not-spam-btn]');
        if (notSpamBtn) {
          var nsId = notSpamBtn.getAttribute('data-lead-not-spam-btn');
          if (!nsId) return;
          notSpamBtn.disabled = true;
          notSpamBtn.textContent = 'Restoring…';
          apiFetch('/api/admin/leads/' + encodeURIComponent(nsId), {
            method: 'PATCH',
            body: { markNotSpam: true }
          })
            .then(function (data) {
              if (data && data.lead) {
                patchLeadRow(data.lead);
                var syncNote = data.lead.webhookStatus === 'synced' ? ' & synced to Sheet' : '';
                showToast('Restored ' + data.lead.referenceId + ' to inbox' + syncNote + '.', 'success');
              }
            })
            .catch(function (err) {
              notSpamBtn.disabled = false;
              notSpamBtn.textContent = 'Not spam';
              showToast(err.message || 'Failed to restore lead.', 'error');
            });
          return;
        }

        var deleteBtn = event.target.closest('[data-lead-delete-btn]');
        if (deleteBtn) {
          var delId = deleteBtn.getAttribute('data-lead-delete-btn');
          var delLead = state.leadsById.get(delId);
          if (!delId) return;
          openConfirmModal({
            title: 'Delete Spam Submission',
            message: 'Permanently delete ' + ((delLead && delLead.referenceId) || 'this submission') + ' from MongoDB? This cannot be undone.',
            confirmLabel: 'Delete Permanently',
            onConfirm: function () {
              apiFetch('/api/admin/leads/' + encodeURIComponent(delId), { method: 'DELETE' })
                .then(function () {
                  showToast('Deleted spam submission permanently.', 'info');
                  loadLeads(true);
                })
                .catch(function (err) {
                  showToast(err.message || 'Could not delete lead.', 'error');
                });
            }
          });
          return;
        }

        var archiveBtn = event.target.closest('[data-lead-archive-btn]');
        if (archiveBtn) {
          var aId = archiveBtn.getAttribute('data-lead-archive-btn');
          var targetStatus = archiveBtn.getAttribute('data-lead-archive-target') || 'Archived';
          if (!aId) return;
          archiveBtn.disabled = true;

          apiFetch('/api/admin/leads/' + encodeURIComponent(aId), {
            method: 'PATCH',
            body: { status: targetStatus }
          })
            .then(function (data) {
              if (data && data.lead) {
                patchLeadRow(data.lead);
                showToast(
                  data.lead.status === 'Archived'
                    ? ('Archived ' + data.lead.referenceId + ' from active view.')
                    : ('Restored ' + data.lead.referenceId + ' to inbox.'),
                  'success'
                );
              }
            })
            .catch(function (err) {
              archiveBtn.disabled = false;
              showToast(err.message || 'Failed to update lead.', 'error');
            });
          return;
        }

        var retryBtn = event.target.closest('[data-lead-retry-btn]');
        if (retryBtn) {
          var leadId = retryBtn.getAttribute('data-lead-retry-btn');
          if (!leadId) return;
          retryBtn.disabled = true;
          var origText = retryBtn.textContent;
          retryBtn.textContent = 'Syncing…';

          apiFetch('/api/admin/leads/' + encodeURIComponent(leadId) + '/retry-sync', {
            method: 'POST',
            body: {}
          })
            .then(function (data) {
              if (data && data.lead) {
                patchLeadRow(data.lead);
                if (data.lead.webhookStatus === 'synced') {
                  showToast('Lead ' + data.lead.referenceId + ' synced cleanly.', 'success');
                } else {
                  showToast(data.lead.webhookLastError || 'Lead sync failed.', 'error');
                }
              }
            })
            .catch(function (err) {
              retryBtn.disabled = false;
              retryBtn.textContent = origText;
              showToast(err.message || 'Retry sync failed.', 'error');
            });
          return;
        }

        var briefBtn = event.target.closest('[data-lead-brief-btn]');
        if (briefBtn) {
          var bId = briefBtn.getAttribute('data-lead-brief-btn');
          var lead = state.leadsById.get(bId);
          if (!lead || !briefModal) return;
          state.activeLeadId = bId;

          var sync = syncBadgeSpec(lead.webhookStatus);
          document.getElementById('lead-brief-ref').textContent = lead.referenceId;
          document.getElementById('lead-brief-name').textContent = lead.fullName;
          document.getElementById('lead-brief-meta').textContent =
            'Submitted ' + formatDate(lead.createdAt, true) + ' · Updated ' + formatDate(lead.updatedAt, true);
          document.getElementById('lead-brief-locale').textContent = String(lead.locale || 'en').toUpperCase();

          var modalSyncBadge = document.getElementById('lead-brief-sync-badge');
          modalSyncBadge.textContent = sync.label;
          modalSyncBadge.className = 'badge badge-sm font-semibold ' + sync.cls;

          // Spam Diagnostics Banner
          var spamBox = document.getElementById('lead-brief-spam-box');
          var spamTitle = document.getElementById('lead-brief-spam-title');
          var spamScoreBadge = document.getElementById('lead-brief-spam-score');
          var spamReasonsUl = document.getElementById('lead-brief-spam-reasons');
          var isSpamLead = lead.status === 'Spam' || Boolean(lead.isSpam);
          var scoreNum = Number(lead.spamScore || 0);
          var reasonsArr = Array.isArray(lead.spamReasons) ? lead.spamReasons : [];

          if (spamBox) {
            spamBox.classList.remove('hidden');
            spamBox.className = 'rounded-xl p-3.5 border space-y-2 text-xs ' +
              (isSpamLead
                ? 'bg-error/8 border-error/25'
                : (scoreNum > 0 ? 'bg-warning/8 border-warning/25' : 'bg-base-200/40 border-base-content/10'));
            if (spamTitle) {
              spamTitle.textContent = isSpamLead ? 'Quarantined as Spam' : (scoreNum > 0 ? 'Low spam signal' : 'Passed spam checks');
            }
            if (spamScoreBadge) {
              spamScoreBadge.textContent = 'Score ' + scoreNum + '/100';
              spamScoreBadge.className = 'badge badge-xs font-mono ' + (isSpamLead ? 'badge-error' : (scoreNum > 0 ? 'badge-warning' : 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0'));
            }
            if (spamReasonsUl) {
              spamReasonsUl.innerHTML = reasonsArr.length > 0
                ? reasonsArr.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('')
                : '<li>No spam or bot indicators triggered.</li>';
            }
            if (briefNotSpamBtn) briefNotSpamBtn.classList.toggle('hidden', !isSpamLead);
            if (briefBlockDomainBtn) briefBlockDomainBtn.classList.toggle('hidden', isSpamLead);
          }

          document.getElementById('lead-brief-company').textContent = lead.company || '—';
          document.getElementById('lead-brief-focus').textContent = lead.focusArea || '—';
          document.getElementById('lead-brief-email').textContent = lead.email || '—';
          document.getElementById('lead-brief-phone').textContent = lead.phone || '—';
          document.getElementById('lead-brief-volume').textContent = lead.monthlyVolume || 'Not specified';
          document.getElementById('lead-brief-source').textContent = lead.sourcePage || '/contact';
          document.getElementById('lead-brief-message').textContent = lead.message || '(No message provided)';

          var syncDetails = document.getElementById('lead-brief-sync-details');
          syncDetails.innerHTML =
            '<div><strong>External Sync:</strong> ' + escapeHtml(sync.label) +
            ' · Attempts: ' + escapeHtml(lead.webhookAttempts) +
            (lead.webhookLastStatusCode !== null ? (' · Last HTTP: ' + escapeHtml(lead.webhookLastStatusCode)) : '') +
            '</div>' +
            (lead.webhookLastError ? ('<div class="text-error"><strong>Last Error:</strong> ' + escapeHtml(lead.webhookLastError) + '</div>') : '');

          if (briefStatusSelect) briefStatusSelect.value = lead.status;
          if (briefNotesInput) briefNotesInput.value = lead.adminNotes || '';
          briefModal.showModal();
        }
      });
    }

    if (briefNotSpamBtn) {
      briefNotSpamBtn.addEventListener('click', function () {
        if (!state.activeLeadId) return;
        briefNotSpamBtn.disabled = true;
        apiFetch('/api/admin/leads/' + encodeURIComponent(state.activeLeadId), {
          method: 'PATCH',
          body: { markNotSpam: true }
        })
          .then(function (data) {
            if (data && data.lead) {
              patchLeadRow(data.lead);
              if (briefModal) briefModal.close();
              showToast('Restored ' + data.lead.referenceId + ' as genuine lead.', 'success');
            }
          })
          .catch(function (err) {
            showToast(err.message || 'Could not restore lead.', 'error');
          })
          .finally(function () {
            briefNotSpamBtn.disabled = false;
          });
      });
    }

    if (briefBlockDomainBtn) {
      briefBlockDomainBtn.addEventListener('click', function () {
        if (!state.activeLeadId) return;
        briefBlockDomainBtn.disabled = true;
        apiFetch('/api/admin/leads/' + encodeURIComponent(state.activeLeadId), {
          method: 'PATCH',
          body: { markAsSpam: true, blockSenderDomain: true }
        })
          .then(function (data) {
            if (data && data.lead) {
              patchLeadRow(data.lead);
              if (data.settings && typeof applySettingsToIntegrationsUiFn === 'function') {
                applySettingsToIntegrationsUiFn(data.settings);
              }
              if (briefModal) briefModal.close();
              showToast('Marked ' + data.lead.referenceId + ' as spam & updated blocklist.', 'info');
            }
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to mark as spam.', 'error');
          })
          .finally(function () {
            briefBlockDomainBtn.disabled = false;
          });
      });
    }

    if (briefForm) {
      briefForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!state.activeLeadId || !briefSaveBtn) return;
        briefSaveBtn.disabled = true;

        apiFetch('/api/admin/leads/' + encodeURIComponent(state.activeLeadId), {
          method: 'PATCH',
          body: {
            status: briefStatusSelect ? briefStatusSelect.value : undefined,
            adminNotes: briefNotesInput ? briefNotesInput.value : ''
          }
        })
          .then(function (data) {
            if (data && data.lead) {
              patchLeadRow(data.lead);
              if (briefModal) briefModal.close();
              showToast('Saved notes for ' + data.lead.referenceId + '.', 'success');
            }
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to save lead notes.', 'error');
          })
          .finally(function () {
            briefSaveBtn.disabled = false;
          });
      });
    }

    if (briefCloseBtn && briefModal) {
      briefCloseBtn.addEventListener('click', function () { briefModal.close(); });
    }

    syncExportHref();
    state.tabHandlers.inbox = function () {
      loadLeads();
    };
  }

  // =========================================================================
  // 5. INTEGRATIONS & PROTECTION (#admin-tab-integrations)
  // =========================================================================

  function initIntegrationsController() {
    var root = document.getElementById('admin-tab-integrations');
    if (!root) return;

    var gsheetForm = document.getElementById('google-sheets-form');
    var gsheetLockedSummary = document.getElementById('gsheet-locked-summary');
    var gsheetEditContainer = document.getElementById('gsheet-edit-container');
    var gsheetUnlockBtn = document.getElementById('gsheet-unlock-btn');
    var gsheetLockBtn = document.getElementById('gsheet-lock-btn');
    var gsheetLockedTabLabel = document.getElementById('gsheet-locked-tab-label');
    var gsheetLockedEmailLabel = document.getElementById('gsheet-locked-email-label');
    var gsheetLockedTestBtn = document.getElementById('gsheet-locked-test-btn');
    var gsheetLockedSyncBtn = document.getElementById('gsheet-locked-sync-btn');
    var gsheetLockedCopyBtn = document.getElementById('gsheet-locked-copy-btn');
    var gsheetUrlInput = document.getElementById('google-sheet-url-input');
    var gsheetTabInput = document.getElementById('google-sheet-tab-input');
    var gsheetSaJsonInput = document.getElementById('gsheet-sa-json-input');
    var gsheetSaFileBtn = document.getElementById('gsheet-sa-file-btn');
    var gsheetSaFileInput = document.getElementById('gsheet-sa-file-input');
    var gsheetSaConfiguredBox = document.getElementById('gsheet-sa-configured-box');
    var gsheetSaEditorBox = document.getElementById('gsheet-sa-editor-box');
    var gsheetSaEmailDisplay = document.getElementById('gsheet-sa-email-display');
    var gsheetSaSourceBadge = document.getElementById('gsheet-sa-source-badge');
    var gsheetCopyEmailBtn = document.getElementById('gsheet-copy-email-btn');
    var gsheetToggleKeyBtn = document.getElementById('gsheet-toggle-key-editor-btn');
    var gsheetRemoveKeyBtn = document.getElementById('gsheet-remove-key-btn');
    var gsheetStatusBadge = document.getElementById('gsheet-status-badge');
    var gsheetOpenLink = document.getElementById('gsheet-open-link');
    var gsheetTitleLabel = document.getElementById('gsheet-title-label');
    var gsheetSaveBtn = document.getElementById('save-google-sheet-btn');
    var gsheetTestBtn = document.getElementById('test-google-sheet-btn');
    var syncAllLeadsBtn = document.getElementById('sync-all-leads-btn');
    var gsheetUnsavedHint = document.getElementById('gsheet-unsaved-hint');
    var gsheetFeedbackEl = document.getElementById('gsheet-feedback');

    var spamForm = document.getElementById('spam-settings-form');
    var spamSensitivitySelect = document.getElementById('spam-sensitivity-select');
    var spamKeywordsInput = document.getElementById('spam-blocked-keywords-input');
    var spamBlockedDomainsInput = document.getElementById('spam-blocked-domains-input');
    var spamAllowedDomainsInput = document.getElementById('spam-allowed-domains-input');
    var spamSensitivityBadge = document.getElementById('spam-sensitivity-badge');
    var saveSpamBtn = document.getElementById('save-spam-settings-btn');
    var scanExistingSpamBtn = document.getElementById('scan-existing-spam-btn');
    var spamScanFeedbackEl = document.getElementById('spam-scan-feedback');
    var spamLoadSampleBtn = document.getElementById('spam-load-sample-btn');
    var spamTestEmailInput = document.getElementById('spam-test-email');
    var spamTestCompanyInput = document.getElementById('spam-test-company');
    var spamTestMessageInput = document.getElementById('spam-test-message');
    var spamTestRunBtn = document.getElementById('spam-test-run-btn');
    var spamTestResultEl = document.getElementById('spam-test-result');

    var loginSecurityForm = document.getElementById('login-security-form');
    var loginMaxAttemptsInput = document.getElementById('login-max-attempts-input');
    var loginWindowInput = document.getElementById('login-window-minutes-input');
    var loginBlockInput = document.getElementById('login-block-minutes-input');
    var saveLoginSecurityBtn = document.getElementById('save-login-security-btn');
    var integrationsOpenAlertsBtn = document.getElementById('integrations-open-alerts-btn');

    var webhookForm = document.getElementById('webhook-settings-form');
    var webhookProviderSelect = document.getElementById('webhook-provider-select');
    var webhookUrlInput = document.getElementById('webhook-url-input');
    var webhookChatIdWrap = document.getElementById('webhook-chat-id-wrap');
    var webhookChatIdInput = document.getElementById('webhook-chat-id-input');
    var webhookSecretWrap = document.getElementById('webhook-secret-wrap');
    var webhookSecretInput = document.getElementById('webhook-secret-input');
    var webhookPrimaryEventsWrap = document.getElementById('webhook-primary-events');
    var toggleSecretBtn = document.getElementById('toggle-webhook-secret-btn');
    var clearSecretCheckbox = document.getElementById('webhook-secret-clear');
    var secretStatusBadge = document.getElementById('webhook-secret-status-badge');
    var configBadge = document.getElementById('webhook-config-badge');
    var saveSettingsBtn = document.getElementById('save-settings-btn');
    var testWebhookBtn = document.getElementById('test-webhook-btn');
    var unsavedHint = document.getElementById('webhook-unsaved-hint');
    var testFeedbackEl = document.getElementById('webhook-test-feedback');

    var channelsListEl = document.getElementById('webhook-channels-list');
    var channelsCountBadge = document.getElementById('webhook-channels-count-badge');
    var addChannelForm = document.getElementById('webhook-channel-add-form');
    var newChannelNameInput = document.getElementById('new-channel-name');
    var newChannelProviderSelect = document.getElementById('new-channel-provider');
    var newChannelUrlInput = document.getElementById('new-channel-url');
    var newChannelChatIdWrap = document.getElementById('new-channel-chat-id-wrap');
    var newChannelChatIdInput = document.getElementById('new-channel-chat-id');
    var addChannelBtn = document.getElementById('add-webhook-channel-btn');

    function detectProviderClient(rawUrl) {
      var u = String(rawUrl || '').trim().toLowerCase();
      if (!u) return 'custom';
      if (u.indexOf('discord.com/api/webhooks/') !== -1 || u.indexOf('discordapp.com/api/webhooks/') !== -1) return 'discord';
      if (u.indexOf('hooks.slack.com/') !== -1 || u.indexOf('hooks.slack-gov.com/') !== -1) return 'slack';
      if (u.indexOf('.webhook.office.com') !== -1 || u.indexOf('.logic.azure.com') !== -1 || u.indexOf('.powerplatform.com') !== -1) return 'teams';
      if (u.indexOf('api.telegram.org/bot') !== -1 || /^\d{5,20}:[a-z0-9_-]{20,120}$/i.test(u)) return 'telegram';
      return 'custom';
    }

    function syncPrimaryProviderFields() {
      var chosen = webhookProviderSelect ? webhookProviderSelect.value : 'auto';
      var effective = chosen === 'auto'
        ? detectProviderClient(webhookUrlInput ? webhookUrlInput.value : '')
        : chosen;
      var isTelegram = effective === 'telegram';
      if (webhookChatIdWrap) webhookChatIdWrap.classList.toggle('hidden', !isTelegram);
      if (webhookSecretWrap) webhookSecretWrap.classList.toggle('hidden', isTelegram);
    }

    function getCheckedPrimaryEvents() {
      if (!webhookPrimaryEventsWrap) return ['lead.created'];
      var out = [];
      webhookPrimaryEventsWrap.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
        if (cb.value) out.push(cb.value);
      });
      return out.length > 0 ? out : ['lead.created'];
    }

    function setCheckedPrimaryEvents(eventsArr) {
      if (!webhookPrimaryEventsWrap) return;
      var set = Array.isArray(eventsArr) ? eventsArr : ['lead.created'];
      webhookPrimaryEventsWrap.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
        cb.checked = set.indexOf(cb.value) !== -1;
      });
    }

    function updateGsheetUnsavedHint() {
      if (!gsheetUnsavedHint) return;
      var urlDirty = gsheetUrlInput ? gsheetUrlInput.value.trim() !== state.savedGoogleSheetUrl : false;
      var tabDirty = gsheetTabInput ? gsheetTabInput.value.trim() !== state.savedGoogleSheetTab : false;
      var keyDirty = gsheetSaJsonInput ? gsheetSaJsonInput.value.trim().length > 0 : false;
      gsheetUnsavedHint.classList.toggle('hidden', !(urlDirty || tabDirty || keyDirty));
    }

    function applyGoogleSheetState(settingsObj) {
      if (settingsObj) {
        state.savedGoogleSheetUrl = settingsObj.googleSheetUrl || '';
        state.savedGoogleSheetId = settingsObj.googleSheetId || '';
        state.savedGoogleSheetTab = settingsObj.googleSheetTab || '';
        state.savedGoogleSheetTitle = settingsObj.googleSheetTitle || '';
        state.googleSaEmail = settingsObj.googleServiceAccountEmail || '';
        state.googleSaConfigured = Boolean(settingsObj.googleServiceAccountConfigured);
        state.googleSaSource = settingsObj.googleServiceAccountSource || 'none';
      }

      if (gsheetUrlInput && document.activeElement !== gsheetUrlInput) {
        gsheetUrlInput.value = state.savedGoogleSheetUrl;
      }
      if (gsheetTabInput && document.activeElement !== gsheetTabInput) {
        gsheetTabInput.value = state.savedGoogleSheetTab;
      }

      var ready = Boolean(state.savedGoogleSheetId && state.googleSaConfigured);

      if (gsheetLockedTabLabel) gsheetLockedTabLabel.textContent = state.savedGoogleSheetTab || 'Insource Leads';
      if (gsheetLockedEmailLabel) gsheetLockedEmailLabel.textContent = state.googleSaEmail || '';

      var showLockedSummary = ready && !state.gsheetUnlocked;
      if (gsheetLockedSummary) gsheetLockedSummary.classList.toggle('hidden', !showLockedSummary);
      if (gsheetEditContainer) gsheetEditContainer.classList.toggle('hidden', showLockedSummary);
      if (gsheetLockBtn) gsheetLockBtn.classList.toggle('hidden', !ready);

      if (gsheetStatusBadge) {
        if (ready) {
          gsheetStatusBadge.textContent = 'Google Sheet Connected';
          gsheetStatusBadge.className = 'badge badge-sm font-medium shrink-0 bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]';
        } else if (state.googleSaConfigured) {
          gsheetStatusBadge.textContent = 'Paste Sheet Link';
          gsheetStatusBadge.className = 'badge badge-sm font-medium shrink-0 badge-warning badge-soft';
        } else if (state.savedGoogleSheetId) {
          gsheetStatusBadge.textContent = 'Needs Service Account';
          gsheetStatusBadge.className = 'badge badge-sm font-medium shrink-0 badge-warning badge-soft';
        } else {
          gsheetStatusBadge.textContent = 'Not Connected';
          gsheetStatusBadge.className = 'badge badge-sm font-medium shrink-0 badge-ghost border border-base-content/15 text-base-content/65';
        }
      }

      if (gsheetOpenLink) {
        if (state.savedGoogleSheetUrl) {
          gsheetOpenLink.setAttribute('href', state.savedGoogleSheetUrl);
          gsheetOpenLink.classList.remove('hidden');
        } else {
          gsheetOpenLink.classList.add('hidden');
        }
      }
      if (gsheetTitleLabel) {
        gsheetTitleLabel.textContent = state.savedGoogleSheetTitle || 'Open Sheet';
      }

      if (gsheetSaSourceBadge) {
        if (state.googleSaSource === 'env') {
          gsheetSaSourceBadge.textContent = 'Configured via Env';
          gsheetSaSourceBadge.className = 'badge badge-xs bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]';
        } else if (state.googleSaSource === 'db') {
          gsheetSaSourceBadge.textContent = 'Saved in MongoDB';
          gsheetSaSourceBadge.className = 'badge badge-xs bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]';
        } else {
          gsheetSaSourceBadge.textContent = 'Not Set';
          gsheetSaSourceBadge.className = 'badge badge-xs badge-ghost text-base-content/55';
        }
      }

      if (gsheetSaEmailDisplay) gsheetSaEmailDisplay.textContent = state.googleSaEmail || '';
      if (gsheetSaConfiguredBox) gsheetSaConfiguredBox.classList.toggle('hidden', !state.googleSaConfigured);
      if (gsheetToggleKeyBtn) {
        gsheetToggleKeyBtn.classList.toggle('hidden', state.googleSaSource === 'env');
        gsheetToggleKeyBtn.textContent = state.googleSaEditorOpen ? 'Cancel' : 'Replace key';
      }
      if (gsheetRemoveKeyBtn) {
        gsheetRemoveKeyBtn.classList.toggle('hidden', state.googleSaSource !== 'db');
      }
      if (gsheetSaEditorBox) {
        var showEditor = !state.googleSaConfigured || state.googleSaEditorOpen;
        gsheetSaEditorBox.classList.toggle('hidden', !showEditor);
      }
      updateGsheetUnsavedHint();
    }

    function applySpamSettingsState(settingsObj) {
      if (settingsObj) {
        state.spamSensitivity = settingsObj.spamSensitivity || 'balanced';
        state.spamBlockedKeywords = settingsObj.spamBlockedKeywords || '';
        state.spamBlockedDomains = settingsObj.spamBlockedDomains || '';
        state.spamAllowedDomains = settingsObj.spamAllowedDomains || '';
        if (typeof settingsObj.loginMaxAttempts === 'number') state.loginMaxAttempts = settingsObj.loginMaxAttempts;
        if (typeof settingsObj.loginWindowMinutes === 'number') state.loginWindowMinutes = settingsObj.loginWindowMinutes;
        if (typeof settingsObj.loginBlockMinutes === 'number') state.loginBlockMinutes = settingsObj.loginBlockMinutes;
      }
      if (spamSensitivitySelect && document.activeElement !== spamSensitivitySelect) {
        spamSensitivitySelect.value = state.spamSensitivity;
      }
      if (spamKeywordsInput && document.activeElement !== spamKeywordsInput) {
        spamKeywordsInput.value = state.spamBlockedKeywords;
      }
      if (spamBlockedDomainsInput && document.activeElement !== spamBlockedDomainsInput) {
        spamBlockedDomainsInput.value = state.spamBlockedDomains;
      }
      if (spamAllowedDomainsInput && document.activeElement !== spamAllowedDomainsInput) {
        spamAllowedDomainsInput.value = state.spamAllowedDomains;
      }
      if (loginMaxAttemptsInput && document.activeElement !== loginMaxAttemptsInput) {
        loginMaxAttemptsInput.value = String(state.loginMaxAttempts);
      }
      if (loginWindowInput && document.activeElement !== loginWindowInput) {
        loginWindowInput.value = String(state.loginWindowMinutes);
      }
      if (loginBlockInput && document.activeElement !== loginBlockInput) {
        loginBlockInput.value = String(state.loginBlockMinutes);
      }
      if (spamSensitivityBadge) {
        var lbl = state.spamSensitivity === 'strict' ? 'Strict' : (state.spamSensitivity === 'relaxed' ? 'Relaxed' : 'Balanced');
        spamSensitivityBadge.textContent = 'Active · ' + lbl;
      }
    }

    function updateWebhookBadges() {
      var activeCount = (state.savedWebhookUrl ? 1 : 0) +
        (Array.isArray(state.webhookChannels) ? state.webhookChannels.filter(function (c) { return c && c.enabled; }).length : 0);
      if (configBadge) {
        configBadge.textContent = activeCount > 0
          ? (activeCount + ' Active ' + (activeCount === 1 ? 'Endpoint' : 'Endpoints'))
          : 'Not Configured';
        configBadge.className = activeCount > 0
          ? 'badge badge-sm font-semibold bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]'
          : 'badge badge-sm badge-ghost border border-base-content/15 text-base-content/70';
      }
      if (secretStatusBadge) {
        secretStatusBadge.textContent = state.webhookSecretSet ? 'Secret Set' : 'No Secret';
        secretStatusBadge.className = state.webhookSecretSet
          ? 'badge badge-xs bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b]'
          : 'badge badge-xs badge-ghost text-base-content/60';
      }
      if (webhookSecretInput) {
        webhookSecretInput.placeholder = state.webhookSecretSet
          ? 'Configured — leave blank to keep current'
          : 'Optional HMAC-SHA256 secret';
      }
      if (clearSecretCheckbox) {
        clearSecretCheckbox.disabled = !state.webhookSecretSet;
        if (!state.webhookSecretSet) clearSecretCheckbox.checked = false;
      }
      if (unsavedHint && webhookUrlInput) {
        var dirty = webhookUrlInput.value.trim() !== state.savedWebhookUrl;
        unsavedHint.classList.toggle('hidden', !dirty);
      }
      syncPrimaryProviderFields();
    }

    function renderWebhookChannelsList() {
      var list = Array.isArray(state.webhookChannels) ? state.webhookChannels : [];
      if (channelsCountBadge) {
        channelsCountBadge.textContent = list.length + (list.length === 1 ? ' channel' : ' channels');
      }
      updateWebhookBadges();
      if (!channelsListEl) return;
      if (list.length === 0) {
        channelsListEl.innerHTML =
          '<div class="rounded-xl border border-dashed border-base-content/12 px-4 py-3.5 text-xs text-base-content/55">' +
            'No extra channels added yet. Add a Discord, Slack, Microsoft Teams, Telegram, or Custom endpoint below.' +
          '</div>';
        return;
      }
      channelsListEl.innerHTML = list.map(function (ch) {
        var statusNote = ch.lastStatus === 'ok'
          ? '<span class="text-[11px] text-[#233927] dark:text-[#95eb4b] font-mono">Last HTTP ' + escapeHtml(String(ch.lastStatusCode || 200)) + '</span>'
          : (ch.lastStatus === 'failed'
              ? '<span class="text-[11px] text-error truncate max-w-[240px]" title="' + escapeHtml(ch.lastError || '') + '">Error: ' + escapeHtml(ch.lastError || 'Failed') + '</span>'
              : '');
        var evPills = (Array.isArray(ch.events) ? ch.events : []).map(function (evKey) {
          return '<span class="badge badge-xs badge-ghost text-[10px] font-mono">' + escapeHtml(evKey) + '</span>';
        }).join('');
        return (
          '<div data-webhook-channel-id="' + escapeHtml(ch.id) + '" class="dash-subcard p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">' +
            '<div class="min-w-0 space-y-1">' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<span class="font-semibold text-xs sm:text-sm text-base-content">' + escapeHtml(ch.name) + '</span>' +
                '<span class="badge badge-xs font-mono uppercase bg-base-content/10 text-base-content border-0">' + escapeHtml(ch.provider) + '</span>' +
                '<span class="badge badge-xs ' + (ch.enabled ? 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0 font-semibold' : 'badge-ghost') + '">' + (ch.enabled ? 'Active' : 'Paused') + '</span>' +
                statusNote +
              '</div>' +
              '<p class="font-mono text-[11px] text-base-content/55 truncate max-w-[520px]">' + escapeHtml(ch.url) + '</p>' +
              '<div class="flex flex-wrap gap-1 pt-0.5">' + evPills + '</div>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              '<button type="button" data-channel-test-btn="' + escapeHtml(ch.id) + '" class="btn btn-xs h-8 rounded-full btn-outline border-base-content/15">Test</button>' +
              '<button type="button" data-channel-toggle-btn="' + escapeHtml(ch.id) + '" data-channel-enabled="' + (ch.enabled ? '1' : '0') + '" class="btn btn-xs h-8 rounded-full btn-ghost border border-base-content/15">' + (ch.enabled ? 'Pause' : 'Enable') + '</button>' +
              '<button type="button" data-channel-delete-btn="' + escapeHtml(ch.id) + '" class="btn btn-xs h-8 rounded-full btn-ghost border border-error/25 text-error">Remove</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    function applyAllSettings(settingsObj) {
      if (!settingsObj) return;
      state.savedWebhookUrl = settingsObj.webhookUrl || '';
      state.webhookSecretSet = Boolean(settingsObj.webhookSecretSet);
      state.webhookProvider = settingsObj.webhookProvider || 'custom';
      state.webhookEvents = Array.isArray(settingsObj.webhookEvents) ? settingsObj.webhookEvents : ['lead.created'];
      state.webhookChatId = settingsObj.webhookChatId || '';
      if (webhookUrlInput && document.activeElement !== webhookUrlInput) {
        webhookUrlInput.value = state.savedWebhookUrl;
      }
      if (webhookProviderSelect && document.activeElement !== webhookProviderSelect) {
        webhookProviderSelect.value = state.webhookProvider;
      }
      if (webhookChatIdInput && document.activeElement !== webhookChatIdInput) {
        webhookChatIdInput.value = state.webhookChatId;
      }
      setCheckedPrimaryEvents(state.webhookEvents);
      applyGoogleSheetState(settingsObj);
      applySpamSettingsState(settingsObj);
      updateWebhookBadges();
      populateTrackingForm(settingsObj);
    }
    applySettingsToIntegrationsUiFn = applyAllSettings;

    function copyServiceAccountEmail() {
      if (!state.googleSaEmail) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(state.googleSaEmail)
          .then(function () {
            showToast('Copied email — share your Google Sheet with it as Editor.', 'success');
          })
          .catch(function () {
            showToast('Service Account email: ' + state.googleSaEmail, 'info');
          });
      } else {
        showToast('Service Account email: ' + state.googleSaEmail, 'info');
      }
    }

    function runGoogleSheetTest(triggerBtn) {
      if (!gsheetFeedbackEl) return;
      var origLabel = triggerBtn ? triggerBtn.textContent : '';
      if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.textContent = 'Testing…';
      }
      gsheetFeedbackEl.className = 'alert alert-soft text-sm';
      gsheetFeedbackEl.setAttribute('role', 'status');
      gsheetFeedbackEl.textContent = 'Connecting to Google Sheets API & checking headers…';

      apiFetch('/api/admin/settings/test-google-sheet', { method: 'POST', body: {} })
        .then(function (data) {
          if (data && data.settings) applyGoogleSheetState(data.settings);
          var r = data && data.result;
          if (r && r.ok) {
            gsheetFeedbackEl.className = 'alert alert-soft alert-success text-sm';
            var hdrNote = r.headersInitialized
              ? 'Column headers created & formatted automatically'
              : 'Existing header row verified';
            gsheetFeedbackEl.textContent =
              'Connected to "' + (r.spreadsheetTitle || 'Google Sheet') + '" · Tab: ' + (r.tabName || 'Insource Leads') + ' · ' + hdrNote + ' (' + r.latencyMs + 'ms)';
            showToast('Google Sheet connected and ready!', 'success');
          } else {
            gsheetFeedbackEl.className = 'alert alert-soft alert-error text-sm';
            gsheetFeedbackEl.setAttribute('role', 'alert');
            gsheetFeedbackEl.textContent = (r && r.error) || 'Could not access Google Sheet.';
          }
        })
        .catch(function (err) {
          gsheetFeedbackEl.className = 'alert alert-soft alert-error text-sm';
          gsheetFeedbackEl.setAttribute('role', 'alert');
          gsheetFeedbackEl.textContent = err.message || 'Google Sheet test failed.';
        })
        .finally(function () {
          if (triggerBtn) {
            triggerBtn.disabled = false;
            triggerBtn.textContent = origLabel;
          }
        });
    }

    function runSyncAllLeads(triggerBtn) {
      var origLabel = triggerBtn ? triggerBtn.textContent : '';
      if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.textContent = 'Syncing…';
      }
      apiFetch('/api/admin/leads/sync-all', { method: 'POST', body: {} })
        .then(function (data) {
          var r = data && data.result;
          var reload = typeof refreshInboxLeadsFn === 'function' ? refreshInboxLeadsFn() : Promise.resolve();
          return reload.then(function () {
            if (!r || r.total === 0) {
              showToast('All qualified leads are already synced!', 'info');
            } else if (r.failed === 0) {
              showToast('Synced ' + r.synced + ' qualified lead' + (r.synced === 1 ? '' : 's') + ' cleanly!', 'success');
            } else {
              showToast('Synced ' + r.synced + ' of ' + r.total + ' leads (' + r.failed + ' failed). Check Lead Inbox for details.', 'warning');
            }
          });
        })
        .catch(function (err) {
          showToast(err.message || 'Bulk lead sync failed.', 'error');
        })
        .finally(function () {
          if (triggerBtn) {
            triggerBtn.disabled = false;
            triggerBtn.textContent = origLabel;
          }
        });
    }

    if (gsheetUnlockBtn) {
      gsheetUnlockBtn.addEventListener('click', function () {
        state.gsheetUnlocked = true;
        applyGoogleSheetState(null);
      });
    }
    if (gsheetLockBtn) {
      gsheetLockBtn.addEventListener('click', function () {
        state.gsheetUnlocked = false;
        state.googleSaEditorOpen = false;
        applyGoogleSheetState(null);
      });
    }
    if (gsheetCopyEmailBtn) gsheetCopyEmailBtn.addEventListener('click', copyServiceAccountEmail);
    if (gsheetLockedCopyBtn) gsheetLockedCopyBtn.addEventListener('click', copyServiceAccountEmail);
    if (gsheetTestBtn) gsheetTestBtn.addEventListener('click', function () { runGoogleSheetTest(gsheetTestBtn); });
    if (gsheetLockedTestBtn) gsheetLockedTestBtn.addEventListener('click', function () { runGoogleSheetTest(gsheetLockedTestBtn); });
    if (syncAllLeadsBtn) syncAllLeadsBtn.addEventListener('click', function () { runSyncAllLeads(syncAllLeadsBtn); });
    if (gsheetLockedSyncBtn) gsheetLockedSyncBtn.addEventListener('click', function () { runSyncAllLeads(gsheetLockedSyncBtn); });

    if (gsheetToggleKeyBtn) {
      gsheetToggleKeyBtn.addEventListener('click', function () {
        state.googleSaEditorOpen = !state.googleSaEditorOpen;
        applyGoogleSheetState(null);
      });
    }

    if (gsheetRemoveKeyBtn) {
      gsheetRemoveKeyBtn.addEventListener('click', function () {
        openConfirmModal({
          title: 'Remove Google Service Account Key',
          message: 'Remove the stored Service Account credentials from MongoDB? Direct Google Sheets syncing will pause until a new key is added.',
          confirmLabel: 'Remove Key',
          onConfirm: function () {
            apiFetch('/api/admin/settings', {
              method: 'PUT',
              body: { clearGoogleServiceAccount: true }
            })
              .then(function (data) {
                state.googleSaEditorOpen = false;
                state.gsheetUnlocked = true;
                if (gsheetSaJsonInput) gsheetSaJsonInput.value = '';
                if (data && data.settings) applyGoogleSheetState(data.settings);
                showToast('Google Service Account key removed.', 'info');
              })
              .catch(function (err) {
                showToast(err.message || 'Could not remove key.', 'error');
              });
          }
        });
      });
    }

    if (gsheetSaFileBtn && gsheetSaFileInput && gsheetSaJsonInput) {
      gsheetSaFileBtn.addEventListener('click', function () { gsheetSaFileInput.click(); });
      gsheetSaFileInput.addEventListener('change', function () {
        var file = gsheetSaFileInput.files && gsheetSaFileInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var text = typeof reader.result === 'string' ? reader.result.trim() : '';
          try {
            var parsed = JSON.parse(text);
            if (!parsed || !parsed.client_email || !parsed.private_key) {
              throw new Error('JSON file must include client_email and private_key.');
            }
            gsheetSaJsonInput.value = text;
            updateGsheetUnsavedHint();
            showToast('Loaded key for ' + parsed.client_email + ' — click "Save & connect sheet".', 'success');
          } catch (err) {
            showToast((err && err.message) || 'Invalid Google Service Account JSON file.', 'error');
          } finally {
            gsheetSaFileInput.value = '';
          }
        };
        reader.onerror = function () {
          showToast('Unable to read the selected JSON file.', 'error');
          gsheetSaFileInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    if (gsheetUrlInput) gsheetUrlInput.addEventListener('input', updateGsheetUnsavedHint);
    if (gsheetTabInput) gsheetTabInput.addEventListener('input', updateGsheetUnsavedHint);
    if (gsheetSaJsonInput) gsheetSaJsonInput.addEventListener('input', updateGsheetUnsavedHint);

    if (gsheetForm) {
      gsheetForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!gsheetSaveBtn) return;

        var payload = {
          googleSheetUrl: gsheetUrlInput ? gsheetUrlInput.value.trim() : '',
          googleSheetTab: gsheetTabInput ? gsheetTabInput.value.trim() : ''
        };
        var rawSaJson = gsheetSaJsonInput ? gsheetSaJsonInput.value.trim() : '';
        if (rawSaJson.length > 0) payload.googleServiceAccountJson = rawSaJson;

        var origLabel = gsheetSaveBtn.textContent;
        gsheetSaveBtn.disabled = true;
        gsheetSaveBtn.textContent = 'Saving…';

        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (data) {
            state.googleSaEditorOpen = false;
            state.gsheetUnlocked = false;
            if (gsheetSaJsonInput) gsheetSaJsonInput.value = '';
            if (data && data.settings) applyGoogleSheetState(data.settings);
            showToast(
              state.savedGoogleSheetId
                ? 'Google Sheet saved & locked. Click "Test & verify columns" to confirm Editor access.'
                : 'Google Sheet disconnected.',
              'success'
            );
          })
          .catch(function (err) {
            showToast(err.message || 'Could not save Google Sheet settings.', 'error');
          })
          .finally(function () {
            gsheetSaveBtn.disabled = false;
            gsheetSaveBtn.textContent = origLabel;
          });
      });
    }

    // Spam Filter Rules Form
    if (spamForm) {
      spamForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!saveSpamBtn) return;
        var origLabel = saveSpamBtn.textContent;
        saveSpamBtn.disabled = true;
        saveSpamBtn.textContent = 'Saving…';

        var payload = {
          spamSensitivity: spamSensitivitySelect ? spamSensitivitySelect.value : 'balanced',
          spamBlockedKeywords: spamKeywordsInput ? spamKeywordsInput.value : '',
          spamBlockedDomains: spamBlockedDomainsInput ? spamBlockedDomainsInput.value : '',
          spamAllowedDomains: spamAllowedDomainsInput ? spamAllowedDomainsInput.value : ''
        };

        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (data) {
            if (data && data.settings) applySpamSettingsState(data.settings);
            showToast('Spam & bot filter rules saved.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to save spam settings.', 'error');
          })
          .finally(function () {
            saveSpamBtn.disabled = false;
            saveSpamBtn.textContent = origLabel;
          });
      });
    }

    if (scanExistingSpamBtn) {
      scanExistingSpamBtn.addEventListener('click', function () {
        var origHtml = scanExistingSpamBtn.innerHTML;
        scanExistingSpamBtn.disabled = true;
        scanExistingSpamBtn.textContent = 'Scanning leads…';

        apiFetch('/api/admin/leads/scan-spam', { method: 'POST', body: {} })
          .then(function (data) {
            var r = data && data.result;
            var reload = typeof refreshInboxLeadsFn === 'function' ? refreshInboxLeadsFn() : Promise.resolve();
            return reload.then(function () {
              if (spamScanFeedbackEl && r) {
                spamScanFeedbackEl.className = 'alert alert-soft ' + (r.flagged > 0 ? 'alert-warning' : 'alert-success') + ' text-xs';
                spamScanFeedbackEl.textContent =
                  'Scanned ' + r.scanned + ' unreviewed leads · Flagged & moved ' + r.flagged + ' to Spam · ' +
                  r.alreadySpam + ' already quarantined · ' + r.skippedReviewed + ' replied/admin-verified skipped.';
              }
              showToast(
                r && r.flagged > 0
                  ? ('Moved ' + r.flagged + ' existing spam message' + (r.flagged === 1 ? '' : 's') + ' to Spam.')
                  : 'Inbox scan complete — no new spam detected.',
                r && r.flagged > 0 ? 'success' : 'info'
              );
            });
          })
          .catch(function (err) {
            showToast(err.message || 'Could not scan existing leads.', 'error');
          })
          .finally(function () {
            scanExistingSpamBtn.disabled = false;
            scanExistingSpamBtn.innerHTML = origHtml;
          });
      });
    }

    if (spamLoadSampleBtn) {
      spamLoadSampleBtn.addEventListener('click', function () {
        if (spamTestEmailInput) spamTestEmailInput.value = 'rosabel.edney@visibility-boost-seo.com';
        if (spamTestCompanyInput) spamTestCompanyInput.value = 'Online Marketing Agency';
        if (spamTestMessageInput) spamTestMessageInput.value = SAMPLE_SEO_SPAM_MESSAGE;
      });
    }

    if (spamTestRunBtn && spamTestResultEl) {
      spamTestRunBtn.addEventListener('click', function () {
        var msgVal = spamTestMessageInput ? spamTestMessageInput.value.trim() : '';
        if (!msgVal) {
          showToast('Paste a message or click "Load sample SEO pitch" first.', 'warning');
          return;
        }
        spamTestRunBtn.disabled = true;
        var origText = spamTestRunBtn.textContent;
        spamTestRunBtn.textContent = 'Checking…';

        apiFetch('/api/admin/settings/test-spam', {
          method: 'POST',
          body: {
            email: spamTestEmailInput ? spamTestEmailInput.value.trim() : 'sender@example.com',
            company: spamTestCompanyInput ? spamTestCompanyInput.value.trim() : 'Test Company',
            message: msgVal
          }
        })
          .then(function (data) {
            var r = data && data.result;
            if (!r) return;
            var reasonsStr = Array.isArray(r.reasons) && r.reasons.length > 0
              ? r.reasons.join(' · ')
              : 'No spam signals matched';
            spamTestResultEl.className = 'rounded-xl px-3.5 py-2.5 border text-xs ' +
              (r.isSpam ? 'bg-error/10 border-error/30 text-error' : 'bg-[#95eb4b]/15 border-[#95eb4b]/40 text-[#233927] dark:text-[#95eb4b]');
            spamTestResultEl.innerHTML =
              '<div class="flex flex-wrap items-center justify-between gap-2 font-semibold">' +
                '<span>' + (r.isSpam ? 'Quarantined as Spam' : 'Clean Lead (Allowed)') + '</span>' +
                '<span class="font-mono tabular-nums">Score ' + escapeHtml(String(r.score)) + '/100 (threshold ≥ ' + escapeHtml(String(r.threshold)) + ')</span>' +
              '</div>' +
              '<p class="text-[11px] opacity-85 mt-1">' + escapeHtml(reasonsStr) + '</p>';
          })
          .catch(function (err) {
            showToast(err.message || 'Spam test failed.', 'error');
          })
          .finally(function () {
            spamTestRunBtn.disabled = false;
            spamTestRunBtn.textContent = origText;
          });
      });
    }

    // Login Brute-Force & IP Lockout Form
    if (loginSecurityForm) {
      loginSecurityForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!saveLoginSecurityBtn) return;
        var origLabel = saveLoginSecurityBtn.textContent;
        saveLoginSecurityBtn.disabled = true;
        saveLoginSecurityBtn.textContent = 'Saving…';

        var payload = {
          loginMaxAttempts: loginMaxAttemptsInput ? Number(loginMaxAttemptsInput.value || 5) : 5,
          loginWindowMinutes: loginWindowInput ? Number(loginWindowInput.value || 15) : 15,
          loginBlockMinutes: loginBlockInput ? Number(loginBlockInput.value || 30) : 30
        };

        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (data) {
            if (data && data.settings) applySpamSettingsState(data.settings);
            showToast('Login brute-force IP lockout settings saved.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Could not save login lockout settings.', 'error');
          })
          .finally(function () {
            saveLoginSecurityBtn.disabled = false;
            saveLoginSecurityBtn.textContent = origLabel;
          });
      });
    }

    if (integrationsOpenAlertsBtn) {
      integrationsOpenAlertsBtn.addEventListener('click', function () {
        switchTab('alerts');
      });
    }

    // Primary Multi-Provider Webhook Form (Auto-detects Discord, Slack, Teams, Telegram, Custom JSON)
    if (webhookProviderSelect) {
      webhookProviderSelect.addEventListener('change', function () {
        syncPrimaryProviderFields();
        var chosen = webhookProviderSelect.value;
        if (chosen === 'discord' || chosen === 'slack' || chosen === 'teams' || chosen === 'telegram') {
          setCheckedPrimaryEvents(['lead.created', 'form.blocked', 'auth.login_failed', 'auth.ip_blocked', 'auth.login_success']);
        }
      });
    }

    if (webhookUrlInput) {
      webhookUrlInput.addEventListener('input', function () {
        var detected = detectProviderClient(webhookUrlInput.value);
        if (webhookProviderSelect && detected !== 'custom' && webhookProviderSelect.value !== detected) {
          webhookProviderSelect.value = detected;
          setCheckedPrimaryEvents(['lead.created', 'form.blocked', 'auth.login_failed', 'auth.ip_blocked', 'auth.login_success']);
        }
        updateWebhookBadges();
      });
    }

    if (webhookForm) {
      webhookForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!webhookUrlInput || !saveSettingsBtn) return;

        var rawUrl = webhookUrlInput.value.trim();
        var selectedProv = webhookProviderSelect ? webhookProviderSelect.value : 'auto';
        var payload = {
          webhookUrl: rawUrl,
          webhookProvider: selectedProv,
          webhookEvents: getCheckedPrimaryEvents(),
          webhookChatId: webhookChatIdInput ? webhookChatIdInput.value.trim() : ''
        };
        var secretVal = webhookSecretInput ? webhookSecretInput.value.trim() : '';
        if (secretVal.length > 0) {
          payload.webhookSecret = secretVal;
        } else if (clearSecretCheckbox && clearSecretCheckbox.checked) {
          payload.webhookSecret = '';
        }

        saveSettingsBtn.disabled = true;
        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (data) {
            if (data && data.settings) {
              applyAllSettings(data.settings);
            }
            if (webhookSecretInput) webhookSecretInput.value = '';
            if (clearSecretCheckbox) clearSecretCheckbox.checked = false;
            showToast('Primary webhook settings saved.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to save webhook settings.', 'error');
          })
          .finally(function () {
            saveSettingsBtn.disabled = false;
          });
      });
    }

    if (toggleSecretBtn && webhookSecretInput) {
      toggleSecretBtn.addEventListener('click', function () {
        var isHidden = webhookSecretInput.type === 'password';
        webhookSecretInput.type = isHidden ? 'text' : 'password';
        toggleSecretBtn.textContent = isHidden ? 'Hide' : 'Show';
      });
    }

    // Ad-hoc + saved test delivery (supports testing pasted Discord/Slack/Teams/Telegram URLs immediately!)
    if (testWebhookBtn && testFeedbackEl) {
      testWebhookBtn.addEventListener('click', function () {
        var currentUrl = webhookUrlInput ? webhookUrlInput.value.trim() : '';
        var currentProv = webhookProviderSelect ? webhookProviderSelect.value : 'auto';
        var currentChatId = webhookChatIdInput ? webhookChatIdInput.value.trim() : '';
        var currentSecret = webhookSecretInput ? webhookSecretInput.value.trim() : '';

        testWebhookBtn.disabled = true;
        testFeedbackEl.className = 'alert alert-soft text-sm';
        testFeedbackEl.setAttribute('role', 'status');
        testFeedbackEl.textContent = 'Sending test webhook payload…';

        var body = {};
        if (currentUrl) {
          body.url = currentUrl;
          body.provider = currentProv;
          if (currentChatId) body.chatId = currentChatId;
          if (currentSecret) body.secret = currentSecret;
        }

        apiFetch('/api/admin/settings/test-webhook', { method: 'POST', body: body })
          .then(function (data) {
            var r = data.result;
            if (r && r.ok) {
              testFeedbackEl.className = 'alert alert-soft alert-success text-sm';
              testFeedbackEl.textContent =
                r.message || ('Webhook test succeeded · HTTP ' + r.statusCode + ' · ' + r.latencyMs + 'ms');
            } else {
              testFeedbackEl.className = 'alert alert-soft alert-error text-sm';
              testFeedbackEl.setAttribute('role', 'alert');
              var codePart = r && r.statusCode !== null ? ('HTTP ' + r.statusCode + ' · ') : '';
              testFeedbackEl.textContent = 'Webhook test failed · ' + codePart + ((r && (r.error || r.message)) || 'Unknown error');
            }
          })
          .catch(function (err) {
            testFeedbackEl.className = 'alert alert-soft alert-error text-sm';
            testFeedbackEl.setAttribute('role', 'alert');
            testFeedbackEl.textContent = err.message || 'Webhook test failed.';
          })
          .finally(function () {
            testWebhookBtn.disabled = false;
          });
      });
    }

    // Additional Multi-Provider Webhook Channels CRUD
    function syncNewChannelProviderUi() {
      var prov = newChannelProviderSelect ? newChannelProviderSelect.value : 'auto';
      var eff = prov === 'auto' ? detectProviderClient(newChannelUrlInput ? newChannelUrlInput.value : '') : prov;
      if (newChannelChatIdWrap) newChannelChatIdWrap.classList.toggle('hidden', eff !== 'telegram');
    }

    if (newChannelProviderSelect) newChannelProviderSelect.addEventListener('change', syncNewChannelProviderUi);
    if (newChannelUrlInput) {
      newChannelUrlInput.addEventListener('input', function () {
        var det = detectProviderClient(newChannelUrlInput.value);
        if (newChannelProviderSelect && det !== 'custom' && newChannelProviderSelect.value === 'auto') {
          newChannelProviderSelect.value = det;
        }
        syncNewChannelProviderUi();
      });
    }

    if (addChannelForm) {
      addChannelForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!newChannelUrlInput || !addChannelBtn) return;
        var urlVal = newChannelUrlInput.value.trim();
        if (!urlVal) {
          showToast('Enter a webhook URL or Telegram bot token first.', 'warning');
          return;
        }
        var evs = [];
        addChannelForm.querySelectorAll('input[name="newChannelEvents"]:checked').forEach(function (cb) {
          if (cb.value) evs.push(cb.value);
        });
        var payload = {
          name: newChannelNameInput ? newChannelNameInput.value.trim() : '',
          provider: newChannelProviderSelect ? newChannelProviderSelect.value : 'auto',
          url: urlVal,
          chatId: newChannelChatIdInput ? newChannelChatIdInput.value.trim() : '',
          events: evs.length > 0 ? evs : ['lead.created', 'form.blocked', 'auth.login_failed', 'auth.ip_blocked', 'auth.login_success'],
          enabled: true
        };

        var origLabel = addChannelBtn.textContent;
        addChannelBtn.disabled = true;
        addChannelBtn.textContent = 'Adding…';

        apiFetch('/api/admin/webhooks', { method: 'POST', body: payload })
          .then(function (data) {
            if (data && data.channel) {
              state.webhookChannels.push(data.channel);
              renderWebhookChannelsList();
            }
            if (newChannelNameInput) newChannelNameInput.value = '';
            if (newChannelUrlInput) newChannelUrlInput.value = '';
            if (newChannelChatIdInput) newChannelChatIdInput.value = '';
            if (newChannelProviderSelect) newChannelProviderSelect.value = 'auto';
            syncNewChannelProviderUi();
            showToast('Webhook channel added cleanly.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Could not add webhook channel.', 'error');
          })
          .finally(function () {
            addChannelBtn.disabled = false;
            addChannelBtn.textContent = origLabel;
          });
      });
    }

    if (channelsListEl) {
      channelsListEl.addEventListener('click', function (event) {
        var testBtn = event.target.closest('[data-channel-test-btn]');
        if (testBtn) {
          var id = testBtn.getAttribute('data-channel-test-btn');
          if (!id) return;
          testBtn.disabled = true;
          var origTxt = testBtn.textContent;
          testBtn.textContent = 'Testing…';
          apiFetch('/api/admin/webhooks/' + encodeURIComponent(id) + '/test', { method: 'POST', body: {} })
            .then(function (data) {
              if (data && data.channel) {
                var idx = state.webhookChannels.findIndex(function (c) { return c.id === id; });
                if (idx !== -1) state.webhookChannels[idx] = data.channel;
                renderWebhookChannelsList();
              }
              var r = data && data.result;
              showToast((r && (r.message || r.error)) || 'Webhook tested.', r && r.ok ? 'success' : 'error');
            })
            .catch(function (err) {
              showToast(err.message || 'Webhook test failed.', 'error');
            })
            .finally(function () {
              testBtn.disabled = false;
              testBtn.textContent = origTxt;
            });
          return;
        }

        var toggleBtn = event.target.closest('[data-channel-toggle-btn]');
        if (toggleBtn) {
          var tId = toggleBtn.getAttribute('data-channel-toggle-btn');
          var currentlyOn = toggleBtn.getAttribute('data-channel-enabled') === '1';
          if (!tId) return;
          toggleBtn.disabled = true;
          apiFetch('/api/admin/webhooks/' + encodeURIComponent(tId), {
            method: 'PATCH',
            body: { enabled: !currentlyOn }
          })
            .then(function (data) {
              if (data && data.channel) {
                var idx = state.webhookChannels.findIndex(function (c) { return c.id === tId; });
                if (idx !== -1) state.webhookChannels[idx] = data.channel;
                renderWebhookChannelsList();
              }
              showToast(currentlyOn ? 'Webhook channel paused.' : 'Webhook channel enabled.', 'info');
            })
            .catch(function (err) {
              showToast(err.message || 'Could not update channel.', 'error');
              toggleBtn.disabled = false;
            });
          return;
        }

        var delBtn = event.target.closest('[data-channel-delete-btn]');
        if (delBtn) {
          var dId = delBtn.getAttribute('data-channel-delete-btn');
          if (!dId) return;
          openConfirmModal({
            title: 'Remove Webhook Channel',
            message: 'Stop delivering notifications to this webhook channel and remove it?',
            confirmLabel: 'Remove Channel',
            onConfirm: function () {
              apiFetch('/api/admin/webhooks/' + encodeURIComponent(dId), { method: 'DELETE' })
                .then(function () {
                  state.webhookChannels = state.webhookChannels.filter(function (c) { return c.id !== dId; });
                  renderWebhookChannelsList();
                  showToast('Webhook channel removed.', 'info');
                })
                .catch(function (err) {
                  showToast(err.message || 'Could not remove webhook channel.', 'error');
                });
            }
          });
        }
      });
    }

    updateWebhookBadges();
    applyGoogleSheetState(null);
    applySpamSettingsState(null);
    renderWebhookChannelsList();

    state.tabHandlers.integrations = function () {
      Promise.all([
        apiFetch('/api/admin/settings'),
        apiFetch('/api/admin/webhooks')
      ])
        .then(function (results) {
          if (results[0] && results[0].settings) applyAllSettings(results[0].settings);
          if (results[1] && Array.isArray(results[1].channels)) {
            state.webhookChannels = results[1].channels;
            renderWebhookChannelsList();
          }
        })
        .catch(function () {});
    };
  }

  // =========================================================================
  // 6. DEDICATED TRAFFIC INSPECTOR (#admin-tab-traffic)
  // =========================================================================

  var openTrafficForFingerprintFn = null;

  function initTrafficInspectorController() {
    var root = document.getElementById('admin-tab-traffic');
    if (!root) return;

    var refreshBtn = document.getElementById('traffic-refresh-btn');
    var exportBtn = document.getElementById('traffic-export-csv-btn');
    var rangePillsEl = document.getElementById('traffic-range-pills');
    var fromDateInput = document.getElementById('traffic-from-date');
    var toDateInput = document.getElementById('traffic-to-date');
    var searchInput = document.getElementById('traffic-search-input');
    var countrySelect = document.getElementById('traffic-country-filter');
    var verdictSelect = document.getElementById('traffic-verdict-filter');
    var deviceSelect = document.getElementById('traffic-device-filter');
    var platformSelect = document.getElementById('traffic-platform-filter');
    var jsSelect = document.getElementById('traffic-js-filter');
    var localeSelect = document.getElementById('traffic-locale-filter');
    var sortSelect = document.getElementById('traffic-sort-select');
    var browserSelect = document.getElementById('traffic-browser-filter');
    var osSelect = document.getElementById('traffic-os-filter');
    var resetBtn = document.getElementById('traffic-reset-filters-btn');
    var activeFilterHint = document.getElementById('traffic-active-filter-hint');
    var tbody = document.getElementById('traffic-inspector-tbody');
    var limitSelect = document.getElementById('traffic-limit-select');
    var prevBtn = document.getElementById('traffic-prev-page');
    var nextBtn = document.getElementById('traffic-next-page');
    var pageIndicator = document.getElementById('traffic-page-indicator');
    var pagSummary = document.getElementById('traffic-pagination-summary');

    var detailModal = document.getElementById('traffic-detail-modal');
    var detailTitle = document.getElementById('traffic-detail-title');
    var detailSubtitle = document.getElementById('traffic-detail-subtitle');
    var detailGrid = document.getElementById('traffic-detail-grid');
    var detailUa = document.getElementById('traffic-detail-ua');
    var detailSignals = document.getElementById('traffic-detail-signals');
    var detailFilterFpBtn = document.getElementById('traffic-detail-filter-fp-btn');

    var overviewOpenBtn = document.getElementById('overview-open-traffic-btn');
    if (overviewOpenBtn) {
      overviewOpenBtn.addEventListener('click', function () { switchTab('traffic'); });
    }

    var tf = {
      range: '30d',
      page: 1,
      totalPages: 1,
      limit: 25,
      searchTimer: null,
      activeDetailFp: ''
    };

    function syncRangePillsUi() {
      if (!rangePillsEl) return;
      var hasCustomDates = Boolean((fromDateInput && fromDateInput.value) || (toDateInput && toDateInput.value));
      rangePillsEl.querySelectorAll('[data-traffic-range]').forEach(function (btn) {
        var isActive = !hasCustomDates && btn.getAttribute('data-traffic-range') === tf.range;
        btn.className = 'btn btn-xs h-7 rounded-full border-0 px-3 ' +
          (isActive ? 'bg-[#95eb4b] text-[#0b120e] font-semibold' : 'btn-ghost text-base-content/70 font-medium');
      });
    }

    function buildTrafficParams(forExport) {
      var p = new URLSearchParams();
      if (tf.range) p.set('range', tf.range);
      if (fromDateInput && fromDateInput.value) p.set('from', fromDateInput.value);
      if (toDateInput && toDateInput.value) p.set('to', toDateInput.value);
      if (countrySelect && countrySelect.value) p.set('country', countrySelect.value);
      if (verdictSelect && verdictSelect.value) p.set('botCategory', verdictSelect.value);
      if (deviceSelect && deviceSelect.value) p.set('device', deviceSelect.value);
      if (platformSelect && platformSelect.value) p.set('platform', platformSelect.value);
      if (jsSelect && jsSelect.value) p.set('js', jsSelect.value);
      if (localeSelect && localeSelect.value) p.set('locale', localeSelect.value);
      if (browserSelect && browserSelect.value) p.set('browser', browserSelect.value);
      if (osSelect && osSelect.value) p.set('os', osSelect.value);
      if (sortSelect && sortSelect.value) p.set('sort', sortSelect.value);
      if (searchInput && searchInput.value.trim()) p.set('q', searchInput.value.trim());
      if (!forExport) {
        p.set('page', String(tf.page));
        p.set('limit', String(tf.limit));
      }
      return p.toString();
    }

    function syncTrafficExportHref() {
      if (exportBtn) {
        exportBtn.setAttribute('href', '/api/admin/analytics/traffic/export.csv?' + buildTrafficParams(true));
      }
      var activeCount = 0;
      if (fromDateInput && fromDateInput.value) activeCount++;
      if (toDateInput && toDateInput.value) activeCount++;
      if (countrySelect && countrySelect.value) activeCount++;
      if (verdictSelect && verdictSelect.value) activeCount++;
      if (deviceSelect && deviceSelect.value) activeCount++;
      if (platformSelect && platformSelect.value) activeCount++;
      if (jsSelect && jsSelect.value) activeCount++;
      if (localeSelect && localeSelect.value) activeCount++;
      if (browserSelect && browserSelect.value) activeCount++;
      if (osSelect && osSelect.value) activeCount++;
      if (searchInput && searchInput.value.trim()) activeCount++;
      if (activeFilterHint) {
        activeFilterHint.textContent = activeCount > 0 ? (activeCount + ' active filter' + (activeCount === 1 ? '' : 's')) : '';
        activeFilterHint.classList.toggle('hidden', activeCount === 0);
      }
    }

    function populateDynamicSelect(sel, defaultLabel, items, isCountry) {
      if (!sel || !Array.isArray(items)) return;
      var currentVal = sel.value;
      var html = '<option value="">' + escapeHtml(defaultLabel) + '</option>';
      items.forEach(function (item) {
        if (isCountry) {
          html += '<option value="' + escapeHtml(item.code) + '">' + escapeHtml(item.code + ' — ' + item.name + ' (' + item.count + ')') + '</option>';
        } else {
          html += '<option value="' + escapeHtml(item) + '">' + escapeHtml(item) + '</option>';
        }
      });
      if (isCountry) html += '<option value="UNKNOWN">Unknown region</option>';
      sel.innerHTML = html;
      if (currentVal) sel.value = currentVal;
    }

    function renderTrafficData(data) {
      if (!data) return;
      var visits = Array.isArray(data.visits) ? data.visits : [];
      var stats = data.stats || {};
      tf.page = Number(data.page || 1);
      tf.totalPages = Math.max(1, Number(data.totalPages || 1));

      state.trafficByVisitId.clear();
      visits.forEach(function (row) { state.trafficByVisitId.set(row.visitId, row); });

      var elTotal = document.getElementById('traffic-stat-total');
      var elBotsSub = document.getElementById('traffic-stat-bots-sub');
      var elFps = document.getElementById('traffic-stat-fps');
      var elHumanPct = document.getElementById('traffic-stat-human-pct');
      var elJsSub = document.getElementById('traffic-stat-js-sub');
      var elDwell = document.getElementById('traffic-stat-dwell');
      var elScrollSub = document.getElementById('traffic-stat-scroll-sub');

      if (elTotal) elTotal.textContent = formatNumber(stats.totalVisits || 0);
      if (elBotsSub) elBotsSub.textContent = formatNumber(stats.botVisits || 0) + ' automated / crawler hits';
      if (elFps) elFps.textContent = formatNumber(stats.uniqueFingerprints || 0);
      if (elHumanPct) elHumanPct.textContent = String(stats.humanPct || 0) + '%';
      if (elJsSub) elJsSub.textContent = String(stats.jsVerifiedPct || 0) + '% browser JS telemetry';
      if (elDwell) elDwell.textContent = formatDurationSec(stats.avgDurationSec || 0);
      if (elScrollSub) elScrollSub.textContent = String(stats.avgScrollPct || 0) + '% average scroll depth';

      if (data.facets) {
        populateDynamicSelect(countrySelect, 'All countries', data.facets.countries, true);
        populateDynamicSelect(platformSelect, 'All sources', data.facets.platforms, false);
        populateDynamicSelect(browserSelect, 'Any browser', data.facets.browsers, false);
        populateDynamicSelect(osSelect, 'Any OS', data.facets.operatingSystems, false);
      }

      if (pagSummary) {
        var startIdx = visits.length > 0 ? ((tf.page - 1) * tf.limit + 1) : 0;
        var endIdx = (tf.page - 1) * tf.limit + visits.length;
        pagSummary.textContent = 'Showing ' + startIdx + '–' + endIdx + ' of ' + formatNumber(data.total || 0) + ' visits';
      }
      if (pageIndicator) pageIndicator.textContent = tf.page + ' / ' + tf.totalPages;
      if (prevBtn) prevBtn.disabled = tf.page <= 1;
      if (nextBtn) nextBtn.disabled = tf.page >= tf.totalPages;

      if (!tbody) return;
      if (visits.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="7" class="text-center py-12 text-sm text-base-content/55">No visits match the selected filters. Adjust the date range or clear filters.</td></tr>';
        return;
      }

      tbody.innerHTML = visits.map(function (row) {
        var hwParts = [];
        if (row.screenRes) hwParts.push(row.screenRes);
        if (row.cpuCores) hwParts.push(row.cpuCores + 'c');
        if (row.deviceMemoryGb) hwParts.push(row.deviceMemoryGb + 'GB');
        var locTitle = row.countryCode
          ? (row.countryCode + (row.timezone ? ' · ' + row.timezone : ''))
          : (row.timezone || 'Unknown');
        var jsChip = row.jsVerified
          ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b] whitespace-nowrap shrink-0"><span class="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true"></span>JS verified</span>'
          : '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-base-content/8 text-base-content/65 whitespace-nowrap shrink-0">Server hit</span>';
        var sigLine = Array.isArray(row.botSignals) && row.botSignals.length > 0
          ? '<span class="font-mono text-[10px] text-base-content/50 truncate max-w-[120px]" title="' + escapeHtml(row.botSignals.join(', ')) + '">' + escapeHtml(row.botSignals[0]) + '</span>'
          : '';
        return (
          '<tr data-clickable-row data-traffic-visit-id="' + escapeHtml(row.visitId) + '">' +
            '<td>' +
              '<div class="flex items-center gap-2 min-w-[130px]">' +
                '<span class="dash-mini-icon shrink-0 ' + (row.deviceClass === 'bot' ? 'bg-error/12 text-error' : 'bg-base-content/6 text-base-content/75') + '" aria-hidden="true">' + deviceIconSvg(row.deviceClass) + '</span>' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<span class="font-mono text-xs font-semibold text-base-content tabular-nums">' + escapeHtml(row.fingerprintHash) + '</span>' +
                    '<span class="badge badge-xs border-0 font-mono uppercase ' + (row.locale === 'ar' ? 'bg-[#0f766e]/15 text-[#0f766e] dark:text-[#2dd4bf]' : 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b]') + '">' + escapeHtml(row.locale) + '</span>' +
                  '</div>' +
                  '<div class="text-[11px] text-base-content/55 tabular-nums mt-0.5 whitespace-nowrap">' + escapeHtml(formatDate(row.lastSeenAt, true)) + ' · <span class="uppercase text-[10px]">' + escapeHtml(row.deviceClass) + '</span></div>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[110px] max-w-[155px]">' +
                '<div class="flex items-center gap-1.5">' +
                  '<span class="text-base-content/55 shrink-0" aria-hidden="true">' + routeIconSvg(row.path) + '</span>' +
                  '<span class="font-mono text-xs font-medium text-base-content truncate" title="' + escapeHtml(row.path) + '">' + escapeHtml(row.path) + '</span>' +
                '</div>' +
                '<div class="flex items-center gap-1.5 mt-1 text-[11px] text-base-content/60">' +
                  '<span class="w-4 h-4 rounded-md inline-flex items-center justify-center bg-base-content/6 shrink-0" aria-hidden="true">' + platformIconSvg(row.platform) + '</span>' +
                  '<span class="truncate">' + escapeHtml(row.platform + (row.referrerHost ? (' · ' + row.referrerHost) : '')) + '</span>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="flex items-center gap-2 min-w-[108px]">' +
                '<span class="dash-mini-icon bg-base-content/6 shrink-0" aria-hidden="true">' + browserIconSvg(row.browser) + '</span>' +
                '<div class="min-w-0">' +
                  '<div class="text-xs font-medium text-base-content truncate">' + escapeHtml(row.browser + (row.browserVersion ? (' ' + row.browserVersion) : '')) + '</div>' +
                  '<div class="flex items-center gap-1 text-[11px] text-base-content/55 mt-0.5 truncate">' +
                    '<span class="w-3.5 h-3.5 inline-flex items-center justify-center opacity-75 shrink-0" aria-hidden="true">' + osIconSvg(row.os) + '</span>' +
                    '<span>' + escapeHtml(row.os + (row.osVersion ? (' ' + row.osVersion) : '')) + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[130px] max-w-[180px]">' +
                '<div class="flex items-center gap-1.5">' +
                  jsChip +
                  (hwParts.length > 0 ? '<span class="font-mono text-[11px] text-base-content/75 tabular-nums truncate">' + escapeHtml(hwParts.join(' · ')) + '</span>' : '') +
                '</div>' +
                '<div class="text-[11px] text-base-content/50 truncate mt-1" title="' + escapeHtml(row.webglRenderer || row.userAgent) + '">' + escapeHtml(row.webglRenderer || (row.jsVerified ? 'Standard browser context' : 'No client script executed')) + '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[110px] max-w-[155px]">' +
                '<div class="flex items-center gap-1.5 text-xs font-medium text-base-content">' +
                  (row.countryCode ? '<span class="shrink-0 inline-flex items-center" aria-hidden="true">' + countryFlagSvg(row.countryCode, row.countryName) + '</span>' : '') +
                  '<span class="truncate" title="' + escapeHtml(row.countryName) + '">' + escapeHtml(locTitle) + '</span>' +
                '</div>' +
                '<div class="text-[11px] text-base-content/55 tabular-nums mt-1">' +
                  (row.jsVerified ? (escapeHtml(formatDurationSec(row.durationSec)) + ' · ' + escapeHtml(String(row.maxScrollPct)) + '% scroll') : 'Direct request') +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td class="text-end">' +
              '<div class="inline-flex flex-col items-end gap-1">' +
                '<span class="badge badge-xs font-semibold ' + botBadgeClass(row.botCategory) + '">' + escapeHtml(botShortLabel(row.botCategory)) + '</span>' +
                (row.botScore > 0 ? riskMeterHtml(row.botScore) : '') +
                sigLine +
              '</div>' +
            '</td>' +
            '<td class="text-end">' +
              '<button type="button" data-traffic-inspect-btn="' + escapeHtml(row.visitId) + '" aria-label="Inspect visit ' + escapeHtml(row.fingerprintHash) + '" class="btn btn-ghost btn-xs btn-circle text-base-content/55 hover:text-base-content">' +
                '<svg class="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>' +
              '</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');
    }

    function openTrafficDetail(visitId) {
      var row = state.trafficByVisitId.get(visitId);
      if (!row || !detailModal) return;
      tf.activeDetailFp = row.fingerprintHash || '';
      if (detailTitle) detailTitle.textContent = row.fingerprintHash || 'Unknown';
      if (detailSubtitle) {
        detailSubtitle.textContent = formatDate(row.lastSeenAt, true) + ' · ' + row.path + ' (' + row.locale.toUpperCase() + ')';
      }
      if (detailGrid) {
        var kv = [
          ['Region & Timezone', (row.countryCode ? (row.countryName + ' (' + row.countryCode + ')') : 'Unknown') + (row.timezone ? ' · ' + row.timezone : '')],
          ['Source & Referrer', row.platform + (row.referrerHost ? (' · ' + row.referrerHost) : '') + (row.utmSource ? (' · utm=' + row.utmSource) : '')],
          ['Browser & Engine', row.browser + (row.browserVersion ? (' ' + row.browserVersion) : '')],
          ['OS & Device', row.os + (row.osVersion ? (' ' + row.osVersion) : '') + ' · ' + row.deviceClass],
          ['Display & Hardware', (row.screenRes || 'No JS') + (row.viewportRes ? (' (vp ' + row.viewportRes + ')') : '') + (row.cpuCores ? (' · ' + row.cpuCores + ' cores') : '') + (row.deviceMemoryGb ? (' · ' + row.deviceMemoryGb + ' GB') : '')],
          ['Engagement', row.jsVerified ? (formatDurationSec(row.durationSec) + ' dwell · ' + row.maxScrollPct + '% scroll · ' + row.interactionCount + ' interactions') : 'Server hit (JS telemetry not received)'],
          ['WebGL Renderer', row.webglRenderer || '—'],
          ['Canvas / Session Hash', (row.canvasHash || '—') + (row.sessionId ? (' · ' + row.sessionId.slice(0, 12)) : '')]
        ];
        detailGrid.innerHTML = kv.map(function (pair) {
          return (
            '<div class="rounded-xl bg-base-200/45 border border-base-content/8 p-3">' +
              '<span class="block text-[10px] font-semibold uppercase tracking-wider text-base-content/50">' + escapeHtml(pair[0]) + '</span>' +
              '<span class="block mt-0.5 text-xs font-medium text-base-content break-words">' + escapeHtml(pair[1]) + '</span>' +
            '</div>'
          );
        }).join('');
      }
      if (detailUa) detailUa.textContent = row.userAgent || '—';
      if (detailSignals) {
        var sigs = Array.isArray(row.botSignals) ? row.botSignals : [];
        detailSignals.innerHTML = sigs.length > 0
          ? sigs.map(function (s) { return '<span class="badge badge-xs badge-error badge-soft font-mono">' + escapeHtml(s) + '</span>'; }).join('')
          : '<span class="badge badge-xs bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0">No bot anomalies detected</span>';
      }
      if (detailFilterFpBtn) {
        detailFilterFpBtn.classList.toggle('hidden', !tf.activeDetailFp || tf.activeDetailFp === '—');
      }
      detailModal.showModal();
    }

    var trafficSkeleton = createSkeletonController({
      getTargets: function () {
        return Array.prototype.slice.call(document.querySelectorAll('[data-traffic-skeleton]'));
      },
      getStatusEl: function () { return document.getElementById('traffic-loading-status'); },
      message: 'Loading traffic inspector visits…',
      minDwellMs: 220
    });

    async function loadTraffic(resetPage) {
      if (resetPage) tf.page = 1;
      syncRangePillsUi();
      syncTrafficExportHref();
      var refreshIcon = document.querySelector('#traffic-refresh-btn svg');
      if (refreshIcon) refreshIcon.classList.add('animate-spin');
      try {
        await trafficSkeleton.run(
          function () {
            return apiFetch('/api/admin/analytics/traffic?' + buildTrafficParams(false));
          },
          function (res) {
            if (res && res.traffic) renderTrafficData(res.traffic);
          },
          'Updating traffic inspector visits…'
        );
      } catch (err) {
        showToast(err.message || 'Failed to load traffic inspector.', 'error');
      } finally {
        if (refreshIcon) refreshIcon.classList.remove('animate-spin');
      }
    }

    openTrafficForFingerprintFn = function (fpHash) {
      switchTab('traffic');
      if (searchInput) searchInput.value = fpHash || '';
      tf.range = 'all';
      if (fromDateInput) fromDateInput.value = '';
      if (toDateInput) toDateInput.value = '';
      loadTraffic(true);
    };

    if (rangePillsEl) {
      rangePillsEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-traffic-range]');
        if (!btn) return;
        tf.range = btn.getAttribute('data-traffic-range') || '30d';
        if (fromDateInput) fromDateInput.value = '';
        if (toDateInput) toDateInput.value = '';
        loadTraffic(true);
      });
    }

    [fromDateInput, toDateInput, countrySelect, verdictSelect, deviceSelect, platformSelect, jsSelect, localeSelect, sortSelect, browserSelect, osSelect].forEach(function (el) {
      if (el) el.addEventListener('change', function () { loadTraffic(true); });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(tf.searchTimer);
        tf.searchTimer = setTimeout(function () { loadTraffic(true); }, 250);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        tf.range = '30d';
        if (fromDateInput) fromDateInput.value = '';
        if (toDateInput) toDateInput.value = '';
        if (searchInput) searchInput.value = '';
        if (countrySelect) countrySelect.value = '';
        if (verdictSelect) verdictSelect.value = '';
        if (deviceSelect) deviceSelect.value = '';
        if (platformSelect) platformSelect.value = '';
        if (jsSelect) jsSelect.value = '';
        if (localeSelect) localeSelect.value = '';
        if (browserSelect) browserSelect.value = '';
        if (osSelect) osSelect.value = '';
        if (sortSelect) sortSelect.value = 'newest';
        loadTraffic(true);
      });
    }

    if (refreshBtn) refreshBtn.addEventListener('click', function () { loadTraffic(false); });
    if (limitSelect) {
      limitSelect.addEventListener('change', function () {
        tf.limit = Number(limitSelect.value || 25);
        loadTraffic(true);
      });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { if (tf.page > 1) { tf.page -= 1; loadTraffic(false); } });
    if (nextBtn) nextBtn.addEventListener('click', function () { if (tf.page < tf.totalPages) { tf.page += 1; loadTraffic(false); } });

    if (tbody) {
      tbody.addEventListener('click', function (event) {
        var tr = event.target.closest('tr[data-traffic-visit-id]');
        if (!tr) return;
        openTrafficDetail(tr.getAttribute('data-traffic-visit-id'));
      });
    }

    if (detailFilterFpBtn) {
      detailFilterFpBtn.addEventListener('click', function () {
        if (detailModal) detailModal.close();
        if (tf.activeDetailFp && searchInput) {
          searchInput.value = tf.activeDetailFp;
          loadTraffic(true);
        }
      });
    }

    state.tabHandlers.traffic = function () {
      loadTraffic(false);
    };

    // Hydrate visit map from SSR bootstrap
    var boot = readBootstrapData();
    if (boot && boot.traffic && Array.isArray(boot.traffic.visits)) {
      boot.traffic.visits.forEach(function (v) { state.trafficByVisitId.set(v.visitId, v); });
    }
  }

  // =========================================================================
  // 7. DEDICATED SECURITY ALERTS & IP LOCKOUT TAB (#admin-tab-alerts)
  // =========================================================================

  function initSecurityAlertsController() {
    var root = document.getElementById('admin-tab-alerts');
    if (!root) return;

    var refreshBtn = document.getElementById('alerts-refresh-btn');
    var openIntegrationsBtn = document.getElementById('alerts-open-integrations-btn');
    var blockedIpsList = document.getElementById('alerts-blocked-ips-list');
    var blockedIpsBadge = document.getElementById('alerts-blocked-ips-badge');
    var blockIpForm = document.getElementById('alerts-block-ip-form');
    var blockIpInput = document.getElementById('alerts-block-ip-input');
    var blockDurationSelect = document.getElementById('alerts-block-duration-select');
    var blockReasonInput = document.getElementById('alerts-block-reason-input');
    var blockIpBtn = document.getElementById('alerts-block-ip-btn');

    var typePillsEl = document.getElementById('alerts-type-pills');
    var rangeSelect = document.getElementById('alerts-range-select');
    var countrySelect = document.getElementById('alerts-country-filter');
    var searchInput = document.getElementById('alerts-search-input');
    var fromDateInput = document.getElementById('alerts-from-date');
    var toDateInput = document.getElementById('alerts-to-date');
    var tbody = document.getElementById('alerts-tbody');
    var pagSummary = document.getElementById('alerts-pagination-summary');
    var prevBtn = document.getElementById('alerts-prev-page');
    var nextBtn = document.getElementById('alerts-next-page');
    var pageIndicator = document.getElementById('alerts-page-indicator');

    var af = {
      eventType: '',
      page: 1,
      totalPages: 1,
      limit: 25,
      searchTimer: null
    };

    function fmtRemainingSec(secLeft) {
      if (secLeft === null || secLeft === undefined) return 'Permanent';
      var m = Math.max(1, Math.ceil(secLeft / 60));
      if (m < 60) return m + 'm left';
      var h = Math.floor(m / 60);
      var remM = m % 60;
      return h + 'h ' + (remM > 0 ? remM + 'm ' : '') + 'left';
    }

    function alertBadgeSpec(t) {
      if (t === 'ip_blocked') return { label: 'IP Blocked', cls: 'badge-error font-semibold' };
      if (t === 'login_failed') return { label: 'Failed Login', cls: 'badge-error badge-soft font-semibold' };
      if (t === 'form_blocked') return { label: 'Blocked Form', cls: 'badge-warning badge-soft font-semibold' };
      if (t === 'login_success') return { label: 'Admin Sign-In', cls: 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0 font-semibold' };
      return { label: 'IP Unblocked', cls: 'badge-info badge-soft font-semibold' };
    }

    function updateNavAlertsBadges(counts) {
      if (!counts) return;
      var warnTotal = Number(counts.activeIpBlocks || 0) + Number(counts.loginFailed || 0) + Number(counts.formBlocked || 0);
      var deskBadge = document.getElementById('admin-nav-alerts-count');
      var mobBadge = document.getElementById('admin-mobile-alerts-count');
      if (deskBadge) {
        deskBadge.textContent = String(warnTotal);
        deskBadge.className = 'badge badge-xs border-0 font-bold tabular-nums ' + (warnTotal > 0 ? 'bg-error/15 text-error' : 'hidden');
      }
      if (mobBadge) {
        mobBadge.textContent = String(warnTotal);
        mobBadge.classList.toggle('hidden', warnTotal <= 0);
      }
    }

    function renderAlertsData(sec) {
      if (!sec) return;
      var alerts = Array.isArray(sec.alerts) ? sec.alerts : [];
      var blockedIps = Array.isArray(sec.blockedIps) ? sec.blockedIps : [];
      var counts = sec.counts || {};
      af.page = Number(sec.page || 1);
      af.totalPages = Math.max(1, Number(sec.totalPages || 1));

      updateNavAlertsBadges(counts);

      var statForms = document.getElementById('alerts-stat-forms');
      var statFailed = document.getElementById('alerts-stat-failed');
      var statBlocks = document.getElementById('alerts-stat-blocks');
      var statSuccess = document.getElementById('alerts-stat-success');
      if (statForms) statForms.textContent = formatNumber(counts.formBlocked || 0);
      if (statFailed) statFailed.textContent = formatNumber(counts.loginFailed || 0);
      if (statBlocks) statBlocks.textContent = formatNumber(counts.activeIpBlocks || 0);
      if (statSuccess) statSuccess.textContent = formatNumber(counts.loginSuccess || 0);

      if (blockedIpsBadge) {
        blockedIpsBadge.textContent = String(blockedIps.length);
        blockedIpsBadge.className = 'badge badge-xs font-mono tabular-nums ' + (blockedIps.length > 0 ? 'badge-error' : 'badge-ghost');
      }

      if (blockedIpsList) {
        if (blockedIps.length === 0) {
          blockedIpsList.innerHTML =
            '<div class="rounded-xl border border-dashed border-base-content/12 px-4 py-3 text-xs text-base-content/55">' +
              'No IPs are currently blocked. Repeated failed login attempts automatically trigger a temporary IP lockout and webhook warning.' +
            '</div>';
        } else {
          blockedIpsList.innerHTML = blockedIps.map(function (b) {
            return (
              '<div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/25 bg-error/6 px-4 py-3 text-xs">' +
                '<div class="flex flex-wrap items-center gap-2.5 min-w-0">' +
                  (b.countryCode ? '<span aria-hidden="true">' + countryFlagSvg(b.countryCode, b.countryName) + '</span>' : '') +
                  '<span class="font-mono font-semibold text-base-content">' + escapeHtml(b.ip) + '</span>' +
                  '<span class="badge badge-xs badge-error font-semibold">' + escapeHtml(fmtRemainingSec(b.remainingSec)) + '</span>' +
                  '<span class="badge badge-xs badge-ghost font-mono">' + escapeHtml(b.source === 'manual' ? 'Manual' : ('Auto · ' + b.failedAttempts + ' fails')) + '</span>' +
                  '<span class="text-base-content/70 truncate max-w-[360px]">' + escapeHtml(b.reason) + '</span>' +
                '</div>' +
                '<button type="button" data-unblock-ip="' + escapeHtml(b.ip) + '" class="btn btn-xs rounded-full bg-base-100 border border-base-content/15 hover:border-[#95eb4b] text-base-content font-semibold shrink-0">Unblock IP</button>' +
              '</div>'
            );
          }).join('');
        }
      }

      if (countrySelect && sec.facets && Array.isArray(sec.facets.countries)) {
        var curC = countrySelect.value;
        countrySelect.innerHTML = '<option value="">All countries</option>' +
          sec.facets.countries.map(function (c) {
            return '<option value="' + escapeHtml(c.code) + '">' + escapeHtml(c.code + ' — ' + c.name + ' (' + c.count + ')') + '</option>';
          }).join('');
        if (curC) countrySelect.value = curC;
      }

      if (pagSummary) {
        var startIdx = alerts.length > 0 ? ((af.page - 1) * af.limit + 1) : 0;
        var endIdx = (af.page - 1) * af.limit + alerts.length;
        pagSummary.textContent = 'Showing ' + startIdx + '–' + endIdx + ' of ' + formatNumber(sec.total || 0) + ' events';
      }
      if (pageIndicator) pageIndicator.textContent = af.page + ' / ' + af.totalPages;
      if (prevBtn) prevBtn.disabled = af.page <= 1;
      if (nextBtn) nextBtn.disabled = af.page >= af.totalPages;

      var blockedMap = {};
      blockedIps.forEach(function (b) { blockedMap[b.ip] = true; });

      if (!tbody) return;
      if (alerts.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="6" class="text-center py-12 text-sm text-base-content/55">No security alerts match the current filters.</td></tr>';
        return;
      }

      tbody.innerHTML = alerts.map(function (al) {
        var spec = alertBadgeSpec(al.eventType);
        var isBlocked = Boolean(blockedMap[al.ip]);
        var detailText = Array.isArray(al.reasons) && al.reasons.length > 0 ? al.reasons[0] : al.summary;
        var actionIpBtn = (al.ip && al.ip !== 'unknown')
          ? (isBlocked
              ? '<button type="button" data-unblock-ip="' + escapeHtml(al.ip) + '" class="btn btn-xs h-7 rounded-full bg-[#95eb4b]/20 border border-[#95eb4b]/45 text-[#233927] dark:text-[#95eb4b] font-semibold text-[11px]">Unblock</button>'
              : '<button type="button" data-quick-block-ip="' + escapeHtml(al.ip) + '" class="btn btn-xs h-7 btn-ghost rounded-full border border-error/25 text-error/85 hover:bg-error/10 text-[11px]">Block IP</button>')
          : '';
        var traceBtn = al.fingerprintHash
          ? '<button type="button" data-alert-trace-fp="' + escapeHtml(al.fingerprintHash) + '" class="btn btn-xs h-7 btn-ghost rounded-full border border-base-content/15 text-[11px]" title="Inspect fingerprint in Traffic Inspector">Trace FP</button>'
          : '';
        return (
          '<tr data-alert-id="' + escapeHtml(al.id) + '">' +
            '<td>' +
              '<div class="space-y-1 min-w-[120px]">' +
                '<div class="flex flex-wrap items-center gap-1">' +
                  '<span class="badge badge-xs ' + spec.cls + '">' + escapeHtml(spec.label) + '</span>' +
                  (al.webhookNotified ? '<span class="badge badge-xs badge-ghost text-[10px]" title="Delivered to webhook">Notified</span>' : '') +
                '</div>' +
                '<div class="text-[11px] text-base-content/55 tabular-nums whitespace-nowrap">' + escapeHtml(formatDate(al.createdAt, true)) + '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[120px] max-w-[175px]">' +
                '<div class="text-xs font-semibold text-base-content truncate" title="' + escapeHtml(al.actor) + '">' + escapeHtml(al.actor || '—') + '</div>' +
                '<div class="font-mono text-[11px] text-base-content/55 truncate mt-0.5">' + escapeHtml(al.targetPath) + '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[125px] max-w-[165px]">' +
                '<div class="flex items-center gap-1.5 font-mono text-xs font-semibold text-base-content">' +
                  (al.countryCode ? '<span class="shrink-0" aria-hidden="true">' + countryFlagSvg(al.countryCode, al.countryName) + '</span>' : '') +
                  '<span class="truncate">' + escapeHtml(al.ip) + '</span>' +
                '</div>' +
                '<div class="text-[11px] text-base-content/55 truncate mt-0.5">' + escapeHtml((al.countryCode ? al.countryName : 'Unknown region') + (al.timezone ? (' · ' + al.timezone) : '')) + '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="flex items-center gap-2 min-w-[140px] max-w-[185px]">' +
                '<span class="dash-mini-icon bg-base-content/6 shrink-0" aria-hidden="true">' + browserIconSvg(al.browser) + '</span>' +
                '<div class="min-w-0">' +
                  '<div class="font-mono text-xs font-semibold text-base-content tabular-nums truncate">' + escapeHtml(al.fingerprintHash || '—') + '</div>' +
                  '<div class="text-[11px] text-base-content/55 truncate mt-0.5">' + escapeHtml(al.browser + ' · ' + al.os + (al.screenRes ? (' · ' + al.screenRes) : '')) + '</div>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td>' +
              '<div class="min-w-[145px] max-w-[220px] space-y-1">' +
                (al.riskScore > 0 ? '<div>' + riskMeterHtml(al.riskScore) + '</div>' : '') +
                '<p class="text-xs text-base-content/80 line-clamp-2" title="' + escapeHtml(al.summary) + '">' + escapeHtml(detailText) + '</p>' +
              '</div>' +
            '</td>' +
            '<td class="text-end whitespace-nowrap">' +
              '<div class="inline-flex items-center justify-end gap-1.5">' + traceBtn + actionIpBtn + '</div>' +
            '</td>' +
          '</tr>'
        );
      }).join('');
    }

    var alertsSkeleton = createSkeletonController({
      getTargets: function () {
        return Array.prototype.slice.call(document.querySelectorAll('[data-alerts-skeleton]'));
      },
      getStatusEl: function () { return document.getElementById('alerts-loading-status'); },
      message: 'Loading security alerts…',
      minDwellMs: 220
    });

    async function loadAlerts(resetPage) {
      if (resetPage) af.page = 1;
      var p = new URLSearchParams();
      if (af.eventType) p.set('eventType', af.eventType);
      if (rangeSelect && rangeSelect.value) p.set('range', rangeSelect.value);
      if (countrySelect && countrySelect.value) p.set('country', countrySelect.value);
      if (fromDateInput && fromDateInput.value) p.set('from', fromDateInput.value);
      if (toDateInput && toDateInput.value) p.set('to', toDateInput.value);
      if (searchInput && searchInput.value.trim()) p.set('q', searchInput.value.trim());
      p.set('page', String(af.page));
      p.set('limit', String(af.limit));

      var refreshIcon = document.querySelector('#alerts-refresh-btn svg');
      if (refreshIcon) refreshIcon.classList.add('animate-spin');
      try {
        await alertsSkeleton.run(
          function () {
            return apiFetch('/api/admin/security/alerts?' + p.toString());
          },
          function (data) {
            if (data && data.security) renderAlertsData(data.security);
          },
          'Updating security alerts…'
        );
      } catch (err) {
        showToast(err.message || 'Failed to load security alerts.', 'error');
      } finally {
        if (refreshIcon) refreshIcon.classList.remove('animate-spin');
      }
    }

    function executeBlockIp(ip, durationMinutes, reason) {
      apiFetch('/api/admin/security/blocked-ips', {
        method: 'POST',
        body: { ip: ip, durationMinutes: durationMinutes || null, reason: reason || '' }
      })
        .then(function () {
          showToast('Blocked IP ' + ip + '.', 'warning');
          if (blockIpInput) blockIpInput.value = '';
          if (blockReasonInput) blockReasonInput.value = '';
          loadAlerts(false);
        })
        .catch(function (err) {
          showToast(err.message || 'Could not block IP.', 'error');
        });
    }

    function executeUnblockIp(ip) {
      apiFetch('/api/admin/security/blocked-ips/' + encodeURIComponent(ip), { method: 'DELETE' })
        .then(function () {
          showToast('Unblocked IP ' + ip + '.', 'success');
          loadAlerts(false);
        })
        .catch(function (err) {
          showToast(err.message || 'Could not unblock IP.', 'error');
        });
    }

    if (openIntegrationsBtn) {
      openIntegrationsBtn.addEventListener('click', function () { switchTab('integrations'); });
    }
    if (refreshBtn) refreshBtn.addEventListener('click', function () { loadAlerts(false); });

    if (blockIpForm) {
      blockIpForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var ip = blockIpInput ? blockIpInput.value.trim() : '';
        if (!ip) return;
        var durVal = blockDurationSelect ? Number(blockDurationSelect.value || 0) : 30;
        var reason = blockReasonInput ? blockReasonInput.value.trim() : '';
        if (state.currentClientIp && ip === state.currentClientIp) {
          openConfirmModal({
            title: 'Block Your Own Current IP?',
            message: 'Warning: ' + ip + ' is your current IP address. Blocking it will prevent you from signing back in until unblocked.',
            confirmLabel: 'Block Anyway',
            onConfirm: function () { executeBlockIp(ip, durVal > 0 ? durVal : null, reason); }
          });
          return;
        }
        if (blockIpBtn) blockIpBtn.disabled = true;
        apiFetch('/api/admin/security/blocked-ips', {
          method: 'POST',
          body: { ip: ip, durationMinutes: durVal > 0 ? durVal : null, reason: reason }
        })
          .then(function () {
            showToast('Blocked IP ' + ip + '.', 'warning');
            if (blockIpInput) blockIpInput.value = '';
            if (blockReasonInput) blockReasonInput.value = '';
            loadAlerts(false);
          })
          .catch(function (err) {
            showToast(err.message || 'Could not block IP.', 'error');
          })
          .finally(function () {
            if (blockIpBtn) blockIpBtn.disabled = false;
          });
      });
    }

    if (typePillsEl) {
      typePillsEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-alert-type-pill]');
        if (!btn) return;
        af.eventType = btn.getAttribute('data-alert-type-pill') || '';
        typePillsEl.querySelectorAll('[data-alert-type-pill]').forEach(function (el) {
          var active = (el.getAttribute('data-alert-type-pill') || '') === af.eventType;
          el.className = 'btn btn-xs sm:btn-sm h-8 rounded-full border-0 px-3.5 ' +
            (active ? 'bg-[#95eb4b] text-[#0b120e] font-semibold' : 'btn-ghost text-base-content/70 font-medium');
        });
        loadAlerts(true);
      });
    }

    [rangeSelect, countrySelect, fromDateInput, toDateInput].forEach(function (el) {
      if (el) el.addEventListener('change', function () { loadAlerts(true); });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(af.searchTimer);
        af.searchTimer = setTimeout(function () { loadAlerts(true); }, 250);
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { if (af.page > 1) { af.page -= 1; loadAlerts(false); } });
    if (nextBtn) nextBtn.addEventListener('click', function () { if (af.page < af.totalPages) { af.page += 1; loadAlerts(false); } });

    root.addEventListener('click', function (event) {
      var unblockBtn = event.target.closest('[data-unblock-ip]');
      if (unblockBtn) {
        var uIp = unblockBtn.getAttribute('data-unblock-ip');
        if (uIp) executeUnblockIp(uIp);
        return;
      }

      var quickBlockBtn = event.target.closest('[data-quick-block-ip]');
      if (quickBlockBtn) {
        var bIp = quickBlockBtn.getAttribute('data-quick-block-ip');
        if (!bIp) return;
        openConfirmModal({
          title: 'Block IP Address (' + bIp + ')',
          message: 'Block ' + bIp + ' for 24 hours? Admin login attempts from this IP will be rejected with HTTP 429 and contact forms auto-quarantined.',
          confirmLabel: 'Block IP (24h)',
          onConfirm: function () { executeBlockIp(bIp, 1440, 'Blocked from Security Alerts'); }
        });
        return;
      }

      var traceBtn = event.target.closest('[data-alert-trace-fp]');
      if (traceBtn) {
        var fp = traceBtn.getAttribute('data-alert-trace-fp');
        if (fp && typeof openTrafficForFingerprintFn === 'function') {
          openTrafficForFingerprintFn(fp);
        }
      }
    });

    state.tabHandlers.alerts = function () {
      loadAlerts(false);
    };
  }

  // Fallback for <dialog closedby="any"> on browsers without native closedBy (Modern Web Guidance)
  function initDialogLightDismissFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    function isOutside(e, dialog) {
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    }
    document.querySelectorAll('dialog[closedby="any"]').forEach(function (dialog) {
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (e) { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', function (e) { if (pressedOutside && isOutside(e, dialog)) dialog.close(); });
    });
  }

  // =========================================================================
  // BOOTSTRAP & SESSION INIT
  // =========================================================================

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('admin-nav')) return;

    var bootstrap = readBootstrapData();
    var metaCsrf = document.querySelector('meta[name="csrf-token"]');
    syncCsrfToken((bootstrap && bootstrap.csrfToken) || (metaCsrf ? metaCsrf.getAttribute('content') : ''));

    if (bootstrap) {
      if (typeof bootstrap.adminBasePath === 'string' && bootstrap.adminBasePath) {
        state.adminBasePath = bootstrap.adminBasePath;
      }
      if (typeof bootstrap.currentClientIp === 'string') {
        state.currentClientIp = bootstrap.currentClientIp;
      }
      if (Array.isArray(bootstrap.sections)) setSectionsSnapshot(bootstrap.sections);
      if (Array.isArray(bootstrap.builtinImages)) state.builtinImages = bootstrap.builtinImages;
      if (Array.isArray(bootstrap.posts)) syncPostsState(bootstrap.posts);
      if (Array.isArray(bootstrap.leads)) {
        state.leads = bootstrap.leads;
        bootstrap.leads.forEach(function (l) { state.leadsById.set(l.id, l); });
      }
      if (Array.isArray(bootstrap.webhookChannels)) {
        state.webhookChannels = bootstrap.webhookChannels;
      }
      if (bootstrap.settings) {
        state.savedWebhookUrl = bootstrap.settings.webhookUrl || '';
        state.webhookSecretSet = Boolean(bootstrap.settings.webhookSecretSet);
        state.webhookProvider = bootstrap.settings.webhookProvider || 'custom';
        state.webhookEvents = Array.isArray(bootstrap.settings.webhookEvents) ? bootstrap.settings.webhookEvents : ['lead.created'];
        state.webhookChatId = bootstrap.settings.webhookChatId || '';
        state.savedGoogleSheetUrl = bootstrap.settings.googleSheetUrl || '';
        state.savedGoogleSheetId = bootstrap.settings.googleSheetId || '';
        state.savedGoogleSheetTab = bootstrap.settings.googleSheetTab || '';
        state.savedGoogleSheetTitle = bootstrap.settings.googleSheetTitle || '';
        state.googleSaEmail = bootstrap.settings.googleServiceAccountEmail || '';
        state.googleSaConfigured = Boolean(bootstrap.settings.googleServiceAccountConfigured);
        state.googleSaSource = bootstrap.settings.googleServiceAccountSource || 'none';
        state.spamSensitivity = bootstrap.settings.spamSensitivity || 'balanced';
        state.spamBlockedKeywords = bootstrap.settings.spamBlockedKeywords || '';
        state.spamBlockedDomains = bootstrap.settings.spamBlockedDomains || '';
        state.spamAllowedDomains = bootstrap.settings.spamAllowedDomains || '';
        if (typeof bootstrap.settings.loginMaxAttempts === 'number') state.loginMaxAttempts = bootstrap.settings.loginMaxAttempts;
        if (typeof bootstrap.settings.loginWindowMinutes === 'number') state.loginWindowMinutes = bootstrap.settings.loginWindowMinutes;
        if (typeof bootstrap.settings.loginBlockMinutes === 'number') state.loginBlockMinutes = bootstrap.settings.loginBlockMinutes;
        populateTrackingForm(bootstrap.settings);
      }
      if (bootstrap.analytics) {
        renderAnalytics(bootstrap.analytics);
      }
    }

    initThemeToggle();
    initSharedModals();
    initDialogLightDismissFallback();
    initAnalyticsAndTracking();
    initTrafficInspectorController();
    initSecurityAlertsController();
    initContentAndMedia();
    initBlogManager();
    initInboxController();
    initIntegrationsController();

    state.tabHandlers.analytics = function () {
      loadAnalytics().catch(function () {});
    };

    initTabs();
    if (state.activeTab !== 'analytics') {
      analyticsSkeleton.setBusy(false);
    }

    apiFetch('/api/admin/session')
      .then(function (res) {
        if (res && res.csrfToken) syncCsrfToken(res.csrfToken);
        if (res && res.user && res.user.username) {
          state.user = res.user;
          var userLabel = document.getElementById('admin-user-label');
          if (userLabel) userLabel.textContent = res.user.username;
        }
      })
      .catch(function () {});
  });
})();
