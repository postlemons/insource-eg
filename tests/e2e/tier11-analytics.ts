import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

async function loginViaAdminUi(page: CDPPage, ctx: SuiteContext): Promise<void> {
  await page.clearSession();
  await page.navigate(`${ctx.baseUrl}/admin/login`, 250);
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
    '/admin/login',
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
  };
  localeSplit: {
    enPct: number;
    arPct: number;
  };
  topPages: Array<{ path: string; views: number; enViews: number; arViews: number }>;
}

export async function runTier11Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];
  let baseline: AnalyticsApiPayload | null = null;

  try {
    // 11.1 Capture Baseline & Generate Real Public EN/AR Visits + Contact Conversion
    const t1Start = Date.now();
    try {
      const authed = await createAuthedHttpClient(ctx);
      const baseRes = await authed.client.get('/api/admin/analytics');
      if (baseRes.status !== 200) {
        throw new Error(`GET /api/admin/analytics failed with HTTP ${baseRes.status}`);
      }
      baseline = baseRes.json<AnalyticsApiPayload>();

      await page.clearSession();
      await page.setViewport(1440, 900, false);
      page.clearErrors();

      // 3 EN visits (/, /services, /contact) + 2 AR visits (/ar, /ar/blog) + 1 conversion
      await page.navigate(`${ctx.baseUrl}/`, 220);
      await page.navigate(`${ctx.baseUrl}/services`, 220);
      await page.navigate(`${ctx.baseUrl}/ar`, 220);
      await page.navigate(`${ctx.baseUrl}/ar/blog`, 220);
      await page.navigate(`${ctx.baseUrl}/contact`, 250);

      await page.fill('#insource-contact-form input[name="fullName"]', 'Analytics Lead E2E');
      await page.fill('#insource-contact-form input[name="email"]', 'analytics.e2e@example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'Telemetry Partners');
      await page.fill('#insource-contact-form input[name="phone"]', '+201055443322');
      await page.fill('#insource-contact-form textarea[name="message"]', 'Verifying conversion counter.');
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);

      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors during traffic generation: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 11.1: Generate real EN/AR pageviews & /contact conversion with zero browser errors',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Visited /, /services, /ar, /ar/blog, /contact and submitted lead conversion',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.1: Generate real EN/AR pageviews & /contact conversion with zero browser errors',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 11.2 Verify /admin Analytics Dashboard Totals, EN/AR Split & Top Pages
    const t2Start = Date.now();
    try {
      if (!baseline) {
        throw new Error('Missing baseline analytics snapshot');
      }

      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="analytics"]');
      await page.waitForSelector('#analytics-total-views', 4000);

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

      const domStats = await page.evaluate<{
        totalViews: number;
        conversions: number;
        enPctText: string;
        arPctText: string;
        topPagesText: string;
      }>(`
        (() => {
          const parseNum = (id) =>
            parseInt((document.getElementById(id)?.textContent || '0').replace(/,/g, '').trim(), 10);
          return {
            totalViews: parseNum('analytics-total-views'),
            conversions: parseNum('analytics-conversions'),
            enPctText: document.getElementById('analytics-en-pct')?.textContent?.trim() || '',
            arPctText: document.getElementById('analytics-ar-pct')?.textContent?.trim() || '',
            topPagesText: document.getElementById('analytics-top-pages')?.textContent || '',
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

      tests.push({
        name: 'Tier 11.2: /admin Analytics displays accurate pageviews, EN/AR split, top pages & conversions',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: `Views=${after.totals.pageviews}, EN=${after.localeSplit.enPct}%, AR=${after.localeSplit.arPct}%, Conversions=${after.totals.conversions}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.2: /admin Analytics displays accurate pageviews, EN/AR split, top pages & conversions',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 11.3 Configure Optional Umami & GA4 IDs -> Verify Public HTML Has Tags & /admin Excludes Them (R5 Safe)
    const t3Start = Date.now();
    try {
      const umamiId = 'insource-umami-e2e-01';
      const ga4Id = 'G-E2ETEST99';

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

      // Inspect rendered HTML via HttpClient (never loading external analytics domains in Chromium per R5)
      const pubEn = await authed.client.get('/');
      const pubAr = await authed.client.get('/ar');
      const adminPage = await authed.client.get('/admin');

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
        adminPage.status !== 200 ||
        adminPage.text.includes(`data-website-id="${umamiId}"`) ||
        adminPage.text.includes(`googletagmanager.com/gtag/js?id=${ga4Id}`)
      ) {
        throw new Error('/admin page must NOT inject external public Umami/GA4 tracking scripts');
      }

      tests.push({
        name: 'Tier 11.3: Configuring Umami & GA4 IDs injects tags on public EN/AR HTML while excluding /admin',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Verified Umami (${umamiId}) & GA4 (${ga4Id}) tags on / and /ar, excluded on /admin`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 11.3: Configuring Umami & GA4 IDs injects tags on public EN/AR HTML while excluding /admin',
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
    name: 'Tier 11: Built-In Privacy-First Analytics & Optional Umami/GA4 Tag Injection',
    tests,
    durationMs: Date.now() - startTime,
  };
}
