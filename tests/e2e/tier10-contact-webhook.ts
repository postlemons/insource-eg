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
    // 10.1 Configure Local Loopback Webhook URL in /admin Integrations Tab (Separated from Lead Inbox)
    const t1Start = Date.now();
    try {
      if (!mock.webhookUrl.startsWith('http://127.0.0.1:')) {
        throw new Error(`R5 violation: webhook URL must be loopback 127.0.0.1, got ${mock.webhookUrl}`);
      }

      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="integrations"]');
      await page.waitForSelector('#webhook-url-input', 4000);

      // Verify Google Sheets, Spam Rules & Webhook are strictly inside Integrations tab (not Lead Inbox)
      const placementCheck = await page.evaluate<{
        inIntegrations: boolean;
        inInbox: boolean;
      }>(`
        (() => {
          const integrations = document.getElementById('admin-tab-integrations');
          const inbox = document.getElementById('admin-tab-inbox');
          return {
            inIntegrations: Boolean(
              integrations?.querySelector('#google-sheets-sync-card') &&
              integrations?.querySelector('#spam-protection-card') &&
              integrations?.querySelector('#webhook-settings-form') &&
              integrations?.querySelector('#admin-tracking-form')
            ),
            inInbox: Boolean(
              inbox?.querySelector('#google-sheets-sync-card') ||
              inbox?.querySelector('#webhook-settings-form')
            ),
          };
        })()
      `);
      if (!placementCheck.inIntegrations || placementCheck.inInbox) {
        throw new Error(`Integrations isolation check failed: ${JSON.stringify(placementCheck)}`);
      }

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
        name: 'Tier 10.1: Configure local loopback (127.0.0.1) webhook in /admin Integrations tab (isolated from Inbox)',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: `Saved local mock endpoint ${mock.webhookUrl} inside #admin-tab-integrations`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.1: Configure local loopback (127.0.0.1) webhook in /admin Integrations tab (isolated from Inbox)',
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

    // 10.6 Smart Spam Quarantine (SEO Cold Pitch & Honeypot), 1-Click Not-Spam Restore & Dry-Run Tester
    const t6Start = Date.now();
    try {
      const hitsBeforeSpam = mock.hits.length;
      const seoSpamMessage =
        'Hi insource-eg.com ,\n\n' +
        "I recently came across your website and wanted to ask if you're looking to improve your online visibility.\n\n" +
        'We can help with SEO, Local SEO, Google Ads, Social Media Ads, and AI Search Optimization.\n\n' +
        'If interested, May I send you a quote & price list?\n\n' +
        'Regards\nRosabel Edney | Online Marketing Manager\n\n' +
        'You asked for help with: SEO, Google Ads, Meta / social ads, New website, Local SEO & Maps, AI search (GEO), Not sure yet';

      // Submit real SEO cold pitch on /contact
      await page.navigate(`${ctx.baseUrl}/contact`, 300);
      await page.fill('#insource-contact-form input[name="fullName"]', 'Rosabel Edney');
      await page.fill('#insource-contact-form input[name="email"]', 'rosabel@seo-pitch-example.com');
      await page.fill('#insource-contact-form input[name="company"]', 'RankFast SEO Agency');
      await page.fill('#insource-contact-form input[name="phone"]', '+15551234567');
      await page.fill('#insource-contact-form textarea[name="message"]', seoSpamMessage);
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);
      const spamRef = await page.evaluate<string>(`document.getElementById('confirm-ref')?.textContent?.trim() || ''`);
      if (!spamRef) {
        throw new Error('Silent quarantine did not render normal confirmation ref for submitter');
      }

      // Submit a honeypot-tripped bot message
      await page.navigate(`${ctx.baseUrl}/contact`, 300);
      await page.fill('#insource-contact-form input[name="fullName"]', 'Clean Looking Lead');
      await page.fill('#insource-contact-form input[name="email"]', 'bot@clean-domain.example');
      await page.fill('#insource-contact-form input[name="company"]', 'Bot Corp');
      await page.fill('#insource-contact-form input[name="phone"]', '+201001234567');
      await page.fill('#insource-contact-form textarea[name="message"]', 'Interested in customer support team.');
      await page.evaluate(`(() => {
        const hp = document.querySelector('#insource-contact-form input[name="websiteUrl"]');
        if (hp) hp.value = 'https://spam-bot.invalid';
      })()`);
      await page.click('#insource-contact-form button[type="submit"]');
      await page.waitForSelector('#contact-confirmation:not(.hidden)', 6000);
      const hpRef = await page.evaluate<string>(`document.getElementById('confirm-ref')?.textContent?.trim() || ''`);

      // Verify webhook was NOT triggered for either quarantined submission
      if (mock.hits.length !== hitsBeforeSpam) {
        throw new Error(`Expected 0 webhook calls for spam/honeypot leads, got ${mock.hits.length - hitsBeforeSpam}`);
      }

      // Verify default Active Inbox hides both quarantined leads, and Spam pill reveals them
      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="inbox"]');
      await page.waitForSelector('#inbox-leads-tbody', 4000);

      const activeViewCheck = await page.evaluate<{ hasSpamInActive: boolean; spamPillCount: string }>(`
        (() => ({
          hasSpamInActive: (document.getElementById('inbox-leads-tbody')?.textContent || '').includes(${JSON.stringify(spamRef)}),
          spamPillCount: document.getElementById('inbox-pill-spam-count')?.textContent?.trim() || '0',
        }))()
      `);
      if (activeViewCheck.hasSpamInActive || Number(activeViewCheck.spamPillCount) < 2) {
        throw new Error(`Spam quarantine active view check failed: ${JSON.stringify(activeViewCheck)}`);
      }

      // Switch to Spam pill and verify both quarantined leads appear with Blocked (Spam) badge
      await page.click('[data-inbox-pill="Spam"]');
      await page.sleep(450);

      const spamViewCheck = await page.evaluate<{
        spamLeadId: string;
        hasHpRef: boolean;
        syncBadge: string;
      }>(`
        (() => {
          const rows = Array.from(document.querySelectorAll('#inbox-leads-tbody tr[data-lead-id]'));
          const spamRow = rows.find((r) => (r.textContent || '').includes(${JSON.stringify(spamRef)}));
          const hpRow = rows.find((r) => (r.textContent || '').includes(${JSON.stringify(hpRef)}));
          return {
            spamLeadId: spamRow?.getAttribute('data-lead-id') || '',
            hasHpRef: Boolean(hpRow),
            syncBadge: spamRow?.querySelector('[data-lead-sync-badge]')?.textContent?.trim() || '',
          };
        })()
      `);
      if (!spamViewCheck.spamLeadId || !spamViewCheck.hasHpRef || !spamViewCheck.syncBadge.includes('Blocked')) {
        throw new Error(`Spam quarantine pill view check failed: ${JSON.stringify(spamViewCheck)}`);
      }

      // Click 1-click "Not spam" -> verify lead restores to New & fires webhook
      await page.click(`[data-lead-not-spam-btn="${spamViewCheck.spamLeadId}"]`);
      let restoredAndSynced = false;
      const restorePollStart = Date.now();
      while (Date.now() - restorePollStart < 5000) {
        if (mock.hits.length >= hitsBeforeSpam + 1) {
          const lastHit = mock.hits[mock.hits.length - 1];
          if (lastHit?.payload?.lead?.referenceId === spamRef && lastHit?.payload?.lead?.status === 'New') {
            restoredAndSynced = true;
            break;
          }
        }
        await page.sleep(150);
      }
      if (!restoredAndSynced) {
        throw new Error('Clicking "Not spam" did not restore lead to New and deliver to mock webhook');
      }

      // Verify dry-run tester API & retroactive spam scan endpoint
      const authed = await createAuthedHttpClient(ctx);
      const dryRunRes = await authed.client.postJson(
        '/api/admin/settings/test-spam',
        { fullName: 'Rosabel Edney', email: 'rosabel@seo.test', message: seoSpamMessage },
        { 'x-csrf-token': authed.csrfToken }
      );
      const dryRunData = dryRunRes.json<{ ok: boolean; result?: { isSpam: boolean; score: number; reasons: string[] } }>();
      if (dryRunRes.status !== 200 || !dryRunData.ok || !dryRunData.result?.isSpam || dryRunData.result.score < 50) {
        throw new Error(`Dry-run spam tester failed: ${JSON.stringify(dryRunData)}`);
      }

      const scanRes = await authed.client.postJson(
        '/api/admin/leads/scan-spam',
        {},
        { 'x-csrf-token': authed.csrfToken }
      );
      if (scanRes.status !== 200 || !scanRes.json<{ ok: boolean }>().ok) {
        throw new Error(`Retroactive scan-spam endpoint failed with HTTP ${scanRes.status}`);
      }

      tests.push({
        name: 'Tier 10.6: Smart spam & honeypot silently quarantine ads, block webhook, and support 1-click Not-Spam restore + dry-run test',
        passed: true,
        durationMs: Date.now() - t6Start,
        details: `Quarantined ${spamRef} (score ${dryRunData.result.score}) & honeypot ${hpRef}; restored ${spamRef} to New & synced`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 10.6: Smart spam & honeypot silently quarantine ads, block webhook, and support 1-click Not-Spam restore + dry-run test',
        passed: false,
        durationMs: Date.now() - t6Start,
        error: err.message,
      });
    }

    // 10.7 Multi-Provider Webhooks (Discord/Slack), Brute-Force IP Lockout, Alerts Tab & Unblock
    const t7Start = Date.now();
    const createdChannelIds: string[] = [];
    let adminAuthedForCleanup: { client: HttpClient; csrfToken: string } | null = null;
    try {
      const authed = await createAuthedHttpClient(ctx);
      adminAuthedForCleanup = authed;

      const discordMockUrl = mock.webhookUrl.replace('/hook', '/discord-alerts');
      const slackMockUrl = mock.webhookUrl.replace('/hook', '/slack-alerts');

      // Create Discord & Slack multi-provider channels subscribed to security + spam events
      const createDiscord = await authed.client.postJson(
        '/api/admin/webhooks',
        {
          name: 'Ops Discord Alerts',
          provider: 'discord',
          url: discordMockUrl,
          events: ['form.blocked', 'auth.login_failed', 'auth.ip_blocked', 'auth.login_success'],
        },
        { 'x-csrf-token': authed.csrfToken }
      );
      const createSlack = await authed.client.postJson(
        '/api/admin/webhooks',
        {
          name: 'Ops Slack Alerts',
          provider: 'slack',
          url: slackMockUrl,
          events: ['auth.ip_blocked', 'form.blocked'],
        },
        { 'x-csrf-token': authed.csrfToken }
      );
      const dData = createDiscord.json<{ ok: boolean; channel?: { id: string; provider: string } }>();
      const sData = createSlack.json<{ ok: boolean; channel?: { id: string; provider: string } }>();
      if (createDiscord.status !== 201 || !dData.channel?.id || createSlack.status !== 201 || !sData.channel?.id) {
        throw new Error(`Failed creating Discord/Slack channels: ${createDiscord.text} / ${createSlack.text}`);
      }
      createdChannelIds.push(dData.channel.id, sData.channel.id);

      // Test Discord channel delivery -> verify Discord embeds schema
      const testDiscordRes = await authed.client.postJson(
        `/api/admin/webhooks/${dData.channel.id}/test`,
        {},
        { 'x-csrf-token': authed.csrfToken }
      );
      if (testDiscordRes.status !== 200 || !testDiscordRes.json<{ ok: boolean; result?: { ok: boolean } }>().result?.ok) {
        throw new Error(`Discord channel test failed: ${testDiscordRes.text}`);
      }
      const discordTestHit = mock.hits.find((h) => h.url === '/discord-alerts' && Array.isArray(h.payload?.embeds));
      if (!discordTestHit) {
        throw new Error('Discord webhook delivery did not format payload with embeds[]');
      }

      // Configure lockout threshold to 3 attempts and trigger brute-force lockout from a fresh unauthed client
      await authed.client.putJson(
        '/api/admin/settings',
        { loginMaxAttempts: 3, loginWindowMinutes: 15, loginBlockMinutes: 30 },
        { 'x-csrf-token': authed.csrfToken }
      );

      const attacker = new HttpClient(ctx.baseUrl);
      const fpStub = JSON.stringify({ tz: 'Africa/Cairo', screen: '1440x900', webgl: 'E2E GPU' });
      let got429 = false;
      for (let i = 0; i < 4; i++) {
        const res = await attacker.postJson(
          '/analytics/manage/login',
          { username: 'attacker_e2e', password: 'wrong-password-' + i, _clientFp: fpStub },
          { Accept: 'application/json' }
        );
        if (res.status === 429) {
          const errJson = res.json<{ code?: string }>();
          if (errJson.code === 'IP_BLOCKED') {
            got429 = true;
            break;
          }
        }
      }
      if (!got429) {
        throw new Error('Brute-force login attempts did not trigger HTTP 429 IP_BLOCKED lockout');
      }

      // Verify Discord & Slack received formatted IP_BLOCKED warning embeds/attachments
      const discordBlockHit = mock.hits.find(
        (h) =>
          h.url === '/discord-alerts' &&
          h.headers['x-insource-event'] === 'insource.auth.ip_blocked' &&
          Array.isArray(h.payload?.embeds) &&
          String(h.payload.embeds[0]?.title || '').includes('IP Blocked')
      );
      const slackBlockHit = mock.hits.find(
        (h) =>
          h.url === '/slack-alerts' &&
          h.headers['x-insource-event'] === 'insource.auth.ip_blocked' &&
          Array.isArray(h.payload?.attachments)
      );
      if (!discordBlockHit || !slackBlockHit) {
        throw new Error(
          `Expected Discord embed + Slack attachment for auth.ip_blocked; discord=${Boolean(discordBlockHit)}, slack=${Boolean(slackBlockHit)}`
        );
      }

      // Verify Alerts API & Alerts UI tab display blocked forms, failed logins, IP blocks, and successful logins with fingerprints
      const alertsRes = await authed.client.get('/api/admin/security/alerts?range=30d');
      const alertsJson = alertsRes.json<{
        ok: boolean;
        security?: {
          blockedIps: Array<{ ip: string; active: boolean }>;
          counts: { formBlocked: number; loginFailed: number; loginSuccess: number; activeIpBlocks: number };
          alerts: Array<{ eventType: string; fingerprintHash: string; ip: string }>;
        };
      }>();
      if (
        alertsRes.status !== 200 ||
        !alertsJson.security ||
        alertsJson.security.counts.formBlocked < 1 ||
        alertsJson.security.counts.loginFailed < 3 ||
        alertsJson.security.counts.loginSuccess < 1 ||
        alertsJson.security.counts.activeIpBlocks < 1 ||
        !alertsJson.security.alerts.every((a) => Boolean(a.fingerprintHash))
      ) {
        throw new Error(`Security alerts summary missing expected events/fingerprints: ${JSON.stringify(alertsJson.security?.counts)}`);
      }

      const blockedIp = alertsJson.security.blockedIps[0]?.ip || '127.0.0.1';

      // Verify Alerts UI tab renders & 1-click Unblock lifts the lockout!
      await page.click('[data-admin-tab="alerts"]');
      await page.waitForSelector('#alerts-tbody', 4000);
      await page.sleep(400);
      const alertsUiCheck = await page.evaluate<{ hasBlockedIp: boolean; rowsCount: number }>(`
        (() => ({
          hasBlockedIp: (document.getElementById('alerts-blocked-ips-list')?.textContent || '').includes(${JSON.stringify(blockedIp)}),
          rowsCount: document.querySelectorAll('#alerts-tbody tr[data-alert-id]').length,
        }))()
      `);
      if (!alertsUiCheck.hasBlockedIp || alertsUiCheck.rowsCount < 4) {
        throw new Error(`Alerts UI tab check failed: ${JSON.stringify(alertsUiCheck)}`);
      }

      // Unblock via 1-click button and confirm login works again
      await page.click(`[data-unblock-ip="${blockedIp}"]`);
      await page.sleep(500);
      const postUnblockLogin = await attacker.postJson(
        '/analytics/manage/login',
        { username: ctx.adminUser, password: ctx.adminPass, _clientFp: fpStub },
        { Accept: 'application/json' }
      );
      if (postUnblockLogin.status !== 200) {
        throw new Error(`Login after unblocking ${blockedIp} failed with HTTP ${postUnblockLogin.status}: ${postUnblockLogin.text}`);
      }

      // Restore default lockout threshold & remove test channels
      await authed.client.putJson(
        '/api/admin/settings',
        { loginMaxAttempts: 5 },
        { 'x-csrf-token': authed.csrfToken }
      );
      for (const chId of createdChannelIds) {
        await authed.client.delete(`/api/admin/webhooks/${chId}`, { 'x-csrf-token': authed.csrfToken });
      }

      tests.push({
        name: 'Tier 10.7: Multi-provider Discord/Slack webhooks, brute-force IP lockout (HTTP 429), Alerts tab fingerprints & 1-click Unblock',
        passed: true,
        durationMs: Date.now() - t7Start,
        details: `Verified Discord embeds + Slack attachments, locked & unblocked ${blockedIp}, and audited ${alertsUiCheck.rowsCount} alert rows`,
      });
    } catch (err: any) {
      // Ensure loopback is never left locked out if assertion fails
      try {
        if (adminAuthedForCleanup) {
          await adminAuthedForCleanup.client.delete('/api/admin/security/blocked-ips/127.0.0.1', {
            'x-csrf-token': adminAuthedForCleanup.csrfToken,
          });
          for (const chId of createdChannelIds) {
            await adminAuthedForCleanup.client.delete(`/api/admin/webhooks/${chId}`, {
              'x-csrf-token': adminAuthedForCleanup.csrfToken,
            });
          }
        }
      } catch {}
      tests.push({
        name: 'Tier 10.7: Multi-provider Discord/Slack webhooks, brute-force IP lockout (HTTP 429), Alerts tab fingerprints & 1-click Unblock',
        passed: false,
        durationMs: Date.now() - t7Start,
        error: err.message,
      });
    }
  } finally {
    try {
      const authed = await createAuthedHttpClient(ctx);
      await authed.client.delete('/api/admin/security/blocked-ips/127.0.0.1', {
        'x-csrf-token': authed.csrfToken,
      });
      await authed.client.putJson(
        '/api/admin/settings',
        { webhookUrl: '', webhookSecret: '', loginMaxAttempts: 5 },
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
