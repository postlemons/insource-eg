import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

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

export async function runTier9Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  if (!ctx.isManaged || !ctx.restartServer) {
    return {
      tier: 9,
      name: 'Tier 9: Protected /analytics/manage, Stateless CMS & MongoDB Persistence',
      tests: [
        {
          name: 'Tier 9.0: Managed server mode pre-check',
          passed: false,
          durationMs: Date.now() - startTime,
          error: 'Tier 9 requires managed server mode for restart persistence testing',
        },
      ],
      durationMs: Date.now() - startTime,
    };
  }

  const ts = Date.now();
  const enHeadline = `E2E HERO SCALE VERIFIED ${ts}`;
  const arHeadline = `نمو تشغيلي موثق ${ts}`;
  const swappedStaticHero = '/images/editorial/service-strategy.webp';
  let modifiedCms = false;

  try {
    // 9.1 Legacy /admin 404, /analytics/manage Guards (302 / 401), CSRF Enforcement (403) & Removed /media (404)
    const t1Start = Date.now();
    try {
      const anon = new HttpClient(ctx.baseUrl);

      const legacyAdminGet = await anon.get('/admin');
      if (legacyAdminGet.status !== 404) {
        throw new Error(`Expected legacy /admin to return 404, got ${legacyAdminGet.status}`);
      }

      const manageGet = await anon.get('/analytics/manage');
      if (
        manageGet.status !== 302 ||
        !(manageGet.headers.location || '').endsWith('/analytics/manage/login')
      ) {
        throw new Error(
          `Expected unauthenticated GET /analytics/manage -> 302 /analytics/manage/login, got ${manageGet.status} (${manageGet.headers.location})`
        );
      }

      const unauthedChecks = await Promise.all([
        anon.get('/api/admin/content'),
        anon.putJson('/api/admin/content/home.hero', { en: {}, ar: {} }),
        anon.patchJson('/api/admin/leads/000', { status: 'Replied' }),
        anon.delete('/api/admin/posts/000'),
      ]);
      for (const res of unauthedChecks) {
        if (res.status !== 401 || !(res.headers['content-type'] || '').includes('application/json')) {
          throw new Error(`Expected unauthenticated /api/admin/* -> 401 JSON, got ${res.status}`);
        }
        if (res.json().ok !== false) {
          throw new Error('Expected ok: false on 401 JSON response');
        }
      }

      // Authenticated requests missing CSRF token must return 403 INVALID_CSRF
      const authed = await createAuthedHttpClient(ctx);
      const noCsrfChecks = await Promise.all([
        authed.client.postJson('/api/admin/posts', { titleEn: 'x' }),
        authed.client.putJson('/api/admin/content/home.hero', { en: {}, ar: {} }),
        authed.client.patchJson('/api/admin/leads/000', { status: 'Replied' }),
        authed.client.delete('/api/admin/content/home.hero'),
      ]);
      for (const res of noCsrfChecks) {
        if (res.status !== 403 || res.json().code !== 'INVALID_CSRF') {
          throw new Error(`Expected missing CSRF -> 403 INVALID_CSRF, got ${res.status}: ${res.text}`);
        }
      }

      // Custom media upload routes must be completely removed (404)
      const mediaGet = await authed.client.get('/api/admin/media');
      const mediaPost = await authed.client.postJson(
        '/api/admin/media',
        { filename: 'x.png', dataBase64: 'AA==' },
        { 'x-csrf-token': authed.csrfToken }
      );
      if (mediaGet.status !== 404 || mediaPost.status !== 404) {
        throw new Error(
          `Expected stripped /api/admin/media endpoints to return 404, got GET=${mediaGet.status}, POST=${mediaPost.status}`
        );
      }

      tests.push({
        name: 'Tier 9.1: /admin -> 404, /analytics/manage -> 302, /api/admin/* -> 401/403, /api/admin/media -> 404',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Verified legacy /admin unmounted, /analytics/manage auth, CSRF 403, and removed /api/admin/media',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.1: /admin -> 404, /analytics/manage -> 302, /api/admin/* -> 401/403, /api/admin/media -> 404',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 9.2 Invalid & Valid Login Flow via /analytics/manage/login Browser UI
    const t2Start = Date.now();
    try {
      await page.clearSession();
      await page.setViewport(1440, 900, false);
      page.clearErrors();

      await page.navigate(`${ctx.baseUrl}/analytics/manage/login`, 250);
      await page.waitForSelector('#admin-login-form');
      await page.fill('#admin-login-form input[name="username"]', 'wrong-user');
      await page.fill('#admin-login-form input[name="password"]', 'wrong-password');
      const badLoad = page.waitForLoad(10000);
      await page.click('#admin-login-form button[type="submit"]');
      await badLoad;
      await page.sleep(150);

      const errCheck = await page.evaluate<{ path: string; hasErr: boolean; errText: string }>(`
        (() => {
          const el = document.getElementById('admin-login-error');
          return {
            path: window.location.pathname,
            hasErr: Boolean(el && !el.classList.contains('hidden')),
            errText: el?.textContent?.trim() || '',
          };
        })()
      `);
      if (!errCheck.path.includes('/analytics/manage/login') || !errCheck.hasErr || errCheck.errText.length === 0) {
        throw new Error(`Invalid login did not surface #admin-login-error: ${JSON.stringify(errCheck)}`);
      }

      // Valid login
      await page.fill('#admin-login-form input[name="username"]', ctx.adminUser);
      await page.fill('#admin-login-form input[name="password"]', ctx.adminPass);
      const okLoad = page.waitForLoad(10000);
      await page.click('#admin-login-form button[type="submit"]');
      await okLoad;
      await page.waitForSelector('#admin-nav', 5000);

      const uiState = await page.evaluate<{
        path: string;
        tabsExist: boolean;
        hasWeirdIntegrationsDot: boolean;
        hasUploadInput: boolean;
      }>(`
        (() => ({
          path: window.location.pathname,
          tabsExist: Boolean(
            document.getElementById('admin-tab-analytics') &&
            document.getElementById('admin-tab-traffic') &&
            document.getElementById('admin-tab-alerts') &&
            document.getElementById('admin-tab-content') &&
            document.getElementById('admin-tab-blog') &&
            document.getElementById('admin-tab-inbox') &&
            document.getElementById('admin-tab-integrations')
          ),
          hasWeirdIntegrationsDot: Boolean(document.getElementById('admin-nav-integrations-dot')),
          hasUploadInput: Boolean(
            document.getElementById('admin-media-file-input') ||
            document.getElementById('admin-media-upload-btn') ||
            document.getElementById('blog-featured-upload-btn') ||
            document.getElementById('picker-inline-upload-btn')
          ),
        }))()
      `);
      if (uiState.path !== '/analytics/manage' || !uiState.tabsExist || uiState.hasWeirdIntegrationsDot || uiState.hasUploadInput) {
        throw new Error(`Admin dashboard shell check failed: ${JSON.stringify(uiState)}`);
      }
      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors during admin login: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 9.2: Invalid/valid login at /analytics/manage/login loads 7 tabs (incl. Traffic & Alerts) with zero upload UI & no dot on Integrations',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: 'Verified 7 tabs, removed Integrations dot, and clean stateless dashboard at /analytics/manage',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.2: Invalid/valid login at /analytics/manage/login loads 7 tabs (incl. Traffic & Alerts) with zero upload UI & no dot on Integrations',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 9.3 Edit EN & AR home.hero Copy + Assign Static Built-in Image to homeHeroImage Slot
    const t3Start = Date.now();
    try {
      await page.click('[data-admin-tab="content"]');
      await page.sleep(150);

      // Verify /uploads/ paths are rejected by API validation
      const authed = await createAuthedHttpClient(ctx);
      const badUploadRef = await authed.client.putJson(
        '/api/admin/content/media.slots',
        {
          en: { homeHeroImage: '/uploads/forbidden.png' },
          ar: { homeHeroImage: '/uploads/forbidden.png' },
        },
        { 'x-csrf-token': authed.csrfToken }
      );
      if (badUploadRef.status !== 400) {
        throw new Error(`Expected /uploads/ image path in CMS to return 400, got ${badUploadRef.status}`);
      }

      // Expand home.hero section and edit EN & AR headline
      await page.evaluate(`
        (() => {
          const sec = document.querySelector('[data-cms-section="home.hero"] .cms-section-toggle');
          if (sec instanceof HTMLInputElement) sec.checked = true;
        })()
      `);
      await page.fill('[data-cms-section="home.hero"] [data-cms-field="headline"][data-cms-locale="en"]', enHeadline);
      await page.fill('[data-cms-section="home.hero"] [data-cms-field="headline"][data-cms-locale="ar"]', arHeadline);

      // Assign built-in static image to media.slots.homeHeroImage (EN & AR)
      await page.evaluate(`
        (() => {
          const sec = document.querySelector('[data-cms-section="media.slots"] .cms-section-toggle');
          if (sec instanceof HTMLInputElement) sec.checked = true;
        })()
      `);
      await page.fill(
        '[data-cms-section="media.slots"] [data-cms-field="homeHeroImage"][data-cms-locale="en"]',
        swappedStaticHero
      );
      await page.fill(
        '[data-cms-section="media.slots"] [data-cms-field="homeHeroImage"][data-cms-locale="ar"]',
        swappedStaticHero
      );

      await page.click('#admin-save-content-btn');

      // Poll /api/admin/content until saved in MongoDB
      let savedOk = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 5000) {
        const res = await authed.client.get('/api/admin/content');
        if (res.status === 200) {
          const data = res.json<{ ok: boolean; sections: any[] }>();
          const heroSec = (data.sections || []).find((s) => s.sectionKey === 'home.hero');
          const mediaSec = (data.sections || []).find((s) => s.sectionKey === 'media.slots');
          if (
            heroSec?.en?.headline === enHeadline &&
            heroSec?.ar?.headline === arHeadline &&
            mediaSec?.en?.homeHeroImage === swappedStaticHero
          ) {
            savedOk = true;
            modifiedCms = true;
            break;
          }
        }
        await page.sleep(150);
      }

      if (!savedOk) {
        throw new Error('PUT /api/admin/content did not persist updated EN/AR hero copy & homeHeroImage');
      }

      tests.push({
        name: 'Tier 9.3: Edit EN & AR home.hero headline + assign static /images/ hero slot in /analytics/manage',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Saved EN/AR headlines and ${swappedStaticHero}; verified /uploads/ rejected with HTTP 400`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.3: Edit EN & AR home.hero headline + assign static /images/ hero slot in /analytics/manage',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 9.4 Verify Public / (EN) & /ar (AR) Render Updated Copy + Static Image
    const t4Start = Date.now();
    try {
      await page.navigate(`${ctx.baseUrl}/`, 350);
      const enCheck = await page.evaluate<{
        h1: string;
        imgLoaded: boolean;
        industriesIntact: boolean;
      }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(swappedStaticHero)});
          const bodyUpper = document.body.textContent?.toUpperCase() || '';
          return {
            h1,
            imgLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
            industriesIntact: bodyUpper.includes('TAILORED FRAMEWORKS') || bodyUpper.includes('INDUSTRIES'),
          };
        })()
      `);
      if (!enCheck.h1.includes(enHeadline) || !enCheck.imgLoaded || !enCheck.industriesIntact) {
        throw new Error(`Public / verification failed: ${JSON.stringify(enCheck)}`);
      }

      await page.navigate(`${ctx.baseUrl}/ar`, 350);
      const arCheck = await page.evaluate<{ dir: string; h1: string; imgLoaded: boolean }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(swappedStaticHero)});
          return {
            dir: document.documentElement.getAttribute('dir') || '',
            h1,
            imgLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
          };
        })()
      `);
      if (arCheck.dir !== 'rtl' || !arCheck.h1.includes(arHeadline) || !arCheck.imgLoaded) {
        throw new Error(`Public /ar verification failed: ${JSON.stringify(arCheck)}`);
      }

      tests.push({
        name: 'Tier 9.4: Public / (EN) and /ar (AR) render edited headlines & swapped static image',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: `Verified EN/AR hero headlines + ${swappedStaticHero} rendered on / and /ar`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.4: Public / (EN) and /ar (AR) render edited headlines & swapped static image',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }

    // 9.5 Restart Server & Re-Verify MongoDB Persistence of Edited Copy + Image Slot
    const t5Start = Date.now();
    try {
      await ctx.restartServer();

      await page.navigate(`${ctx.baseUrl}/`, 350);
      const enPersisted = await page.evaluate<{ h1: string; imgLoaded: boolean }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(swappedStaticHero)});
          return {
            h1,
            imgLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
          };
        })()
      `);
      if (!enPersisted.h1.includes(enHeadline) || !enPersisted.imgLoaded) {
        throw new Error(`After restart, / did not persist EN headline or image: ${JSON.stringify(enPersisted)}`);
      }

      await page.navigate(`${ctx.baseUrl}/ar`, 350);
      const arPersisted = await page.evaluate<{ h1: string; imgLoaded: boolean }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(swappedStaticHero)});
          return {
            h1,
            imgLoaded: Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0),
          };
        })()
      `);
      if (!arPersisted.h1.includes(arHeadline) || !arPersisted.imgLoaded) {
        throw new Error(`After restart, /ar did not persist AR headline or image: ${JSON.stringify(arPersisted)}`);
      }

      tests.push({
        name: 'Tier 9.5: Edited EN/AR landing copy & image slot persist in MongoDB across server restart',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: 'Confirmed MongoDB CMS overrides survive full server restart',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.5: Edited EN/AR landing copy & image slot persist in MongoDB across server restart',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }

    // 9.6 Reset Section Overrides & Restore Baseline
    const t6Start = Date.now();
    try {
      const authed = await createAuthedHttpClient(ctx);
      const r1 = await authed.client.delete('/api/admin/content/home.hero', { 'x-csrf-token': authed.csrfToken });
      const r2 = await authed.client.delete('/api/admin/content/media.slots', { 'x-csrf-token': authed.csrfToken });
      if (r1.status !== 200 || r2.status !== 200) {
        throw new Error(`Resetting CMS overrides failed: hero=${r1.status}, media.slots=${r2.status}`);
      }
      modifiedCms = false;

      await page.navigate(`${ctx.baseUrl}/`, 300);
      const restored = await page.evaluate<{ h1: string; defaultHeroImg: boolean }>(`
        (() => ({
          h1: (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim(),
          defaultHeroImg: Array.from(document.images).some((i) => i.getAttribute('src') === '/images/brand-hero.webp'),
        }))()
      `);
      if (restored.h1.includes(enHeadline) || !restored.defaultHeroImg) {
        throw new Error(`Baseline hero copy/image was not restored after reset: ${JSON.stringify(restored)}`);
      }

      tests.push({
        name: 'Tier 9.6: Section reset restores baseline EN/AR copy & /images/brand-hero.webp cleanly',
        passed: true,
        durationMs: Date.now() - t6Start,
        details: 'Reset home.hero & media.slots MongoDB overrides cleanly',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.6: Section reset restores baseline EN/AR copy & /images/brand-hero.webp cleanly',
        passed: false,
        durationMs: Date.now() - t6Start,
        error: err.message,
      });
    }
  } finally {
    if (modifiedCms) {
      try {
        const authed = await createAuthedHttpClient(ctx);
        await authed.client.delete('/api/admin/content/home.hero', { 'x-csrf-token': authed.csrfToken });
        await authed.client.delete('/api/admin/content/media.slots', { 'x-csrf-token': authed.csrfToken });
      } catch {}
    }
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 9,
    name: 'Tier 9: Protected /analytics/manage, Stateless CMS & MongoDB Persistence',
    tests,
    durationMs: Date.now() - startTime,
  };
}
