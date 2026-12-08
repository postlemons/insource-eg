import http from 'node:http';
import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

interface RecordedWebhookHit {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
  bodyText: string;
  payload: any;
  receivedAt: string;
}

async function startLocalMockWebhookServer(): Promise<{
  webhookUrl: string;
  hits: RecordedWebhookHit[];
  setMode: (mode: 'ok' | 'error500') => void;
  close: () => Promise<void>;
}> {
  let mode: 'ok' | 'error500' = 'ok';
  const hits: RecordedWebhookHit[] = [];

  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const bodyText = Buffer.concat(chunks).toString('utf8');
      let payload: any = null;
      try {
        payload = JSON.parse(bodyText);
      } catch {}
      hits.push({
        method: req.method || 'GET',
        url: req.url || '/',
        headers: req.headers,
        bodyText,
        payload,
        receivedAt: new Date().toISOString(),
      });
      if (mode === 'error500') {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Simulated sheet outage' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, rowAppended: hits.length }));
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind local loopback mock webhook server');
  }

  return {
    webhookUrl: `http://127.0.0.1:${addr.port}/hook`,
    hits,
    setMode: (next) => {
      mode = next;
    },
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}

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

export async function runTier10Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];
  const mock = await startLocalMockWebhookServer();

  let enRef = '';
  let arRef = '';
  let enLeadId = '';
  let arLeadId = '';

  try {
    // 10.1 Configure Local Loopback Webhook URL in /admin Inbox
    const t1Start = Date.now();
    try {
      if (!mock.webhookUrl.startsWith('http://127.0.0.1:')) {
        throw new Error(`R5 violation: webhook URL must be loopback 127.0.0.1, got ${mock.webhookUrl}`);
      }

      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="inbox"]');
      await page.waitForSelector('#webhook-url-input', 4000);

      await page.fill('#webhook-url-input', mock.webhookUrl);
      await page.click('#save-settings-btn');

      const authed = await createAuthedHttpClient(ctx);
      let configured = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 4000) {
        const res = await authed.client.get('/api/admin/settings');
        if (res.status === 200) {
          const data = res.json<{ ok: boolean; settings: { webhookUrl: string } }>();
          if (data.settings?.webhookUrl === mock.webhookUrl) {
            configured = true;
            break;
          }
        }
        await page.sleep(150);
      }
      if (!configured) {
        throw new Error('Webhook URL setting was not saved via #webhook-settings-form');
      }

      tests.push({
        name: 'Tier 10.1: Configure local loopback (127.0.0.1) webhook endpoint in /admin Contact Inbox',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: `Saved local mock endpoint ${mock.webhookUrl}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.1: Configure local loopback (127.0.0.1) webhook endpoint in /admin Contact Inbox',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 10.2 Submit /contact (EN) & /ar/contact (AR) -> Verify Structured JSON POSTs to Local Mock Server
    const t2Start = Date.now();
    try {
      page.clearErrors();

      // EN submission
      await page.navigate(`${ctx.baseUrl}/contact`, 300);
      await page.fill('#insource-contact-form input[name="fullName"]', 'Layla Mansour E2E');
      await page.fill('#insource-contact-form input[name="email"]', 'layla.e2e@example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'Delta Logistics E2E');
      await page.fill('#insource-contact-form input[name="phone"]', '+201001112233');
      await page.fill('#insource-contact-form textarea[name="message"]', 'Need 24/7 bilingual CX pod.');
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);
      enRef = await page.evaluate<string>(`document.getElementById('confirm-ref')?.textContent?.trim() || ''`);
      if (!enRef) {
        throw new Error('EN /contact submission did not render #confirm-ref');
      }

      // AR submission
      await page.navigate(`${ctx.baseUrl}/ar/contact`, 300);
      await page.fill('#insource-contact-form input[name="fullName"]', 'كريم الشريف E2E');
      await page.fill('#insource-contact-form input[name="email"]', 'kareem.e2e@example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'شركة النيل للتقنية');
      await page.fill('#insource-contact-form input[name="phone"]', '+966501112233');
      await page.fill('#insource-contact-form textarea[name="message"]', 'طلب تأسيس فريق مبيعات B2B');
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);
      arRef = await page.evaluate<string>(`document.getElementById('confirm-ref')?.textContent?.trim() || ''`);
      if (!arRef) {
        throw new Error('AR /ar/contact submission did not render #confirm-ref');
      }

      const hookHits = mock.hits.filter((h) => h.url === '/hook');
      if (hookHits.length !== 2) {
        throw new Error(`Expected 2 webhook POST hits on local mock server, got ${hookHits.length}`);
      }

      const [hitEn, hitAr] = hookHits;
      if (
        hitEn!.method !== 'POST' ||
        hitEn!.headers['x-insource-event'] !== 'insource.lead.created' ||
        hitEn!.payload?.event !== 'insource.lead.created' ||
        hitEn!.payload?.lead?.referenceId !== enRef ||
        hitEn!.payload?.lead?.locale !== 'en' ||
        hitEn!.payload?.lead?.fullName !== 'Layla Mansour E2E' ||
        hitEn!.payload?.lead?.company !== 'Delta Logistics E2E' ||
        hitEn!.payload?.lead?.status !== 'New'
      ) {
        throw new Error(`EN webhook payload mismatch: ${JSON.stringify(hitEn?.payload)}`);
      }
      if (
        hitAr!.method !== 'POST' ||
        hitAr!.payload?.lead?.referenceId !== arRef ||
        hitAr!.payload?.lead?.locale !== 'ar' ||
        hitAr!.payload?.lead?.fullName !== 'كريم الشريف E2E' ||
        hitAr!.payload?.lead?.company !== 'شركة النيل للتقنية' ||
        hitAr!.payload?.lead?.status !== 'New'
      ) {
        throw new Error(`AR webhook payload mismatch: ${JSON.stringify(hitAr?.payload)}`);
      }

      tests.push({
        name: 'Tier 10.2: Submitting /contact (EN) & /ar/contact (AR) POSTs structured JSON to local mock webhook',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: `Verified insource.lead.created POSTs for ${enRef} (EN) and ${arRef} (AR)`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.2: Submitting /contact (EN) & /ar/contact (AR) POSTs structured JSON to local mock webhook',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 10.3 Verify Leads in /admin Inbox Table (Locale, Timestamp, Workflow Status & Synced Badge)
    const t3Start = Date.now();
    try {
      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="inbox"]');
      await page.waitForSelector('#inbox-leads-tbody', 4000);

      const rowInspect = await page.evaluate<{
        enId: string;
        arId: string;
        enHasLocale: boolean;
        arHasLocale: boolean;
        enHasTime: boolean;
        arHasTime: boolean;
        enStatus: string;
        arStatus: string;
        enSync: string;
        arSync: string;
      }>(`
        (() => {
          const rows = Array.from(document.querySelectorAll('#inbox-leads-tbody tr[data-lead-id]'));
          const findByRef = (ref) => rows.find((r) => (r.textContent || '').includes(ref));
          const enRow = findByRef(${JSON.stringify(enRef)});
          const arRow = findByRef(${JSON.stringify(arRef)});
          const enId = enRow?.getAttribute('data-lead-id') || '';
          const arId = arRow?.getAttribute('data-lead-id') || '';
          const enSelect = enRow?.querySelector('[data-lead-status-select]');
          const arSelect = arRow?.querySelector('[data-lead-status-select]');
          return {
            enId,
            arId,
            enHasLocale: Boolean(enRow && (enRow.textContent || '').includes('EN')),
            arHasLocale: Boolean(arRow && (arRow.textContent || '').includes('AR')),
            enHasTime: Boolean(enRow?.querySelector('time[datetime]')?.getAttribute('datetime')),
            arHasTime: Boolean(arRow?.querySelector('time[datetime]')?.getAttribute('datetime')),
            enStatus: enSelect instanceof HTMLSelectElement ? enSelect.value : '',
            arStatus: arSelect instanceof HTMLSelectElement ? arSelect.value : '',
            enSync: enRow?.querySelector('[data-lead-sync-badge]')?.textContent?.trim() || '',
            arSync: arRow?.querySelector('[data-lead-sync-badge]')?.textContent?.trim() || '',
          };
        })()
      `);

      if (!rowInspect.enId || !rowInspect.arId) {
        throw new Error(`Missing inbox rows for ${enRef} or ${arRef}: ${JSON.stringify(rowInspect)}`);
      }
      if (
        !rowInspect.enHasLocale ||
        !rowInspect.arHasLocale ||
        !rowInspect.enHasTime ||
        !rowInspect.arHasTime ||
        rowInspect.enStatus !== 'New' ||
        rowInspect.arStatus !== 'New' ||
        !rowInspect.enSync.includes('Synced') ||
        !rowInspect.arSync.includes('Synced')
      ) {
        throw new Error(`Inbox row attributes mismatch: ${JSON.stringify(rowInspect)}`);
      }

      enLeadId = rowInspect.enId;
      arLeadId = rowInspect.arId;

      tests.push({
        name: 'Tier 10.3: /admin Inbox displays EN & AR leads with locale, timestamp, New status & Synced badge',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Verified rows enLeadId=${enLeadId} and arLeadId=${arLeadId}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.3: /admin Inbox displays EN & AR leads with locale, timestamp, New status & Synced badge',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 10.4 Workflow Status Updates (Replied / Archived), Search/Filter & UTF-8 BOM CSV Export
    const t4Start = Date.now();
    try {
      if (!enLeadId || !arLeadId) {
        throw new Error('Missing lead IDs from step 10.3');
      }

      // Update EN lead status -> Replied -> verify persisted across reload -> Archived
      await page.select(`[data-lead-status-select="${enLeadId}"]`, 'Replied');
      await page.sleep(300);

      await page.navigate(`${ctx.baseUrl}/analytics/manage`, 250);
      await page.click('[data-admin-tab="inbox"]');
      await page.waitForSelector(`[data-lead-status-select="${enLeadId}"]`, 4000);

      const persistedStatus = await page.evaluate<string>(
        `document.querySelector('[data-lead-status-select="${enLeadId}"]')?.value || ''`
      );
      if (persistedStatus !== 'Replied') {
        throw new Error(`Expected persisted status "Replied" after reload, got "${persistedStatus}"`);
      }

      await page.select(`[data-lead-status-select="${enLeadId}"]`, 'Archived');
      await page.sleep(300);

      // Filter by Archived
      await page.select('#inbox-status-filter', 'Archived');
      await page.sleep(400);
      const filterCheck = await page.evaluate<{ hasEn: boolean; hasAr: boolean }>(`
        (() => ({
          hasEn: Boolean(document.querySelector('[data-lead-id="${enLeadId}"]')),
          hasAr: Boolean(document.querySelector('[data-lead-id="${arLeadId}"]')),
        }))()
      `);
      if (!filterCheck.hasEn || filterCheck.hasAr) {
        throw new Error(`Archived filter mismatch: ${JSON.stringify(filterCheck)}`);
      }
      await page.select('#inbox-status-filter', '');
      await page.sleep(350);

      // Search by Arabic company name
      await page.fill('#inbox-search-input', 'شركة النيل للتقنية');
      await page.sleep(450);
      const searchCheck = await page.evaluate<{ hasEn: boolean; hasAr: boolean }>(`
        (() => ({
          hasEn: Boolean(document.querySelector('[data-lead-id="${enLeadId}"]')),
          hasAr: Boolean(document.querySelector('[data-lead-id="${arLeadId}"]')),
        }))()
      `);
      if (searchCheck.hasEn || !searchCheck.hasAr) {
        throw new Error(`Search filter mismatch: ${JSON.stringify(searchCheck)}`);
      }
      await page.fill('#inbox-search-input', '');
      await page.sleep(350);

      // CSV Export Verification
      const csvHref = await page.evaluate<string>(`document.getElementById('export-csv-btn')?.getAttribute('href') || ''`);
      if (!csvHref.startsWith('/api/admin/leads/export.csv')) {
        throw new Error(`#export-csv-btn missing export href: "${csvHref}"`);
      }

      const authed = await createAuthedHttpClient(ctx);
      const csvRes = await authed.client.get('/api/admin/leads/export.csv');
      if (
        csvRes.status !== 200 ||
        !(csvRes.headers['content-type'] || '').includes('text/csv') ||
        !(csvRes.headers['content-disposition'] || '').includes('insource-leads.csv')
      ) {
        throw new Error(`CSV export HTTP headers invalid: status=${csvRes.status}`);
      }
      if (!csvRes.text.startsWith('\uFEFF')) {
        throw new Error('CSV export missing UTF-8 BOM (\\uFEFF) for Excel Arabic compatibility');
      }
      const csvBody = csvRes.text.slice(1);
      if (
        !csvBody.includes('Reference ID') ||
        !csvBody.includes(enRef) ||
        !csvBody.includes('Archived') ||
        !csvBody.includes(arRef) ||
        !csvBody.includes('كريم الشريف E2E')
      ) {
        throw new Error('CSV export missing expected headers or EN/AR lead rows');
      }

      tests.push({
        name: 'Tier 10.4: Lead status updates (Replied/Archived), search/status filter & UTF-8 BOM CSV export',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: 'Verified status persistence, Archived filter, Arabic company search, and BOM CSV download',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.4: Lead status updates (Replied/Archived), search/status filter & UTF-8 BOM CSV export',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }

    // 10.5 Webhook Failure (HTTP 500) Surfacing + One-Click Manual Retry Recovery
    const t5Start = Date.now();
    try {
      mock.setMode('error500');

      await page.navigate(`${ctx.baseUrl}/contact`, 300);
      await page.fill('#insource-contact-form input[name="fullName"]', 'Omar Retry E2E');
      await page.fill('#insource-contact-form input[name="email"]', 'omar.retry@example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'Retry Corp E2E');
      await page.fill('#insource-contact-form input[name="phone"]', '+201099887766');
      await page.fill('#insource-contact-form textarea[name="message"]', 'Testing webhook failure & manual retry.');
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);
      const retryRef = await page.evaluate<string>(`document.getElementById('confirm-ref')?.textContent?.trim() || ''`);

      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="inbox"]');
      await page.waitForSelector('#inbox-leads-tbody', 4000);

      const failedState = await page.evaluate<{ leadId: string; badge: string; errText: string }>(`
        (() => {
          const rows = Array.from(document.querySelectorAll('#inbox-leads-tbody tr[data-lead-id]'));
          const row = rows.find((r) => (r.textContent || '').includes(${JSON.stringify(retryRef)}));
          return {
            leadId: row?.getAttribute('data-lead-id') || '',
            badge: row?.querySelector('[data-lead-sync-badge]')?.textContent?.trim() || '',
            errText: row?.querySelector('[data-lead-sync-error]')?.textContent?.trim() || '',
          };
        })()
      `);

      if (!failedState.leadId || !failedState.badge.includes('Failed') || !failedState.errText.includes('500')) {
        throw new Error(`Expected Failed badge + HTTP 500 error in /admin Inbox, got ${JSON.stringify(failedState)}`);
      }

      // Restore mock server to HTTP 200 and click Retry Sync
      mock.setMode('ok');
      const hitsBeforeRetry = mock.hits.length;
      await page.click(`[data-lead-retry-btn="${failedState.leadId}"]`);

      let recovered = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 5000) {
        const badgeNow = await page.evaluate<string>(`
          document.querySelector('[data-lead-id="${failedState.leadId}"] [data-lead-sync-badge]')?.textContent?.trim() || ''
        `);
        if (mock.hits.length >= hitsBeforeRetry + 1 && badgeNow.includes('Synced')) {
          const lastHit = mock.hits[mock.hits.length - 1];
          if (lastHit?.payload?.lead?.referenceId === retryRef) {
            recovered = true;
            break;
          }
        }
        await page.sleep(150);
      }

      if (!recovered) {
        throw new Error('Manual [data-lead-retry-btn] click did not recover lead sync status to Synced');
      }

      tests.push({
        name: 'Tier 10.5: Mock webhook HTTP 500 surfaces Failed state & manual Retry Sync recovers to Synced',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: `Verified Failed (HTTP 500) -> manual retry -> Synced for ${retryRef}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.5: Mock webhook HTTP 500 surfaces Failed state & manual Retry Sync recovers to Synced',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }
  } finally {
    try {
      const authed = await createAuthedHttpClient(ctx);
      await authed.client.putJson(
        '/api/admin/settings',
        { webhookUrl: '', webhookSecret: '' },
        { 'x-csrf-token': authed.csrfToken }
      );
    } catch {}
    await mock.close();
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 10,
    name: 'Tier 10: Contact Inbox, CSV Export & Local Mock HTTP Webhook Sync',
    tests,
    durationMs: Date.now() - startTime,
  };
}
