(function () {
  'use strict';

  var ALLOWED_TABS = ['analytics', 'content', 'blog', 'inbox'];
  var TAB_TITLES = {
    analytics: 'Overview & Analytics',
    content: 'Site copy',
    blog: 'Journal',
    inbox: 'Lead inbox'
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
    savedGoogleSheetUrl: '',
    savedGoogleSheetId: '',
    savedGoogleSheetTab: '',
    savedGoogleSheetTitle: '',
    googleSaEmail: '',
    googleSaConfigured: false,
    googleSaSource: 'none',
    googleSaEditorOpen: false,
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

  function botBadgeClass(cat) {
    if (cat === 'suspected_bot') return 'badge-error badge-soft';
    if (cat === 'ai_crawler') return 'badge-warning badge-soft';
    if (cat === 'verified_crawler') return 'badge-info badge-soft';
    return 'bg-[#95eb4b]/20 text-[#233927] dark:text-[#95eb4b] border-0';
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

  function makeArchiveItemBtnHtml(itemKey, itemLabel, extraClass) {
    return (
      '<button type="button" data-archive-item="' + escapeHtml(itemKey) + '" data-archive-label="' + escapeHtml(itemLabel) + '" ' +
        'aria-label="Archive ' + escapeHtml(itemLabel) + '" title="Archive from view" ' +
        'class="btn btn-ghost btn-xs btn-circle text-base-content/40 hover:text-error ' + (extraClass || '') + '">' +
        '<svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>' +
      '</button>'
    );
  }

  function renderShareBars(container, items, nameKey, emptyMsg, barClass) {
    if (!container) return;
    if (!Array.isArray(items) || items.length === 0) {
      container.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">' + escapeHtml(emptyMsg) + '</p>';
      return;
    }
    container.innerHTML = items.map(function (item) {
      var label = item[nameKey] || 'Unknown';
      var pctVal = Math.max(4, Number(item.sharePct || 0));
      return (
        '<div class="space-y-1.5">' +
          '<div class="flex items-center justify-between text-xs gap-2">' +
            '<span class="font-medium text-base-content truncate">' + escapeHtml(label) + '</span>' +
            '<span class="tabular-nums text-base-content/70 shrink-0">' + escapeHtml(formatNumber(item.visits)) + ' · <strong class="text-base-content">' + escapeHtml(String(item.sharePct)) + '%</strong></span>' +
          '</div>' +
          '<div class="h-1.5 w-full rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
            '<div class="h-full rounded-full ' + barClass + '" style="width:' + pctVal + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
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

    if (totalViewsEl) totalViewsEl.textContent = formatNumber(data.totals.pageviews);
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
    if (humanViewsEl) humanViewsEl.textContent = formatNumber(data.totals.humanViews);
    if (suspectedBotsEl) suspectedBotsEl.textContent = formatNumber(data.totals.suspectedBots);
    if (botRateDescEl) botRateDescEl.textContent = String(Number(data.totals.botRatePct || 0)) + '% automated share';
    if (crawlersCountEl) crawlersCountEl.textContent = formatNumber(verifiedCrawlers + aiCrawlers);
    if (crawlersDescEl) crawlersDescEl.textContent = formatNumber(verifiedCrawlers) + ' search · ' + formatNumber(aiCrawlers) + ' AI';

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
        if (dailyDetailEl) dailyDetailEl.textContent = '';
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
          col.className = 'flex-1 min-w-[26px] sm:min-w-[16px] h-full flex flex-col justify-end items-center gap-1.5 group cursor-pointer focus:outline-none';
          col.title = detailStr;

          var barTrack = document.createElement('div');
          barTrack.className = 'w-full max-w-[32px] flex-1 flex items-end';

          var barStack = document.createElement('div');
          barStack.className = 'w-full rounded-t-md overflow-hidden flex flex-col justify-end transition-opacity group-hover:opacity-80 group-focus:ring-2 group-focus:ring-[#95eb4b]';
          barStack.style.height = totalH + '%';

          if (arShare > 0) {
            var arSeg = document.createElement('div');
            arSeg.className = 'w-full bg-base-content/30';
            arSeg.style.height = arShare + '%';
            barStack.appendChild(arSeg);
          }
          if (enShare > 0) {
            var enSeg = document.createElement('div');
            enSeg.className = 'w-full bg-[#95eb4b]';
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

    renderShareBars(platformsEl, data.topPlatforms, 'platform', 'No platform visits recorded yet.', 'bg-[#95eb4b]');
    renderShareBars(browsersEl, data.topBrowsers, 'browser', 'No browser agents recorded yet.', 'bg-[#95eb4b]/85');
    renderShareBars(osEl, data.topOperatingSystems, 'os', 'No OS signals recorded yet.', 'bg-[#95eb4b]/75');

    if (botBreakdownEl) {
      var bots = Array.isArray(data.botBreakdown) ? data.botBreakdown : [];
      if (bots.length === 0) {
        botBreakdownEl.innerHTML = '<p class="text-xs text-base-content/55 py-6 text-center">No traffic classification recorded yet.</p>';
      } else {
        botBreakdownEl.innerHTML = bots.map(function (b) {
          var barCol = b.category === 'human' ? 'bg-[#95eb4b]' : (b.category === 'suspected_bot' ? 'bg-error' : 'bg-warning');
          return (
            '<div class="p-3 rounded-xl bg-base-100 border border-base-content/10 space-y-2">' +
              '<div class="flex items-center justify-between gap-2 text-xs">' +
                '<span class="badge badge-xs font-medium ' + botBadgeClass(b.category) + '">' + escapeHtml(b.label) + '</span>' +
                '<span class="tabular-nums text-base-content/75">' + escapeHtml(formatNumber(b.visits)) + ' (' + escapeHtml(String(b.sharePct)) + '%)</span>' +
              '</div>' +
              '<div class="h-1.5 w-full rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
                '<div class="h-full rounded-full ' + barCol + '" style="width:' + Math.max(4, Number(b.sharePct || 0)) + '%"></div>' +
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
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/8 bg-base-100 p-3 md:p-0 hover:bg-base-200/40 text-xs">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 font-medium text-base-content">' +
                '<div class="flex items-center justify-between gap-2 md:block">' +
                  '<span class="break-words">' + escapeHtml(ag.agent) + '</span>' +
                  makeArchiveItemBtnHtml(key, lbl, 'md:hidden shrink-0') +
                '</div>' +
                '<div class="flex items-center justify-between gap-2 mt-2 md:hidden">' +
                  '<span class="badge badge-xs font-medium ' + botBadgeClass(ag.category) + '">' + escapeHtml(botShortLabel(ag.category)) + '</span>' +
                  '<span class="tabular-nums text-base-content/75"><strong>' + escapeHtml(formatNumber(ag.visits)) + '</strong> visits · <span class="font-mono">' + escapeHtml(String(ag.avgScore)) + '/100</span></span>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell"><span class="badge badge-xs font-medium ' + botBadgeClass(ag.category) + '">' + escapeHtml(botShortLabel(ag.category)) + '</span></td>' +
              '<td class="hidden md:table-cell text-end tabular-nums font-semibold">' + escapeHtml(formatNumber(ag.visits)) + '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums font-mono text-base-content/70">' + escapeHtml(String(ag.avgScore)) + '/100</td>' +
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
          '<div class="md:col-span-2 py-10 text-center text-xs text-base-content/55 rounded-xl border border-dashed border-base-content/12 bg-base-100/50">No active section reads in this view.</div>';
      } else {
        var maxSec = secs.reduce(function (m, s) { return Math.max(m, Number(s.reads || 0)); }, 1);
        sectionsEl.innerHTML = secs.map(function (sec) {
          var pct = Math.max(6, Math.round((Number(sec.reads || 0) / maxSec) * 100));
          var key = 'section:' + String(sec.path || '') + '|' + String(sec.sectionLabel || '');
          var lbl = 'Section: ' + String(sec.sectionLabel || '');
          return (
            '<div class="p-3.5 rounded-xl bg-base-100 border border-base-content/10 space-y-2">' +
              '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">' +
                '<div class="min-w-0 flex flex-wrap items-center gap-1.5">' +
                  '<span class="font-medium text-sm text-base-content break-words">' + escapeHtml(sec.sectionLabel) + '</span>' +
                  '<span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-base-200 text-base-content/60 shrink-0">' + escapeHtml(sec.path) + '</span>' +
                '</div>' +
                '<div class="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 text-xs tabular-nums">' +
                  '<div><span class="font-semibold text-base-content">' + escapeHtml(formatNumber(sec.reads)) + ' reads</span>' +
                  '<span class="text-base-content/55 ms-1.5">avg ' + escapeHtml(formatDurationSec(sec.avgDwellSec)) + '</span></div>' +
                  makeArchiveItemBtnHtml(key, lbl, 'h-6 w-6 min-h-0') +
                '</div>' +
              '</div>' +
              '<div class="h-1.5 w-full rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
                '<div class="h-full rounded-full bg-[#95eb4b]" style="width:' + pct + '%"></div>' +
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
          '<div class="py-10 text-center text-xs text-base-content/55 rounded-xl border border-dashed border-base-content/12 bg-base-100/50">No country signals recorded yet. Regions populate automatically on live visitor sessions.</div>';
      } else {
        var maxC = countries.reduce(function (m, c) { return Math.max(m, Number(c.visits || 0)); }, 1);
        countriesEl.innerHTML = countries.map(function (c) {
          var pct = Math.max(6, Math.round((Number(c.visits || 0) / maxC) * 100));
          return (
            '<div class="p-3 rounded-xl bg-base-100 border border-base-content/10 space-y-2">' +
              '<div class="flex items-center justify-between gap-3">' +
                '<div class="flex items-center gap-2.5 min-w-0">' +
                  '<span class="inline-flex items-center justify-center w-8 h-6 rounded-md bg-base-200 font-mono text-[11px] font-semibold text-base-content/80 shrink-0">' + escapeHtml(c.countryCode) + '</span>' +
                  '<span class="text-sm font-medium text-base-content truncate">' + escapeHtml(c.countryName) + '</span>' +
                '</div>' +
                '<div class="flex items-center gap-2 shrink-0 text-xs tabular-nums">' +
                  '<span class="font-semibold text-base-content">' + escapeHtml(formatNumber(c.visits)) + '</span>' +
                  '<span class="text-base-content/55">' + escapeHtml(String(c.sharePct)) + '%</span>' +
                '</div>' +
              '</div>' +
              '<div class="h-1 w-full rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
                '<div class="h-full rounded-full bg-[#95eb4b]/85" style="width:' + pct + '%"></div>' +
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
              '<div class="flex items-center justify-between text-xs">' +
                '<span class="font-medium text-base-content">' + escapeHtml(lbl) + '</span>' +
                '<span class="tabular-nums text-base-content/70">' + escapeHtml(formatNumber(d.visits)) + ' · <strong class="text-base-content">' + escapeHtml(String(d.sharePct)) + '%</strong></span>' +
              '</div>' +
              '<div class="h-1.5 w-full rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
                '<div class="h-full rounded-full bg-[#95eb4b]" style="width:' + Math.max(4, Number(d.sharePct || 0)) + '%"></div>' +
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
              '<span class="font-medium text-base-content truncate">' + escapeHtml(ref.source) + '</span>' +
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
        var fpKey = 'fp:' + String(fp.fingerprintHash || 'unknown') + '|' + String(fp.path || '/') + '|' + String(fp.lastSeenAt || '');
        return !isAnalyticsItemArchived(fpKey);
      });
      if (fps.length === 0) {
        fingerprintsTbody.innerHTML =
          '<tr class="block md:table-row"><td colspan="7" class="block md:table-cell text-center py-8 text-xs text-base-content/55">No active visitor fingerprints in this view.</td></tr>';
      } else {
        fingerprintsTbody.innerHTML = fps.map(function (fp) {
          var fpShort = String(fp.fingerprintHash || '—').slice(0, 12);
          var fpKey = 'fp:' + String(fp.fingerprintHash || 'unknown') + '|' + String(fp.path || '/') + '|' + String(fp.lastSeenAt || '');
          var fpLbl = 'Visitor ' + fpShort + ' (' + String(fp.path || '/') + ')';
          var hwLine =
            (fp.screenRes && fp.screenRes !== '—' ? escapeHtml(fp.screenRes) : 'No JS') +
            (fp.pixelRatio && fp.pixelRatio !== 1 ? (' @' + escapeHtml(String(fp.pixelRatio)) + 'x') : '') +
            (fp.cpuCores ? (' · ' + escapeHtml(String(fp.cpuCores)) + 'c') : '') +
            (fp.deviceMemoryGb ? (' · ' + escapeHtml(String(fp.deviceMemoryGb)) + 'GB') : '');
          var gpuLine = fp.webglRenderer
            ? '<div class="text-[10px] text-base-content/50 truncate max-w-full md:max-w-[220px]" title="' + escapeHtml(fp.webglRenderer) + '">' + escapeHtml(fp.webglRenderer) + '</div>'
            : '';
          var sigLine = Array.isArray(fp.botSignals) && fp.botSignals.length > 0
            ? '<div class="text-[10px] font-mono text-base-content/50 mt-0.5 max-w-[160px] ms-auto truncate" title="' + escapeHtml(fp.botSignals.join(', ')) + '">' + escapeHtml(fp.botSignals.slice(0, 2).join(', ')) + '</div>'
            : '';
          var verdictBadge =
            '<span class="badge badge-xs font-medium ' + botBadgeClass(fp.botCategory) + '">' +
              escapeHtml(botShortLabel(fp.botCategory)) + (Number(fp.botScore || 0) > 0 ? (' · ' + escapeHtml(String(fp.botScore))) : '') +
            '</span>';
          return (
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/8 bg-base-100 p-3.5 md:p-0 hover:bg-base-200/40 align-top text-xs">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 md:whitespace-nowrap">' +
                '<div class="flex items-center justify-between gap-2 md:block">' +
                  '<div class="min-w-0">' +
                    '<div class="font-mono font-semibold text-base-content">' + escapeHtml(fpShort) + '</div>' +
                    '<div class="text-[10px] text-base-content/50 uppercase mt-0.5">' + escapeHtml(fp.locale || 'en') + ' · ' + escapeHtml(formatDeviceLabel(fp.deviceClass)) + '</div>' +
                  '</div>' +
                  '<div class="flex items-center gap-1.5 md:hidden shrink-0">' +
                    verdictBadge +
                    makeArchiveItemBtnHtml(fpKey, fpLbl, '') +
                  '</div>' +
                '</div>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-2.5 mt-2.5 border-t border-base-content/8 md:border-0 md:mt-0 md:py-2.5 md:px-3 md:min-w-[140px]">' +
                '<div class="font-mono text-base-content break-all">' + escapeHtml(fp.path || '/') + '</div>' +
                '<div class="text-[11px] text-base-content/60 mt-0.5">' + escapeHtml(fp.platform || 'Direct') + '</div>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-2 md:py-2.5 md:px-3 md:min-w-[150px]">' +
                '<span class="md:hidden text-[10px] uppercase tracking-wider text-base-content/45 me-1.5">Browser:</span>' +
                '<span class="font-medium text-base-content">' + escapeHtml(fp.browser || 'Unknown') + (fp.browserVersion ? (' ' + escapeHtml(fp.browserVersion)) : '') + '</span>' +
                '<span class="text-[11px] text-base-content/60 md:block"> · ' + escapeHtml(fp.os || 'Unknown') + (fp.osVersion ? (' ' + escapeHtml(fp.osVersion)) : '') + '</span>' +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-1.5 md:py-2.5 md:px-3 md:min-w-[170px]">' +
                '<div class="font-mono text-[11px] text-base-content/75">' + hwLine + '</div>' +
                gpuLine +
              '</td>' +
              '<td class="block md:table-cell p-0 pt-1.5 md:py-2.5 md:px-3 md:whitespace-nowrap">' +
                '<div class="flex items-center justify-between md:block text-[11px]">' +
                  '<span class="text-base-content/85">' + escapeHtml(fp.countryCode || '—') + (fp.timezone ? (' · ' + escapeHtml(fp.timezone)) : '') + '</span>' +
                  '<span class="text-base-content/55 tabular-nums md:block">' +
                    (Number(fp.durationSec || 0) > 0 ? (escapeHtml(formatDurationSec(fp.durationSec)) + ' · ' + escapeHtml(String(fp.maxScrollPct || 0)) + '% scroll') : 'Server hit') +
                  '</span>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell text-end whitespace-nowrap">' + verdictBadge + sigLine + '</td>' +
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
          '<tr class="block md:table-row"><td colspan="7" class="block md:table-cell text-center py-10 text-xs sm:text-sm text-base-content/55">No active routes in this view.</td></tr>';
      } else {
        var maxViews = rows.reduce(function (m, r) { return Math.max(m, Number(r.views || 0)); }, 1);
        tbody.innerHTML = rows.map(function (row) {
          var pathStr = String(row.path || '/');
          var key = 'page:' + pathStr;
          var barPct = Math.max(4, Math.round((Number(row.views || 0) / maxViews) * 100));
          var durText = Number(row.avgDurationSec || 0) > 0 ? formatDurationSec(row.avgDurationSec) : '—';
          var scrollText = Number(row.avgScrollPct || 0) > 0 ? (String(row.avgScrollPct) + '%') : '—';
          return (
            '<tr class="block md:table-row rounded-xl border border-base-content/10 md:border-0 md:border-b md:border-base-content/8 bg-base-100 p-3.5 md:p-0 hover:bg-base-200/40">' +
              '<td class="block md:table-cell p-0 md:py-2.5 md:px-3 min-w-[150px]">' +
                '<div class="flex items-start justify-between gap-2 md:block">' +
                  '<div class="font-medium text-sm text-base-content break-all">' + escapeHtml(pathStr) + '</div>' +
                  makeArchiveItemBtnHtml(key, pathStr, 'md:hidden shrink-0 -mt-1 -me-1') +
                '</div>' +
                '<div class="mt-1.5 h-1.5 w-full md:max-w-[180px] rounded-full bg-base-200 overflow-hidden" aria-hidden="true">' +
                  '<div class="h-full rounded-full bg-[#95eb4b]/85" style="width:' + barPct + '%"></div>' +
                '</div>' +
                '<div class="grid grid-cols-4 gap-2 mt-3 pt-2.5 border-t border-base-content/8 md:hidden text-xs tabular-nums">' +
                  '<div><span class="block text-[10px] text-base-content/50">Views</span><strong class="text-base-content">' + escapeHtml(formatNumber(row.views)) + '</strong></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">EN / AR</span><span class="text-base-content/75">' + escapeHtml(formatNumber(row.enViews)) + ' / ' + escapeHtml(formatNumber(row.arViews)) + '</span></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">Time</span><span class="text-base-content/75">' + escapeHtml(durText) + '</span></div>' +
                  '<div><span class="block text-[10px] text-base-content/50">Scroll</span><span class="text-base-content/75">' + escapeHtml(scrollText) + '</span></div>' +
                '</div>' +
              '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums font-semibold text-base-content">' + escapeHtml(formatNumber(row.views)) + '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums text-base-content/70">' + escapeHtml(formatNumber(row.enViews)) + '</td>' +
              '<td class="hidden md:table-cell text-end tabular-nums text-base-content/70">' + escapeHtml(formatNumber(row.arViews)) + '</td>' +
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

  async function loadAnalytics(daysOverride) {
    var daysSelect = document.getElementById('analytics-days-select');
    var days = daysOverride || (daysSelect ? Number(daysSelect.value) : 30) || 30;
    var data = await apiFetch('/api/admin/analytics?days=' + encodeURIComponent(String(days)));
    renderAnalytics(data);
    return data;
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
        applyAnalyticsVisibility();
      });
    }

    if (panel) {
      panel.addEventListener('click', function (event) {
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
        var barBtn = event.target.closest('[data-daily-bar-detail]');
        if (!barBtn) return;
        var detailEl = document.getElementById('analytics-daily-detail');
        if (detailEl) detailEl.textContent = barBtn.getAttribute('data-daily-bar-detail') || '';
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

        // Send ONLY tracking keys so webhookUrl / webhookSecret stay untouched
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
  // 4. CONTACT INBOX & EXTERNAL SHEET WEBHOOK SYNC (#admin-tab-inbox)
  // =========================================================================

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
    return { label: 'Not Configured', cls: 'badge-ghost border border-base-content/15 text-base-content/75' };
  }

  function updateNavNewLeadsBadge(leadsArr) {
    if (!Array.isArray(leadsArr)) return;
    var navNew = document.getElementById('admin-nav-new-leads-count');
    var mobileNavNew = document.getElementById('admin-mobile-new-leads-count');
    var newCount = leadsArr.filter(function (l) { return l && l.status === 'New'; }).length;
    var repliedCount = leadsArr.filter(function (l) { return l && l.status === 'Replied'; }).length;
    var syncedCount = leadsArr.filter(function (l) { return l && l.webhookStatus === 'synced'; }).length;
    if (navNew) navNew.textContent = String(newCount);
    if (mobileNavNew) {
      mobileNavNew.textContent = String(newCount);
      mobileNavNew.classList.toggle('hidden', newCount <= 0);
    }
    var totalEl = document.getElementById('inbox-stat-total');
    var newEl = document.getElementById('inbox-stat-new');
    var repliedEl = document.getElementById('inbox-stat-replied');
    var syncedEl = document.getElementById('inbox-stat-synced');
    if (totalEl) totalEl.textContent = String(leadsArr.length);
    if (newEl) newEl.textContent = String(newCount);
    if (repliedEl) repliedEl.textContent = String(repliedCount);
    if (syncedEl) syncedEl.textContent = String(syncedCount);
  }

  function renderLeadRowHtml(lead) {
    var sync = syncBadgeSpec(lead.webhookStatus);
    var localeLabel = String(lead.locale || 'en').toUpperCase();
    var isArchived = lead.status === 'Archived';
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
    var archiveBtnCls = isArchived
      ? 'btn-ghost border border-[#95eb4b]/40 text-[#233927] dark:text-[#95eb4b]'
      : 'btn-ghost border border-base-content/12 text-base-content/70 hover:text-error';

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
        '<td class="block md:table-cell p-0 pt-2 md:py-3 md:px-3 md:min-w-[150px]"><div class="text-xs sm:text-sm font-medium text-base-content">' + escapeHtml(lead.focusArea) + '</div>' + volumeLine + '</td>' +
        '<td class="block md:table-cell p-0 pt-3 md:py-3 md:px-3">' +
          '<select data-lead-status-select="' + escapeHtml(lead.id) + '" aria-label="Workflow status for ' + escapeHtml(lead.referenceId) + '" class="select select-xs sm:select-sm w-full md:w-28 rounded-lg bg-base-200/50 border-base-content/15">' +
            '<option value="New"' + (lead.status === 'New' ? ' selected' : '') + '>New</option>' +
            '<option value="Replied"' + (lead.status === 'Replied' ? ' selected' : '') + '>Replied</option>' +
            '<option value="Archived"' + (lead.status === 'Archived' ? ' selected' : '') + '>Archived</option>' +
          '</select>' +
        '</td>' +
        '<td class="hidden md:table-cell md:min-w-[165px]">' +
          '<span data-lead-sync-badge class="badge badge-sm font-medium ' + sync.cls + '">' + escapeHtml(sync.label) + '</span>' +
          attemptsLine +
          errLine +
        '</td>' +
        '<td class="block md:table-cell p-0 pt-3 mt-3 border-t border-base-content/8 md:border-0 md:mt-0 md:py-3 md:px-3 md:text-end md:whitespace-nowrap">' +
          '<div class="flex flex-wrap md:inline-flex md:justify-end gap-1.5">' +
            '<button type="button" data-lead-brief-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-ghost rounded-full border border-base-content/12 flex-1 md:flex-none">Brief</button>' +
            '<button type="button" data-lead-retry-btn="' + escapeHtml(lead.id) + '" class="btn btn-xs h-8 md:h-6 btn-outline rounded-full border-base-content/15 flex-1 md:flex-none">Retry sync</button>' +
            '<button type="button" data-lead-archive-btn="' + escapeHtml(lead.id) + '" data-lead-archive-target="' + (isArchived ? 'New' : 'Archived') + '" class="btn btn-xs h-8 md:h-6 rounded-full ' + archiveBtnCls + ' flex-1 md:flex-none">' + (isArchived ? 'Restore' : 'Archive') + '</button>' +
          '</div>' +
        '</td>' +
      '</tr>'
    );
  }

  function initInboxAndWebhook() {
    var root = document.getElementById('admin-tab-inbox');
    if (!root) return;

    var gsheetForm = document.getElementById('google-sheets-form');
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

    var webhookForm = document.getElementById('webhook-settings-form');
    var webhookUrlInput = document.getElementById('webhook-url-input');
    var webhookSecretInput = document.getElementById('webhook-secret-input');
    var toggleSecretBtn = document.getElementById('toggle-webhook-secret-btn');
    var clearSecretCheckbox = document.getElementById('webhook-secret-clear');
    var secretStatusBadge = document.getElementById('webhook-secret-status-badge');
    var configBadge = document.getElementById('webhook-config-badge');
    var saveSettingsBtn = document.getElementById('save-settings-btn');
    var testWebhookBtn = document.getElementById('test-webhook-btn');
    var unsavedHint = document.getElementById('webhook-unsaved-hint');
    var testFeedbackEl = document.getElementById('webhook-test-feedback');

    var searchInput = document.getElementById('inbox-search-input');
    var statusFilter = document.getElementById('inbox-status-filter');
    var localeFilter = document.getElementById('inbox-locale-filter');
    var exportCsvBtn = document.getElementById('export-csv-btn');
    var countBadge = document.getElementById('inbox-count-badge');
    var tbody = document.getElementById('inbox-leads-tbody');

    var briefModal = document.getElementById('lead-brief-modal');
    var briefForm = document.getElementById('lead-brief-form');
    var briefStatusSelect = document.getElementById('lead-brief-status');
    var briefNotesInput = document.getElementById('lead-brief-notes');
    var briefSaveBtn = document.getElementById('lead-brief-save-btn');
    var briefCloseBtn = document.getElementById('lead-brief-close-btn');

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
      var partial = Boolean(state.savedGoogleSheetId || state.googleSaConfigured);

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

      if (gsheetSaEmailDisplay) {
        gsheetSaEmailDisplay.textContent = state.googleSaEmail || '';
      }
      if (gsheetSaConfiguredBox) {
        gsheetSaConfiguredBox.classList.toggle('hidden', !state.googleSaConfigured);
      }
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

    function updateGsheetUnsavedHint() {
      if (!gsheetUnsavedHint) return;
      var urlDirty = gsheetUrlInput ? gsheetUrlInput.value.trim() !== state.savedGoogleSheetUrl : false;
      var tabDirty = gsheetTabInput ? gsheetTabInput.value.trim() !== state.savedGoogleSheetTab : false;
      var keyDirty = gsheetSaJsonInput ? gsheetSaJsonInput.value.trim().length > 0 : false;
      gsheetUnsavedHint.classList.toggle('hidden', !(urlDirty || tabDirty || keyDirty));
    }

    function updateWebhookBadges() {
      var configured = Boolean(state.savedWebhookUrl);
      if (configBadge) {
        configBadge.textContent = configured ? 'Endpoint Configured' : 'Not Configured';
        configBadge.className = configured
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
    }

    var inboxHideArchived = true;
    var quickPillsEl = document.getElementById('inbox-quick-pills');

    function syncQuickPillsUi(activeValue) {
      if (!quickPillsEl) return;
      quickPillsEl.querySelectorAll('[data-inbox-pill]').forEach(function (btn) {
        var val = btn.getAttribute('data-inbox-pill');
        var isActive = val === activeValue;
        btn.className = 'btn btn-xs sm:btn-sm h-8 rounded-full border-0 px-3.5 font-medium ' +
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
      var visibleLeads = (!statusVal && inboxHideArchived)
        ? state.leads.filter(function (l) { return l && l.status !== 'Archived'; })
        : state.leads;

      if (countBadge) {
        countBadge.textContent = visibleLeads.length + ' ' + (visibleLeads.length === 1 ? 'lead' : 'leads');
      }
      if (!tbody) return;

      if (visibleLeads.length === 0) {
        tbody.innerHTML =
          '<tr id="inbox-empty-row" class="block md:table-row"><td colspan="7" class="block md:table-cell text-center py-10 text-sm text-base-content/60">No contact leads match the current filters.</td></tr>';
        return;
      }

      tbody.innerHTML = visibleLeads.map(renderLeadRowHtml).join('');
    }

    function patchLeadRow(updatedLead) {
      state.leadsById.set(updatedLead.id, updatedLead);
      var idx = state.leads.findIndex(function (l) { return l.id === updatedLead.id; });
      if (idx !== -1) state.leads[idx] = updatedLead;
      if (!buildFilterQuery()) updateNavNewLeadsBadge(state.leads);

      var statusVal = statusFilter ? statusFilter.value.trim() : '';
      if (!statusVal && inboxHideArchived && updatedLead.status === 'Archived') {
        renderLeadsTable(state.leads);
        return;
      }

      if (tbody) {
        var row = tbody.querySelector('tr[data-lead-id="' + CSS.escape(updatedLead.id) + '"]');
        if (row) row.outerHTML = renderLeadRowHtml(updatedLead);
      }
    }

    async function loadLeads() {
      syncExportHref();
      var qs = buildFilterQuery();
      var url = qs ? ('/api/admin/leads?' + qs) : '/api/admin/leads';
      try {
        var data = await apiFetch(url);
        renderLeadsTable(data && Array.isArray(data.leads) ? data.leads : []);
      } catch (err) {
        showToast(err.message || 'Failed to load leads.', 'error');
      }
    }

    // Direct Google Sheets handlers
    if (gsheetCopyEmailBtn) {
      gsheetCopyEmailBtn.addEventListener('click', function () {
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
      });
    }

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
      gsheetSaFileBtn.addEventListener('click', function () {
        gsheetSaFileInput.click();
      });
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
        if (rawSaJson.length > 0) {
          payload.googleServiceAccountJson = rawSaJson;
        }

        var origLabel = gsheetSaveBtn.textContent;
        gsheetSaveBtn.disabled = true;
        gsheetSaveBtn.textContent = 'Saving…';

        apiFetch('/api/admin/settings', { method: 'PUT', body: payload })
          .then(function (data) {
            state.googleSaEditorOpen = false;
            if (gsheetSaJsonInput) gsheetSaJsonInput.value = '';
            if (data && data.settings) {
              applyGoogleSheetState(data.settings);
            }
            showToast(
              state.savedGoogleSheetId
                ? 'Google Sheet settings saved. Click "Test & set up columns" to verify Editor access.'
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

    if (gsheetTestBtn && gsheetFeedbackEl) {
      gsheetTestBtn.addEventListener('click', function () {
        var origLabel = gsheetTestBtn.textContent;
        gsheetTestBtn.disabled = true;
        gsheetTestBtn.textContent = 'Testing…';
        gsheetFeedbackEl.className = 'alert alert-soft text-sm';
        gsheetFeedbackEl.setAttribute('role', 'status');
        gsheetFeedbackEl.textContent = 'Connecting to Google Sheets API & checking headers…';

        apiFetch('/api/admin/settings/test-google-sheet', { method: 'POST', body: {} })
          .then(function (data) {
            if (data && data.settings) {
              applyGoogleSheetState(data.settings);
            }
            var r = data && data.result;
            if (r && r.ok) {
              gsheetFeedbackEl.className = 'alert alert-soft alert-success text-sm';
              var hdrNote = r.headersInitialized
                ? 'Column headers created & formatted automatically'
                : 'Existing header row verified';
              gsheetFeedbackEl.textContent =
                'Connected to "' + (r.spreadsheetTitle || 'Google Sheet') + '" · Tab: ' + (r.tabName || 'Sheet1') + ' · ' + hdrNote + ' (' + r.latencyMs + 'ms)';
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
            gsheetTestBtn.disabled = false;
            gsheetTestBtn.textContent = origLabel;
          });
      });
    }

    if (syncAllLeadsBtn) {
      syncAllLeadsBtn.addEventListener('click', function () {
        var origLabel = syncAllLeadsBtn.textContent;
        syncAllLeadsBtn.disabled = true;
        syncAllLeadsBtn.textContent = 'Syncing…';

        apiFetch('/api/admin/leads/sync-all', { method: 'POST', body: {} })
          .then(function (data) {
            var r = data && data.result;
            return loadLeads().then(function () {
              if (!r || r.total === 0) {
                showToast('All leads are already synced!', 'info');
              } else if (r.failed === 0) {
                showToast('Synced ' + r.synced + ' lead' + (r.synced === 1 ? '' : 's') + ' cleanly!', 'success');
              } else {
                showToast('Synced ' + r.synced + ' of ' + r.total + ' leads (' + r.failed + ' failed). Check Sync column for details.', 'warning');
              }
            });
          })
          .catch(function (err) {
            showToast(err.message || 'Bulk lead sync failed.', 'error');
          })
          .finally(function () {
            syncAllLeadsBtn.disabled = false;
            syncAllLeadsBtn.textContent = origLabel;
          });
      });
    }

    if (webhookForm) {
      webhookForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!webhookUrlInput || !saveSettingsBtn) return;

        // Send ONLY webhook fields so Google Sheets & Umami/GA4 settings remain untouched
        var payload = { webhookUrl: webhookUrlInput.value.trim() };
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
              state.savedWebhookUrl = data.settings.webhookUrl || '';
              state.webhookSecretSet = Boolean(data.settings.webhookSecretSet);
              webhookUrlInput.value = state.savedWebhookUrl;
            }
            if (webhookSecretInput) webhookSecretInput.value = '';
            if (clearSecretCheckbox) clearSecretCheckbox.checked = false;
            updateWebhookBadges();
            showToast('Webhook settings saved.', 'success');
          })
          .catch(function (err) {
            showToast(err.message || 'Failed to save webhook settings.', 'error');
          })
          .finally(function () {
            saveSettingsBtn.disabled = false;
          });
      });
    }

    if (webhookUrlInput) {
      webhookUrlInput.addEventListener('input', updateWebhookBadges);
    }

    if (toggleSecretBtn && webhookSecretInput) {
      toggleSecretBtn.addEventListener('click', function () {
        var isHidden = webhookSecretInput.type === 'password';
        webhookSecretInput.type = isHidden ? 'text' : 'password';
        toggleSecretBtn.textContent = isHidden ? 'Hide' : 'Show';
      });
    }

    if (testWebhookBtn && testFeedbackEl) {
      testWebhookBtn.addEventListener('click', function () {
        testWebhookBtn.disabled = true;
        testFeedbackEl.className = 'alert alert-soft text-sm';
        testFeedbackEl.setAttribute('role', 'status');
        testFeedbackEl.textContent = 'Sending test webhook payload…';

        apiFetch('/api/admin/settings/test-webhook', { method: 'POST', body: {} })
          .then(function (data) {
            var r = data.result;
            if (r && r.ok) {
              testFeedbackEl.className = 'alert alert-soft alert-success text-sm';
              testFeedbackEl.textContent = 'Webhook test succeeded · HTTP ' + r.statusCode + ' · ' + r.latencyMs + 'ms';
            } else {
              testFeedbackEl.className = 'alert alert-soft alert-error text-sm';
              testFeedbackEl.setAttribute('role', 'alert');
              var codePart = r && r.statusCode !== null ? ('HTTP ' + r.statusCode + ' · ') : '';
              testFeedbackEl.textContent = 'Webhook test failed · ' + codePart + ((r && r.error) || 'Unknown error');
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
          inboxHideArchived = true;
          if (statusFilter) statusFilter.value = '';
        } else {
          inboxHideArchived = false;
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
        inboxHideArchived = false;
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
              if (statusFilter && statusFilter.value && statusFilter.value !== data.lead.status) {
                loadLeads();
              }
              showToast(
                data.lead.status === 'Archived'
                  ? ('Lead ' + data.lead.referenceId + ' archived.')
                  : ('Lead ' + data.lead.referenceId + ' marked as ' + data.lead.status + '.'),
                'success'
              );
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
                if (statusFilter && statusFilter.value && statusFilter.value !== data.lead.status) {
                  loadLeads();
                }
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
              if (statusFilter && statusFilter.value && statusFilter.value !== data.lead.status) {
                loadLeads();
              }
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
    updateWebhookBadges();
    applyGoogleSheetState(null);

    state.tabHandlers.inbox = function () {
      loadLeads();
      apiFetch('/api/admin/settings')
        .then(function (d) {
          if (d && d.settings) {
            state.savedWebhookUrl = d.settings.webhookUrl || '';
            state.webhookSecretSet = Boolean(d.settings.webhookSecretSet);
            if (webhookUrlInput && document.activeElement !== webhookUrlInput) {
              webhookUrlInput.value = state.savedWebhookUrl;
            }
            updateWebhookBadges();
            applyGoogleSheetState(d.settings);
          }
        })
        .catch(function () {});
    };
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
      if (Array.isArray(bootstrap.sections)) setSectionsSnapshot(bootstrap.sections);
      if (Array.isArray(bootstrap.builtinImages)) state.builtinImages = bootstrap.builtinImages;
      if (Array.isArray(bootstrap.posts)) syncPostsState(bootstrap.posts);
      if (Array.isArray(bootstrap.leads)) {
        state.leads = bootstrap.leads;
        bootstrap.leads.forEach(function (l) { state.leadsById.set(l.id, l); });
      }
      if (bootstrap.settings) {
        state.savedWebhookUrl = bootstrap.settings.webhookUrl || '';
        state.webhookSecretSet = Boolean(bootstrap.settings.webhookSecretSet);
        state.savedGoogleSheetUrl = bootstrap.settings.googleSheetUrl || '';
        state.savedGoogleSheetId = bootstrap.settings.googleSheetId || '';
        state.savedGoogleSheetTab = bootstrap.settings.googleSheetTab || '';
        state.savedGoogleSheetTitle = bootstrap.settings.googleSheetTitle || '';
        state.googleSaEmail = bootstrap.settings.googleServiceAccountEmail || '';
        state.googleSaConfigured = Boolean(bootstrap.settings.googleServiceAccountConfigured);
        state.googleSaSource = bootstrap.settings.googleServiceAccountSource || 'none';
        populateTrackingForm(bootstrap.settings);
      }
      if (bootstrap.analytics) {
        renderAnalytics(bootstrap.analytics);
      }
    }

    initThemeToggle();
    initSharedModals();
    initAnalyticsAndTracking();
    initContentAndMedia();
    initBlogManager();
    initInboxAndWebhook();

    state.tabHandlers.analytics = function () {
      loadAnalytics().catch(function () {});
    };

    initTabs();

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
