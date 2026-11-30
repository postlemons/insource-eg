import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

function buildValidPng1x1(): Buffer {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf: Buffer): number => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  };
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  const rawScanline = Buffer.from([0x00, 0x95, 0xeb, 0x4b, 0xff]);
  const idat = zlib.deflateSync(rawScanline);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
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

export async function runTier9Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  if (!ctx.isManaged || !ctx.restartServer) {
    return {
      tier: 9,
      name: 'Tier 9: Protected /admin, Content/Media Editing & Restart Persistence',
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
  const pngBuf = buildValidPng1x1();
  const tmpPngPath = path.join(os.tmpdir(), `e2e-hero-${ts}.png`);
  let uploadedUrl: string | null = null;
  let uploadedAssetId: string | null = null;

  try {
    // 9.1 Unauthenticated Guards (302 / 401) & CSRF Enforcement (403)
    const t1Start = Date.now();
    try {
      const anon = new HttpClient(ctx.baseUrl);
      const adminGet = await anon.get('/admin');
      if (adminGet.status !== 302 || !(adminGet.headers.location || '').endsWith('/admin/login')) {
        throw new Error(`Expected unauthenticated GET /admin -> 302 /admin/login, got ${adminGet.status} (${adminGet.headers.location})`);
      }

      const unauthedChecks = await Promise.all([
        anon.get('/api/admin/content'),
        anon.postJson('/api/admin/media', {}),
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
        authed.client.postMultipart('/api/admin/media', {
          files: [{ fieldName: 'file', filename: 'x.png', contentType: 'image/png', data: pngBuf }],
        }),
      ]);
      for (const res of noCsrfChecks) {
        if (res.status !== 403 || res.json().code !== 'INVALID_CSRF') {
          throw new Error(`Expected missing CSRF -> 403 INVALID_CSRF, got ${res.status}: ${res.text}`);
        }
      }

      tests.push({
        name: 'Tier 9.1: Unauthenticated /admin -> 302 login, /api/admin/* -> 401 JSON, missing CSRF -> 403',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Verified 302 HTML redirect, 5 unauthenticated 401 endpoints, and 5 CSRF-protected 403 endpoints',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.1: Unauthenticated /admin -> 302 login, /api/admin/* -> 401 JSON, missing CSRF -> 403',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 9.2 Invalid & Valid Admin Login Flow via Browser
    const t2Start = Date.now();
    try {
      await page.clearSession();
      await page.setViewport(1440, 900, false);
      page.clearErrors();

      await page.navigate(`${ctx.baseUrl}/admin/login`, 250);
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
      if (!errCheck.path.includes('/admin/login') || !errCheck.hasErr || errCheck.errText.length === 0) {
        throw new Error(`Invalid login did not surface #admin-login-error: ${JSON.stringify(errCheck)}`);
      }

      // Valid login
      await page.fill('#admin-login-form input[name="username"]', ctx.adminUser);
      await page.fill('#admin-login-form input[name="password"]', ctx.adminPass);
      const okLoad = page.waitForLoad(10000);
      await page.click('#admin-login-form button[type="submit"]');
      await okLoad;
      await page.waitForSelector('#admin-nav', 5000);

      const tabsExist = await page.evaluate<boolean>(`
        Boolean(
          document.getElementById('admin-tab-analytics') &&
          document.getElementById('admin-tab-content') &&
          document.getElementById('admin-tab-blog') &&
          document.getElementById('admin-tab-inbox')
        )
      `);
      if (!tabsExist) {
        throw new Error('Admin dashboard missing one or more #admin-tab-* panels');
      }
      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors during admin login: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 9.2: Invalid credentials show #admin-login-error; valid credentials load #admin-nav & 4 tabs',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: 'Verified error banner on bad credentials and clean session login to /admin',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.2: Invalid credentials show #admin-login-error; valid credentials load #admin-nav & 4 tabs',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 9.3 Edit EN & AR home.hero Copy + Upload Valid PNG + Assign homeHeroImage Slot
    const t3Start = Date.now();
    try {
      await page.click('[data-admin-tab="content"]');
      await page.sleep(150);

      // Expand home.hero section and edit EN & AR headline (leave home.industries untouched!)
      await page.evaluate(`
        (() => {
          const sec = document.querySelector('[data-cms-section="home.hero"] .cms-section-toggle');
          if (sec instanceof HTMLInputElement) sec.checked = true;
        })()
      `);
      await page.fill('[data-cms-section="home.hero"] [data-cms-field="headline"][data-cms-locale="en"]', enHeadline);
      await page.fill('[data-cms-section="home.hero"] [data-cms-field="headline"][data-cms-locale="ar"]', arHeadline);

      // Write valid 1x1 PNG and upload via #admin-media-file-input + #admin-media-upload-btn
      fs.writeFileSync(tmpPngPath, pngBuf);
      const beforeUploadCount = await page.evaluate<number>(
        `document.querySelectorAll('#admin-media-gallery img[src^="/uploads/"]').length`
      );
      await page.uploadFile('#admin-media-file-input', tmpPngPath);
      await page.sleep(200);

      let currentCount = await page.evaluate<number>(
        `document.querySelectorAll('#admin-media-gallery img[src^="/uploads/"]').length`
      );
      if (currentCount <= beforeUploadCount) {
        await page.click('#admin-media-upload-btn');
      }

      const uploadWaitStart = Date.now();
      while (Date.now() - uploadWaitStart < 5000) {
        const latest = await page.evaluate<{ count: number; url: string; id: string }>(`
          (() => {
            const imgs = document.querySelectorAll('#admin-media-gallery img[src^="/uploads/"]');
            const firstCard = document.querySelector('#admin-media-gallery [data-media-card-id]');
            const firstImg = firstCard?.querySelector('img[src^="/uploads/"]');
            return {
              count: imgs.length,
              url: firstImg?.getAttribute('src') || '',
              id: firstCard?.getAttribute('data-media-card-id') || '',
            };
          })()
        `);
        if (latest.count > beforeUploadCount && latest.url.startsWith('/uploads/')) {
          uploadedUrl = latest.url;
          uploadedAssetId = latest.id;
          break;
        }
        await page.sleep(150);
      }

      if (!uploadedUrl) {
        throw new Error('Uploaded PNG did not appear in #admin-media-gallery');
      }

      // Assign uploadedUrl to media.slots.homeHeroImage (EN & AR)
      await page.evaluate(`
        (() => {
          const sec = document.querySelector('[data-cms-section="media.slots"] .cms-section-toggle');
          if (sec instanceof HTMLInputElement) sec.checked = true;
        })()
      `);
      await page.fill('[data-cms-section="media.slots"] [data-cms-field="homeHeroImage"][data-cms-locale="en"]', uploadedUrl);
      await page.fill('[data-cms-section="media.slots"] [data-cms-field="homeHeroImage"][data-cms-locale="ar"]', uploadedUrl);

      await page.click('#admin-save-content-btn');

      // Poll /api/admin/content until saved
      const authed = await createAuthedHttpClient(ctx);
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
            mediaSec?.en?.homeHeroImage === uploadedUrl
          ) {
            savedOk = true;
            break;
          }
        }
        await page.sleep(150);
      }

      if (!savedOk) {
        throw new Error('PUT /api/admin/content did not persist updated EN/AR hero copy & homeHeroImage');
      }

      tests.push({
        name: 'Tier 9.3: Edit EN & AR home.hero headline + upload PNG + assign homeHeroImage in /admin',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Saved EN/AR headlines and uploaded ${uploadedUrl}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.3: Edit EN & AR home.hero headline + upload PNG + assign homeHeroImage in /admin',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 9.4 Verify Public / (EN) & /ar (AR) Render Updated Copy + Uploaded PNG
    const t4Start = Date.now();
    try {
      if (!uploadedUrl) {
        throw new Error('No uploadedUrl available from step 9.3');
      }

      const anon = new HttpClient(ctx.baseUrl);
      const imgRes = await anon.get(uploadedUrl);
      if (imgRes.status !== 200 || !(imgRes.headers['content-type'] || '').includes('image/png')) {
        throw new Error(`Expected ${uploadedUrl} -> HTTP 200 image/png, got ${imgRes.status}`);
      }

      await page.navigate(`${ctx.baseUrl}/`, 350);
      const enCheck = await page.evaluate<{
        h1: string;
        imgLoaded: boolean;
        industriesIntact: boolean;
      }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(uploadedUrl)});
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
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(uploadedUrl)});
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
        name: 'Tier 9.4: Public / (EN) and /ar (AR) render edited headlines & uploaded PNG (HTTP 200, naturalWidth > 0)',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: `Verified EN/AR hero headlines + ${uploadedUrl} rendered on / and /ar`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.4: Public / (EN) and /ar (AR) render edited headlines & uploaded PNG (HTTP 200, naturalWidth > 0)',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }

    // 9.5 Restart Server & Re-Verify Persistence of Edited Copy + Uploaded Media
    const t5Start = Date.now();
    try {
      if (!uploadedUrl) {
        throw new Error('No uploadedUrl available for restart verification');
      }

      await ctx.restartServer();

      const anon = new HttpClient(ctx.baseUrl);
      const imgRes = await anon.get(uploadedUrl);
      if (imgRes.status !== 200) {
        throw new Error(`Uploaded asset ${uploadedUrl} lost after server restart (HTTP ${imgRes.status})`);
      }

      await page.navigate(`${ctx.baseUrl}/`, 350);
      const enPersisted = await page.evaluate<{ h1: string; imgLoaded: boolean }>(`
        (() => {
          const h1 = (document.querySelector('h1.hero-h1')?.textContent || '').replace(/\\s+/g, ' ').trim();
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(uploadedUrl)});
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
          const heroImg = Array.from(document.images).find((i) => i.getAttribute('src') === ${JSON.stringify(uploadedUrl)});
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
        name: 'Tier 9.5: Edited EN/AR landing copy & uploaded image persist across server restart',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: 'Confirmed SQLite CMS overrides and /uploads/*.png survive full server restart',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 9.5: Edited EN/AR landing copy & uploaded image persist across server restart',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }

    // 9.6 Reset Section Overrides & Delete Uploaded Test Media
    const t6Start = Date.now();
    try {
      const authed = await createAuthedHttpClient(ctx);
      const r1 = await authed.client.delete('/api/admin/content/home.hero', { 'x-csrf-token': authed.csrfToken });
      const r2 = await authed.client.delete('/api/admin/content/media.slots', { 'x-csrf-token': authed.csrfToken });
      if (r1.status !== 200 || r2.status !== 200) {
        throw new Error(`Resetting CMS overrides failed: hero=${r1.status}, media.slots=${r2.status}`);
      }
      if (uploadedAssetId) {
        const r3 = await authed.client.delete(`/api/admin/media/${uploadedAssetId}`, {
          'x-csrf-token': authed.csrfToken,
        });
        if (r3.status !== 200) {
          throw new Error(`Deleting uploaded test media failed with HTTP ${r3.status}`);
        }
        uploadedAssetId = null;
      }
      uploadedUrl = null;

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
        details: 'Reset home.hero & media.slots overrides and deleted test upload cleanly',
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
    if (fs.existsSync(tmpPngPath)) {
      try {
        fs.unlinkSync(tmpPngPath);
      } catch {}
    }
    if (uploadedUrl || uploadedAssetId) {
      try {
        const authed = await createAuthedHttpClient(ctx);
        await authed.client.delete('/api/admin/content/home.hero', { 'x-csrf-token': authed.csrfToken });
        await authed.client.delete('/api/admin/content/media.slots', { 'x-csrf-token': authed.csrfToken });
        if (uploadedAssetId) {
          await authed.client.delete(`/api/admin/media/${uploadedAssetId}`, { 'x-csrf-token': authed.csrfToken });
        }
      } catch {}
    }
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 9,
    name: 'Tier 9: Protected /admin, Content/Media Editing & Restart Persistence',
    tests,
    durationMs: Date.now() - startTime,
  };
}
