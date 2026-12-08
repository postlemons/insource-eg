import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

const SEEDED_SLUGS = [
  'bant-qualification-cairo-outbound-pods',
  'sub-25s-omnichannel-cx-egypt-gcc',
  'healthcare-patient-retention-gcc-clinics',
  '14-day-dedicated-pod-deployment',
];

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

export async function runTier6Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  if (!ctx.isManaged || !ctx.restartServer) {
    return {
      tier: 6,
      name: 'Tier 6: Bilingual Blog Experience, Admin Publishing & Restart Persistence',
      tests: [
        {
          name: 'Tier 6.0: Managed server mode pre-check',
          passed: false,
          durationMs: Date.now() - startTime,
          error: 'Tier 6 requires managed server mode for restart persistence testing',
        },
      ],
      durationMs: Date.now() - startTime,
    };
  }

  const ts = Date.now();
  const testSlug = `e2e-gcc-cx-dispatch-${ts}`;
  const testTitleEn = `Dedicated GCC Omnichannel Dispatch ${ts}`;
  const testTitleAr = `تقرير تشغيلي لمنظومة خدمة عملاء الخليج ${ts}`;
  const testExcerptEn = 'Field telemetry from bilingual Cairo CX pods supporting enterprise GCC SLAs.';
  const testExcerptAr = 'بيانات تشغيلية مباشرة من فرق القاهرة ثنائية اللغة لدعم اتفاقيات مستوى الخدمة في الخليج.';
  const testBodyEn = `## Operational Telemetry\n\nSub-25-second omnichannel response requires dedicated queue ownership rather than shared agent pools.\n\n- **98.4%** QA calibration adherence\n- **14-day** structured pod launch`;
  const testBodyAr = `## القياس التشغيلي الميداني\n\nيتطلب تحقيق استجابة أقل من ٢٥ ثانية تخصيص فرق مستقلة بدلاً من الطوابير المشتركة.\n\n- **٩٨.٤٪** التزام بمعايير الجودة\n- **١٤ يوماً** لإطلاق الفريق التشغيلي`;
  let createdPostId: string | null = null;

  try {
    // 6.1 Seeded EN & AR Blog Routes, Navigation Integration & Structured Data
    const t1Start = Date.now();
    try {
      const anon = new HttpClient(ctx.baseUrl);
      const routesToVerify = [
        '/blog',
        '/ar/blog',
        ...SEEDED_SLUGS.map((s) => `/blog/${s}`),
        ...SEEDED_SLUGS.map((s) => `/ar/blog/${s}`),
      ];

      for (const route of routesToVerify) {
        const res = await anon.get(route);
        if (res.status !== 200) {
          throw new Error(`Expected HTTP 200 on ${route}, got ${res.status}`);
        }
        if (!res.text.includes('rel="canonical"')) {
          throw new Error(`Missing canonical link on ${route}`);
        }
        if (!res.text.includes('hreflang="en"') || !res.text.includes('hreflang="ar"') || !res.text.includes('hreflang="x-default"')) {
          throw new Error(`Missing hreflang tags on ${route}`);
        }
        if (!res.text.includes('application/ld+json')) {
          throw new Error(`Missing JSON-LD on ${route}`);
        }
        if (route.includes('/blog/') && !res.text.includes('"BlogPosting"')) {
          throw new Error(`Missing BlogPosting schema on detail route ${route}`);
        }
        if (/lorem ipsum/i.test(res.text)) {
          throw new Error(`Placeholder Lorem Ipsum detected on ${route}`);
        }
      }

      // Check global navbar & footer links on / and /ar
      const enHome = await anon.get('/');
      if (!enHome.text.includes('href="/blog"')) {
        throw new Error('Global navigation/footer on / missing href="/blog"');
      }
      const arHome = await anon.get('/ar');
      if (!arHome.text.includes('href="/ar/blog"')) {
        throw new Error('Global navigation/footer on /ar missing href="/ar/blog"');
      }

      tests.push({
        name: 'Tier 6.1: /blog, /ar/blog & all 4 seeded EN/AR articles return HTTP 200 with BlogPosting SEO',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: `Verified ${routesToVerify.length} EN/AR blog routes + navbar/footer links`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 6.1: /blog, /ar/blog & all 4 seeded EN/AR articles return HTTP 200 with BlogPosting SEO',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 6.2 Editorial Rendering, Category Filtering, Dual Themes & Zero Overflow
    const t2Start = Date.now();
    try {
      await page.clearSession();
      await page.setReducedMotion(false);
      page.clearErrors();

      for (const vp of [
        { width: 1440, height: 900, mobile: false },
        { width: 375, height: 812, mobile: true },
      ]) {
        await page.setViewport(vp.width, vp.height, vp.mobile);
        for (const urlPath of ['/blog', '/ar/blog', `/blog/${SEEDED_SLUGS[0]}`, `/ar/blog/${SEEDED_SLUGS[0]}`]) {
          await page.navigate(`${ctx.baseUrl}${urlPath}`, 300);
          for (const theme of ['insource-dark', 'winter'] as const) {
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
            await page.sleep(80);
            const check = await page.evaluate<{
              scrollWidth: number;
              innerWidth: number;
              dir: string;
              cardCount: number;
              hasFilter: boolean;
              hasProgress: boolean;
              hasBodyH2: boolean;
            }>(`
              (() => ({
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                dir: document.documentElement.getAttribute('dir') || '',
                cardCount: document.querySelectorAll('.blog-dispatch-card').length,
                hasFilter: Boolean(document.getElementById('blog-category-filter')),
                hasProgress: Boolean(document.getElementById('blog-reading-progress')),
                hasBodyH2: Boolean(document.querySelector('#blog-article-body h2')),
              }))()
            `);

            if (check.scrollWidth > check.innerWidth) {
              throw new Error(
                `Overflow on ${urlPath} at ${vp.width}px [${theme}]: scrollWidth=${check.scrollWidth} > innerWidth=${check.innerWidth}`
              );
            }
            const expectedDir = urlPath.startsWith('/ar') ? 'rtl' : 'ltr';
            if (check.dir !== expectedDir) {
              throw new Error(`Expected dir="${expectedDir}" on ${urlPath}, got "${check.dir}"`);
            }
            if (urlPath.endsWith('/blog')) {
              if (!check.hasFilter || check.cardCount < 4) {
                throw new Error(`Expected #blog-category-filter and >=4 .blog-dispatch-card on ${urlPath}, got count=${check.cardCount}`);
              }
            } else {
              if (!check.hasProgress || !check.hasBodyH2) {
                throw new Error(`Detail route ${urlPath} missing #blog-reading-progress or rendered <h2> prose`);
              }
            }
          }
        }
      }

      // Test search query filter on /blog?q=BANT
      await page.setViewport(1440, 900, false);
      await page.navigate(`${ctx.baseUrl}/blog?q=BANT`, 250);
      const searchMatchCount = await page.evaluate<number>(
        `document.querySelectorAll('.blog-dispatch-card').length`
      );
      if (searchMatchCount < 1 || searchMatchCount >= 4) {
        throw new Error(`Expected filtered card count (1..3) for /blog?q=BANT, got ${searchMatchCount}`);
      }

      const errs = page.getErrors();
      if (errs.length > 0) {
        throw new Error(`Captured browser errors on blog routes: ${errs.map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 6.2: Editorial layout, category/search filter, dual themes & zero overflow (375px & 1440px)',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: 'Verified /blog, /ar/blog & detail prose in insource-dark & winter at 375px and 1440px',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 6.2: Editorial layout, category/search filter, dual themes & zero overflow (375px & 1440px)',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 6.3 Create & Publish Bilingual Post via /admin UI
    const t3Start = Date.now();
    try {
      await page.setViewport(1440, 900, false);
      page.clearErrors();
      await loginViaAdminUi(page, ctx);

      await page.click('[data-admin-tab="blog"]');
      await page.waitForSelector('#admin-blog-form', 4000);
      await page.click('#admin-new-post-btn');

      await page.select('#blog-status-select', 'published');
      await page.fill('#blog-slug-input', testSlug);
      await page.fill('#blog-cat-en', 'GCC Operations');
      await page.fill('#blog-title-en', testTitleEn);
      await page.fill('#blog-excerpt-en', testExcerptEn);
      await page.fill('#blog-body-en', testBodyEn);

      await page.fill('#blog-cat-ar', 'عمليات الخليج');
      await page.fill('#blog-title-ar', testTitleAr);
      await page.fill('#blog-excerpt-ar', testExcerptAr);
      await page.fill('#blog-body-ar', testBodyAr);

      await page.click('#admin-save-post-btn');

      // Poll API & table until created post appears
      const authed = await createAuthedHttpClient(ctx);
      let foundPost: any = null;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 5000) {
        const listRes = await authed.client.get('/api/admin/posts');
        if (listRes.status === 200) {
          const listData = listRes.json<{ ok: boolean; posts: any[] }>();
          foundPost = (listData.posts || []).find((p) => p.slug === testSlug);
          if (foundPost) break;
        }
        await page.sleep(150);
      }

      if (!foundPost) {
        throw new Error(`Newly saved post "${testSlug}" was not persisted in /api/admin/posts`);
      }
      createdPostId = foundPost.id;

      // Verify immediate rendering on /blog, /blog/:slug, /ar/blog, /ar/blog/:slug & /sitemap.xml
      const anon = new HttpClient(ctx.baseUrl);
      const enIdx = await anon.get('/blog');
      if (!enIdx.text.includes(testTitleEn) || !enIdx.text.includes(`/blog/${testSlug}`)) {
        throw new Error('/blog index did not immediately render published EN post');
      }
      const enDetail = await anon.get(`/blog/${testSlug}`);
      if (enDetail.status !== 200 || !enDetail.text.includes(testTitleEn) || !enDetail.text.includes('Operational Telemetry')) {
        throw new Error(`/blog/${testSlug} did not render HTTP 200 with EN title & formatted heading`);
      }
      const arIdx = await anon.get('/ar/blog');
      if (!arIdx.text.includes(testTitleAr) || !arIdx.text.includes(`/ar/blog/${testSlug}`)) {
        throw new Error('/ar/blog index did not immediately render published AR post');
      }
      const arDetail = await anon.get(`/ar/blog/${testSlug}`);
      if (arDetail.status !== 200 || !arDetail.text.includes(testTitleAr) || !arDetail.text.includes('القياس التشغيلي الميداني')) {
        throw new Error(`/ar/blog/${testSlug} did not render HTTP 200 with AR title & formatted heading`);
      }
      const sitemap = await anon.get('/sitemap.xml');
      if (!sitemap.text.includes(`/blog/${testSlug}`) || !sitemap.text.includes(`/ar/blog/${testSlug}`)) {
        throw new Error('/sitemap.xml did not include newly published EN/AR post URLs');
      }

      tests.push({
        name: 'Tier 6.3: Create & publish bilingual post via /admin -> immediately live on EN & AR /blog & sitemap',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: `Published slug="${testSlug}" (id=${createdPostId})`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 6.3: Create & publish bilingual post via /admin -> immediately live on EN & AR /blog & sitemap',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 6.4 Server Restart Persistence for Published Bilingual Post
    const t4Start = Date.now();
    try {
      if (!createdPostId) {
        throw new Error('Cannot verify restart persistence because post creation failed');
      }

      await ctx.restartServer();

      await page.clearSession();
      page.clearErrors();

      await page.navigate(`${ctx.baseUrl}/blog/${testSlug}`, 300);
      const enCheck = await page.evaluate<{ h1: string; bodyText: string }>(`
        (() => ({
          h1: document.querySelector('h1')?.textContent?.trim() || '',
          bodyText: document.getElementById('blog-article-body')?.textContent || '',
        }))()
      `);
      if (!enCheck.h1.includes(testTitleEn) || !enCheck.bodyText.includes('Operational Telemetry')) {
        throw new Error(`After restart, /blog/${testSlug} failed to render persisted EN content`);
      }

      await page.navigate(`${ctx.baseUrl}/ar/blog/${testSlug}`, 300);
      const arCheck = await page.evaluate<{ dir: string; h1: string; bodyText: string }>(`
        (() => ({
          dir: document.documentElement.getAttribute('dir') || '',
          h1: document.querySelector('h1')?.textContent?.trim() || '',
          bodyText: document.getElementById('blog-article-body')?.textContent || '',
        }))()
      `);
      if (arCheck.dir !== 'rtl' || !arCheck.h1.includes(testTitleAr) || !arCheck.bodyText.includes('القياس التشغيلي الميداني')) {
        throw new Error(`After restart, /ar/blog/${testSlug} failed to render persisted AR RTL content`);
      }

      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors after server restart: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 6.4: Published bilingual blog post persists across server restart in EN & AR',
        passed: true,
        durationMs: Date.now() - t4Start,
        details: `Verified SQLite persistence across restart for /blog/${testSlug} & /ar/blog/${testSlug}`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 6.4: Published bilingual blog post persists across server restart in EN & AR',
        passed: false,
        durationMs: Date.now() - t4Start,
        error: err.message,
      });
    }

    // 6.5 Unpublish (Draft) Toggle Hides Post Publicly & Clean Deletion
    const t5Start = Date.now();
    try {
      if (!createdPostId) {
        throw new Error('No createdPostId to test unpublish/delete');
      }

      await loginViaAdminUi(page, ctx);
      await page.click('[data-admin-tab="blog"]');
      await page.waitForSelector(`[data-post-toggle="${createdPostId}"]`, 4000);
      await page.click(`[data-post-toggle="${createdPostId}"]`);

      const anon = new HttpClient(ctx.baseUrl);
      let draftConfirmed = false;
      const pollStart = Date.now();
      while (Date.now() - pollStart < 4000) {
        const res = await anon.get(`/blog/${testSlug}`);
        if (res.status === 404) {
          draftConfirmed = true;
          break;
        }
        await page.sleep(150);
      }
      if (!draftConfirmed) {
        throw new Error(`Unpublishing post ${testSlug} did not hide /blog/${testSlug} (expected HTTP 404)`);
      }

      const authed = await createAuthedHttpClient(ctx);
      const delRes = await authed.client.delete(`/api/admin/posts/${createdPostId}`, {
        'x-csrf-token': authed.csrfToken,
      });
      if (delRes.status !== 200) {
        throw new Error(`DELETE /api/admin/posts/${createdPostId} failed with HTTP ${delRes.status}`);
      }
      createdPostId = null;

      tests.push({
        name: 'Tier 6.5: Draft/Unpublish toggle hides article from public routes (HTTP 404) & cleans up cleanly',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: 'Unpublished post returned 404 on public route and deleted cleanly',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 6.5: Draft/Unpublish toggle hides article from public routes (HTTP 404) & cleans up cleanly',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }
  } finally {
    if (createdPostId) {
      try {
        const authed = await createAuthedHttpClient(ctx);
        await authed.client.delete(`/api/admin/posts/${createdPostId}`, {
          'x-csrf-token': authed.csrfToken,
        });
      } catch {}
    }
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 6,
    name: 'Tier 6: Bilingual Blog Experience, Admin Publishing & Restart Persistence',
    tests,
    durationMs: Date.now() - startTime,
  };
}
