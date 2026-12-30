import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

async function loginViaAdminUi(page: CDPPage, ctx: SuiteContext): Promise<void> {
  await page.clearSession();
  await page.navigate(`${ctx.baseUrl}/analytics/manage/login`, 250);
  await page.waitForSelector('#admin-login-form');
  await page.fill('#admin-login-form input[name="username"]', ctx.adminUser);
  await page.fill('#admin-login-form input[name="password"]', ctx.adminPass);
  const loadPromise = page.waitForLoad(10000);
  await page.click('#admin-login-form button[type="submit"]');
  await loadPromise;
  await page.waitForSelector('#admin-nav', 5000);
}

async function createAuthedHttpClient(ctx: SuiteContext): Promise<{ client: HttpClient; csrfToken: string }> {
  const client = new HttpClient(ctx.baseUrl);
  const res = await client.postJson(
    '/analytics/manage/login',
    { username: ctx.adminUser, password: ctx.adminPass },
    { Accept: 'application/json' }
  );
  if (res.status !== 200) {
    throw new Error(`Admin JSON login failed with HTTP ${res.status}: ${res.text}`);
  }
  const data = res.json<{ ok: boolean; csrfToken: string }>();
  if (!data.ok || !data.csrfToken) {
    throw new Error('Admin JSON login did not return csrfToken');
  }
  return { client, csrfToken: data.csrfToken };
}

interface AnalyticsApiPayload {
  ok: boolean;
  totals: {
    pageviews: number;
    conversions: number;
    conversionRate: number;
    enViews: number;
    arViews: number;
    uniqueSessions: number;
    uniqueFingerprints: number;
    humanViews: number;
    suspectedBots: number;
    verifiedCrawlers: number;
    aiCrawlers: number;
    botRatePct: number;
  };
  localeSplit: {
    enPct: number;
    arPct: number;
  };
  topPages: Array<{ path: string; views: number; enViews: number; arViews: number }>;
  topPlatforms: Array<{ platform: string; visits: number; sharePct: number }>;
  topBrowsers: Array<{ browser: string; visits: number; sharePct: number }>;
  topOperatingSystems: Array<{ os: string; visits: number; sharePct: number }>;
  botBreakdown: Array<{ category: string; label: string; visits: number; sharePct: number }>;
  topBotAgents: Array<{ agent: string; category: string; visits: number; avgScore: number }>;
  recentFingerprints: Array<{
    fingerprintHash: string;
    path: string;
    platform: string;
    browser: string;
    os: string;
    botCategory: string;
  }>;
}

export async function runTier11Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];
  let baseline: AnalyticsApiPayload | null = null;

  try {
    // 11.1 Capture Baseline & Generate Real Public EN/AR Visits, Platforms, Bots & Contact Conversion
    const t1Start = Date.now();
    try {
      const authed = await createAuthedHttpClient(ctx);
      const baseRes = await authed.client.get('/api/admin/analytics');
      if (baseRes.status !== 200) {
        throw new Error(`GET /api/admin/analytics failed with HTTP ${baseRes.status}`);
      }
      baseline = baseRes.json<AnalyticsApiPayload>();

      // Generate platform + bot intelligence telemetry via HTTP headers
      const probe = new HttpClient(ctx.baseUrl);
      await probe.get('/', {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Referer: 'https://www.linkedin.com/feed/',
        'Accept-Language': 'en-US,en;q=0.9',
        Accept: 'text/html,application/xhtml+xml',
      });
      await probe.get('/services', {
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        Accept: 'text/html',
      });
      await probe.get('/about', {
        'User-Agent': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.0; +https://openai.com/gptbot)',
        Accept: 'text/html',
      });
      await probe.get('/pricing', {
        'User-Agent': 'curl/8.5.0',
        Accept: '*/*',
      });

      await page.clearSession();
      await page.setViewport(1440, 900, false);
      page.clearErrors();

      // 3 EN visits (/, /services, /contact) + 2 AR visits (/ar, /ar/blog) + 1 conversion
      await page.navigate(`${ctx.baseUrl}/`, 2600);
      await page.navigate(`${ctx.baseUrl}/services`, 250);
      await page.navigate(`${ctx.baseUrl}/ar`, 250);
      await page.navigate(`${ctx.baseUrl}/ar/blog`, 250);
      await page.navigate(`${ctx.baseUrl}/contact`, 250);

      await page.fill('#insource-contact-form input[name="fullName"]', 'Analytics Lead E2E');
      await page.fill('#insource-contact-form input[name="email"]', 'analytics.e2e@example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'Telemetry Partners');
      await page.fill('#insource-contact-form input[name="phone"]', '+201055443322');
      await page.fill('#insource-contact-form textarea[name="message"]', 'Verifying MongoDB conversion & fingerprint telemetry.');
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);

      // Give async pageview writes & beacon upserts a short beat to flush
      await page.sleep(300);

      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors during traffic generation: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 11.1: Generate real EN/AR views, platform/bot probes, fingerprints & conversion',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Generated browser visits, LinkedIn referral, Googlebot, GPTBot, curl bot & /contact conversion',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.1: Generate real EN/AR views, platform/bot probes, fingerprints & conversion',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 11.2 Verify /analytics/manage Dashboard Totals, Platforms, Browsers, OS, Bots & Fingerprints
    const t2Start = Date.now();
    try {
      if (!baseline) {
        throw new Error('Missing baseline analytics snapshot');
      }

      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="analytics"]');
      await page.waitForSelector('#analytics-total-views', 4000);
      await page.sleep(250);

      const authed = await createAuthedHttpClient(ctx);
      const afterRes = await authed.client.get('/api/admin/analytics');
      const after = afterRes.json<AnalyticsApiPayload>();

      if (
        after.totals.pageviews < baseline.totals.pageviews + 5 ||
        after.totals.enViews < baseline.totals.enViews + 3 ||
        after.totals.arViews < baseline.totals.arViews + 2 ||
        after.totals.conversions < baseline.totals.conversions + 1
      ) {
        throw new Error(
          `Analytics deltas below expected: before=${JSON.stringify(baseline.totals)}, after=${JSON.stringify(after.totals)}`
        );
      }

      if (
        after.totals.uniqueFingerprints < 1 ||
        after.totals.verifiedCrawlers < 1 ||
        after.totals.aiCrawlers < 1 ||
        after.totals.suspectedBots < 1
      ) {
        throw new Error(`Expected bot & fingerprint counters >= 1, got ${JSON.stringify(after.totals)}`);
      }

      const hasLinkedInPlatform = (after.topPlatforms || []).some((p) => p.platform === 'LinkedIn');
      if (!hasLinkedInPlatform) {
        throw new Error(`Expected LinkedIn in topPlatforms, got ${JSON.stringify(after.topPlatforms)}`);
      }
      if (!Array.isArray(after.topBrowsers) || after.topBrowsers.length === 0) {
        throw new Error('Expected non-empty topBrowsers');
      }
      if (!Array.isArray(after.topOperatingSystems) || after.topOperatingSystems.length === 0) {
        throw new Error('Expected non-empty topOperatingSystems');
      }
      if (!Array.isArray(after.recentFingerprints) || after.recentFingerprints.length === 0) {
        throw new Error('Expected non-empty recentFingerprints');
      }

      const domStats = await page.evaluate<{
        totalViews: number;
        conversions: number;
        uniqueFingerprints: number;
        enPctText: string;
        arPctText: string;
        topPagesText: string;
        platformsText: string;
        browsersText: string;
        osText: string;
        fingerprintsText: string;
      }>(`
        (() => {
          const parseNum = (id) =>
            parseInt((document.getElementById(id)?.textContent || '0').replace(/,/g, '').trim(), 10);
          return {
            totalViews: parseNum('analytics-total-views'),
            conversions: parseNum('analytics-conversions'),
            uniqueFingerprints: parseNum('analytics-unique-fingerprints'),
            enPctText: document.getElementById('analytics-en-pct')?.textContent?.trim() || '',
            arPctText: document.getElementById('analytics-ar-pct')?.textContent?.trim() || '',
            topPagesText: document.getElementById('analytics-top-pages')?.textContent || '',
            platformsText: document.getElementById('analytics-top-platforms')?.textContent || '',
            browsersText: document.getElementById('analytics-top-browsers')?.textContent || '',
            osText: document.getElementById('analytics-top-os')?.textContent || '',
            fingerprintsText: document.getElementById('traffic-inspector-tbody')?.textContent || '',
          };
        })()
      `);

      if (domStats.totalViews !== after.totals.pageviews || domStats.conversions !== after.totals.conversions) {
        throw new Error(
          `Admin DOM stats mismatch vs API: dom=${JSON.stringify(domStats)}, api=${JSON.stringify(after.totals)}`
        );
      }
      if (!domStats.enPctText.includes('%') || !domStats.arPctText.includes('%')) {
        throw new Error(`Missing percentage formatting on EN/AR split: ${JSON.stringify(domStats)}`);
      }
      const pctSum = after.localeSplit.enPct + after.localeSplit.arPct;
      if (after.localeSplit.enPct <= 0 || after.localeSplit.arPct <= 0 || pctSum < 99.5 || pctSum > 100.5) {
        throw new Error(`Invalid localeSplit percentages: ${JSON.stringify(after.localeSplit)}`);
      }
      if (!domStats.topPagesText.includes('/')) {
        throw new Error('#analytics-top-pages table did not render top visited routes');
      }
      if (!domStats.platformsText.includes('LinkedIn')) {
        throw new Error('#analytics-top-platforms did not render LinkedIn');
      }
      if (!domStats.browsersText.trim() || !domStats.osText.trim() || !domStats.fingerprintsText.includes('/')) {
        throw new Error('Visitor intelligence widgets (browsers/OS/traffic fingerprints) did not render in DOM');
      }

      const bentoCheck = await page.evaluate<{
        funnelCols: number;
        hasSteppedSvg: boolean;
        hasDotSessions: boolean;
        hasDotLeads: boolean;
        hasInsightMetric: boolean;
        hasMicroSvgs: boolean;
      }>(`
        (() => ({
          funnelCols: document.querySelectorAll('#analytics-funnel-grid [data-funnel-idx]').length,
          hasSteppedSvg: Boolean(document.getElementById('analytics-stepped-svg')),
          hasDotSessions: document.querySelectorAll('#analytics-dot-sessions .dash-dot-col').length === 7,
          hasDotLeads: document.querySelectorAll('#analytics-dot-leads .dash-dot-col').length === 7,
          hasInsightMetric: Boolean(document.getElementById('analytics-insight-metric')?.textContent?.trim()),
          hasMicroSvgs: Boolean(
            document.querySelector('#analytics-top-platforms svg') &&
            document.querySelector('#analytics-top-pages svg')
          ),
        }))()
      `);
      if (
        bentoCheck.funnelCols !== 5 ||
        !bentoCheck.hasSteppedSvg ||
        !bentoCheck.hasDotSessions ||
        !bentoCheck.hasDotLeads ||
        !bentoCheck.hasInsightMetric ||
        !bentoCheck.hasMicroSvgs
      ) {
        throw new Error(`Redesigned Overview bento widgets failed check: ${JSON.stringify(bentoCheck)}`);
      }

      // Verify zero-CLS in-place skeleton loading on Overview date-range switch (30d -> 7d)
      const beforeHeights = await page.evaluate<number[]>(`
        Array.from(document.querySelectorAll('#analytics-data-region .dash-card, #analytics-data-region .dash-insights-card'))
          .slice(0, 6)
          .map((el) => Math.round(el.getBoundingClientRect().height))
      `);
      await page.evaluate(`(() => {
        const s = document.getElementById('analytics-days-select');
        if (s) { s.value = '7'; s.dispatchEvent(new Event('change', { bubbles: true })); }
      })()`);
      await page.sleep(50);
      const midSkeletonState = await page.evaluate<{ busy: string | null; heights: number[] }>(`({
        busy: document.getElementById('analytics-data-region')?.getAttribute('aria-busy') || null,
        heights: Array.from(document.querySelectorAll('#analytics-data-region .dash-card, #analytics-data-region .dash-insights-card'))
          .slice(0, 6)
          .map((el) => Math.round(el.getBoundingClientRect().height)),
      })`);
      if (midSkeletonState.busy !== 'true') {
        throw new Error(`Expected #analytics-data-region aria-busy="true" during date change, got ${JSON.stringify(midSkeletonState)}`);
      }
      const heightShift = beforeHeights.some((h, idx) => Math.abs(h - (midSkeletonState.heights[idx] ?? h)) > 2);
      if (heightShift) {
        throw new Error(`Overview hero cards shifted height during skeleton: before=${JSON.stringify(beforeHeights)}, during=${JSON.stringify(midSkeletonState.heights)}`);
      }
      await page.sleep(450);
      const afterSkeletonState = await page.evaluate<{ busy: string | null; period: string }>(`({
        busy: document.getElementById('analytics-data-region')?.getAttribute('aria-busy') || null,
        period: document.getElementById('analytics-period-label')?.textContent?.trim() || '',
      })`);
      if (afterSkeletonState.busy !== null || !afterSkeletonState.period.includes('7d')) {
        throw new Error(`Skeleton did not cleanly settle to 7d metrics: ${JSON.stringify(afterSkeletonState)}`);
      }

      // Open dedicated Traffic Inspector tab & test filters + fingerprint detail modal + CSV export
      await page.click('[data-admin-tab="traffic"]');
      await page.sleep(450);
      await page.waitForSelector('#traffic-inspector-tbody tr[data-traffic-visit-id]', 4000);
      await page.select('#traffic-verdict-filter', 'verified_crawler');
      await page.sleep(450);
      const crawlerFilteredText = await page.evaluate<string>(
        `document.getElementById('traffic-inspector-tbody')?.textContent || ''`
      );
      if (!crawlerFilteredText.includes('Verified bot')) {
        throw new Error(`Traffic Inspector verdict filter failed: "${crawlerFilteredText.slice(0, 200)}"`);
      }
      await page.click('#traffic-reset-filters-btn');
      await page.sleep(450);
      await page.click('#traffic-inspector-tbody tr[data-traffic-visit-id]');
      await page.sleep(250);
      const modalOpen = await page.evaluate<boolean>(`Boolean(document.getElementById('traffic-detail-modal')?.open)`);
      if (!modalOpen) {
        throw new Error('Clicking a Traffic Inspector row did not open #traffic-detail-modal');
      }
      await page.evaluate(`document.getElementById('traffic-detail-modal')?.close()`);

      const trafficCsvRes = await authed.client.get('/api/admin/analytics/traffic/export.csv?range=30d');
      if (trafficCsvRes.status !== 200 || !trafficCsvRes.text.startsWith('\uFEFF') || !trafficCsvRes.text.includes('Fingerprint')) {
        throw new Error(`Traffic CSV export invalid: status=${trafficCsvRes.status}`);
      }

      tests.push({
        name: 'Tier 11.2: Overview bento metrics + dedicated Traffic Inspector tab (filters, detail modal & CSV export)',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: `Views=${after.totals.pageviews}, FPs=${after.totals.uniqueFingerprints}, Traffic filters + modal + CSV verified`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.2: Overview bento metrics + dedicated Traffic Inspector tab (filters, detail modal & CSV export)',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 11.3 Configure Optional Umami & GA4 IDs (Inside Integrations Tab) -> Verify Public HTML Has Tags & /analytics/manage Excludes Them (R5 Safe)
    const t3Start = Date.now();
    try {
      const umamiId = 'insource-umami-e2e-01';
      const ga4Id = 'G-E2ETEST99';

      await page.click('[data-admin-tab="integrations"]');
      await page.waitForSelector('#umami-id-input', 4000);

      await page.fill('#umami-id-input', umamiId);
      await page.fill('#ga4-id-input', ga4Id);
      await page.click('#save-tracking-btn');

      const authed = await createAuthedHttpClient(ctx);
      let saved = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 4000) {
        const sRes = await authed.client.get('/api/admin/settings');
        if (sRes.status === 200) {
          const s = sRes.json<{ ok: boolean; settings: { umamiWebsiteId: string; ga4MeasurementId: string } }>();
          if (s.settings?.umamiWebsiteId === umamiId && s.settings?.ga4MeasurementId === ga4Id) {
            saved = true;
            break;
          }
        }
        await page.sleep(150);
      }
      if (!saved) {
        throw new Error('Tracking settings (#umami-id-input / #ga4-id-input) were not saved');
      }

      const pubEn = await authed.client.get('/');
      const pubAr = await authed.client.get('/ar');
      const managePage = await authed.client.get('/analytics/manage');

      for (const [label, res] of [
        ['/', pubEn],
        ['/ar', pubAr],
      ] as const) {
        if (
          res.status !== 200 ||
          !res.text.includes(`data-website-id="${umamiId}"`) ||
          !res.text.includes('https://cloud.umami.is/script.js') ||
          !res.text.includes(`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`) ||
          !res.text.includes(ga4Id)
        ) {
          throw new Error(`Public page ${label} missing expected Umami or GA4 script tags`);
        }
      }

      if (
        managePage.status !== 200 ||
        managePage.text.includes(`data-website-id="${umamiId}"`) ||
        managePage.text.includes(`googletagmanager.com/gtag/js?id=${ga4Id}`)
      ) {
        throw new Error('/analytics/manage page must NOT inject external public Umami/GA4 tracking scripts');
      }

      tests.push({
        name: 'Tier 11.3: Configuring Umami & GA4 IDs injects tags on public HTML while excluding /analytics/manage',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Verified Umami (${umamiId}) & GA4 (${ga4Id}) tags on / and /ar, excluded on /analytics/manage`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.3: Configuring Umami & GA4 IDs injects tags on public HTML while excluding /analytics/manage',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 11.4 Clear Umami & GA4 IDs -> Verify Public HTML Removes Tracking Tags
    const t4Start = Date.now();
    try {
      await page.fill('#umami-id-input', '');
      await page.fill('#umami-url-input', '');
      await page.fill('#ga4-id-input', '');
      await page.click('#save-tracking-btn');

      const authed = await createAuthedHttpClient(ctx);
      let cleared = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 4000) {
        const sRes = await authed.client.get('/api/admin/settings');
        if (sRes.status === 200) {
          const s = sRes.json<{ ok: boolean; settings: { umamiWebsiteId: string; ga4MeasurementId: string } }>();
          if (s.settings?.umamiWebsiteId === '' && s.settings?.ga4MeasurementId === '') {
            cleared = true;
            break;
          }
        }
        await page.sleep(150);
      }
      if (!cleared) {
        throw new Error('Clearing Umami & GA4 inputs did not clear stored settings');
      }

      const pubEn = await authed.client.get('/');
      if (
        pubEn.text.includes('data-website-id=') ||
        pubEn.text.includes('googletagmanager.com/gtag/js') ||
        pubEn.text.includes('G-E2ETEST99')
      ) {
        throw new Error('Cleared Umami/GA4 tags still appeared in public / HTML');
      }

      tests.push({
        name: 'Tier 11.4: Clearing Umami & GA4 IDs removes external analytics tags from public HTML',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: 'Confirmed clean removal of Umami & GA4 script tags when blank',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.4: Clearing Umami & GA4 IDs removes external analytics tags from public HTML',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }
  } finally {
    try {
      const authed = await createAuthedHttpClient(ctx);
      await authed.client.putJson(
        '/api/admin/settings',
        { umamiWebsiteId: '', umamiScriptUrl: '', ga4MeasurementId: '' },
        { 'x-csrf-token': authed.csrfToken }
      );
    } catch {}
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 11,
    name: 'Tier 11: MongoDB Analytics, Fingerprints, Bot Detection & Tag Injection',
    tests,
    durationMs: Date.now() - startTime,
  };
}
