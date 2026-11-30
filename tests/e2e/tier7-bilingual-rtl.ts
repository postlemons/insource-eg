import { CDPPage } from './cdp';
import { HttpClient } from './httpClient';
import { SuiteContext, TestCaseResult, TierResult } from './types';

const VIEWPORTS = [
  { label: '375px Mobile', width: 375, height: 812, mobile: true },
  { label: '768px Tablet', width: 768, height: 1024, mobile: false },
  { label: '1024px Laptop', width: 1024, height: 768, mobile: false },
  { label: '1440px Desktop', width: 1440, height: 900, mobile: false },
] as const;

const LOCALES = [
  { locale: 'en' as const, path: '/', expectedDir: 'ltr' },
  { locale: 'ar' as const, path: '/ar', expectedDir: 'rtl' },
] as const;

const THEMES = ['insource-dark', 'winter'] as const;

export async function runTier7Tests(page: CDPPage, ctx: SuiteContext): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  try {
    // 7.1 Navbar Language Toggle (Desktop #insource-lang-toggle & Mobile #insource-lang-toggle-mobile) + Open-Redirect Guard
    const t1Start = Date.now();
    try {
      await page.clearSession();
      page.clearErrors();
      await page.setViewport(1440, 900, false);
      await page.navigate(`${ctx.baseUrl}/`, 300);

      const initialDoc = await page.evaluate<{ lang: string; dir: string; toggleHref: string }>(`
        (() => ({
          lang: document.documentElement.getAttribute('lang') || '',
          dir: document.documentElement.getAttribute('dir') || '',
          toggleHref: document.getElementById('insource-lang-toggle')?.getAttribute('href') || '',
        }))()
      `);
      if (initialDoc.lang !== 'en' || initialDoc.dir !== 'ltr') {
        throw new Error(`Expected initial EN LTR state on /, got lang="${initialDoc.lang}" dir="${initialDoc.dir}"`);
      }
      if (!initialDoc.toggleHref.startsWith('/lang/ar')) {
        throw new Error(`Expected #insource-lang-toggle href to start with /lang/ar, got "${initialDoc.toggleHref}"`);
      }

      const loadAr = page.waitForLoad(10000);
      await page.click('#insource-lang-toggle');
      await loadAr;
      await page.sleep(250);

      const arDoc = await page.evaluate<{
        pathname: string;
        lang: string;
        dir: string;
        h1: string;
        brandDir: string;
      }>(`
        (() => ({
          pathname: window.location.pathname,
          lang: document.documentElement.getAttribute('lang') || '',
          dir: document.documentElement.getAttribute('dir') || '',
          h1: document.querySelector('h1')?.textContent?.trim() || '',
          brandDir: document.querySelector('.brand-wordmark')?.getAttribute('dir') || '',
        }))()
      `);

      if (arDoc.pathname !== '/ar' || arDoc.lang !== 'ar' || arDoc.dir !== 'rtl') {
        throw new Error(`Expected /ar with lang="ar" dir="rtl" after toggle, got path="${arDoc.pathname}" lang="${arDoc.lang}" dir="${arDoc.dir}"`);
      }
      if (!/[\u0600-\u06FF]/.test(arDoc.h1)) {
        throw new Error(`Expected Arabic script in /ar <h1>, got "${arDoc.h1}"`);
      }
      if (arDoc.brandDir !== 'ltr') {
        throw new Error(`Expected .brand-wordmark to keep dir="ltr", got "${arDoc.brandDir}"`);
      }

      // Test mobile language toggle on 375px /ar/pricing -> /pricing
      await page.setViewport(375, 812, true);
      await page.navigate(`${ctx.baseUrl}/ar/pricing`, 300);
      await page.evaluate(`
        (() => {
          const cb = document.getElementById('insource-mobile-drawer');
          if (cb instanceof HTMLInputElement) cb.checked = true;
        })()
      `);
      await page.sleep(100);
      const loadEn = page.waitForLoad(10000);
      await page.click('#insource-lang-toggle-mobile');
      await loadEn;
      await page.sleep(250);

      const enPricingDoc = await page.evaluate<{ pathname: string; lang: string; dir: string }>(`
        (() => ({
          pathname: window.location.pathname,
          lang: document.documentElement.getAttribute('lang') || '',
          dir: document.documentElement.getAttribute('dir') || '',
        }))()
      `);
      if (enPricingDoc.pathname !== '/pricing' || enPricingDoc.lang !== 'en' || enPricingDoc.dir !== 'ltr') {
        throw new Error(
          `Expected /pricing with lang="en" dir="ltr" after mobile toggle, got path="${enPricingDoc.pathname}" lang="${enPricingDoc.lang}" dir="${enPricingDoc.dir}"`
        );
      }

      // Open-redirect guard check via HttpClient
      const httpClient = new HttpClient(ctx.baseUrl);
      const evilRedirect = await httpClient.get('/lang/ar?redirect=//evil.example.com/phish');
      if (evilRedirect.status !== 302 || evilRedirect.headers.location !== '/ar') {
        throw new Error(
          `Open-redirect guard failed on /lang/ar?redirect=//evil.example.com: status=${evilRedirect.status}, location=${evilRedirect.headers.location}`
        );
      }

      tests.push({
        name: 'Tier 7.1: Desktop & mobile language switchers toggle EN (LTR) ↔ AR (RTL) with safe redirect guard',
        passed: true,
        durationMs: Date.now() - t1Start,
        details: 'Verified #insource-lang-toggle, #insource-lang-toggle-mobile, cookie switching, and //evil redirect block',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 7.1: Desktop & mobile language switchers toggle EN (LTR) ↔ AR (RTL) with safe redirect guard',
        passed: false,
        durationMs: Date.now() - t1Start,
        error: err.message,
      });
    }

    // 7.2 Translated Arabic Routes, Navigation, Pricing Tiers & Contact Form Labels/Placeholders
    const t2Start = Date.now();
    try {
      await page.setViewport(1440, 900, false);
      page.clearErrors();

      const arabicRoutes = [
        '/ar',
        '/ar/services',
        '/ar/services/digital-cx',
        '/ar/industries',
        '/ar/industries/saas',
        '/ar/pricing',
        '/ar/blog',
        '/ar/contact',
      ];

      for (const route of arabicRoutes) {
        await page.navigate(`${ctx.baseUrl}${route}`, 250);
        const info = await page.evaluate<{
          lang: string;
          dir: string;
          h1: string;
          navText: string;
          hasGrowthTier: boolean;
        }>(`
          (() => ({
            lang: document.documentElement.getAttribute('lang') || '',
            dir: document.documentElement.getAttribute('dir') || '',
            h1: document.querySelector('h1')?.textContent?.trim() || '',
            navText: document.getElementById('insource-navbar-bar')?.textContent || '',
            hasGrowthTier: Boolean(document.getElementById('tier-growth')),
          }))()
        `);

        if (info.lang !== 'ar' || info.dir !== 'rtl') {
          throw new Error(`Route ${route} missing lang="ar" dir="rtl" (got lang="${info.lang}", dir="${info.dir}")`);
        }
        if (!/[\u0600-\u06FF]/.test(info.h1)) {
          throw new Error(`Route ${route} <h1> is not localized into Arabic: "${info.h1}"`);
        }
        if (!/[\u0600-\u06FF]/.test(info.navText)) {
          throw new Error(`Route ${route} navbar text is not localized into Arabic`);
        }
        if (route === '/ar/pricing' && !info.hasGrowthTier) {
          throw new Error('/ar/pricing missing #tier-growth card');
        }
      }

      // Detailed check on /ar/contact form labels, placeholders & action
      const arContactForm = await page.evaluate<{
        action: string;
        labelsText: string;
        namePlaceholder: string;
        submitText: string;
        emailDir: string;
        phoneDir: string;
      }>(`
        (() => {
          const form = document.getElementById('insource-contact-form');
          const labels = Array.from(form?.querySelectorAll('label') || []).map((l) => l.textContent || '').join(' ');
          const nameInput = form?.querySelector('input[name="fullName"]');
          const emailInput = form?.querySelector('input[name="email"]');
          const phoneInput = form?.querySelector('input[name="phone"]');
          const submitBtn = form?.querySelector('button[type="submit"]');
          return {
            action: form?.getAttribute('action') || '',
            labelsText: labels,
            namePlaceholder: nameInput?.getAttribute('placeholder') || '',
            submitText: submitBtn?.textContent?.trim() || '',
            emailDir: emailInput?.getAttribute('dir') || '',
            phoneDir: phoneInput?.getAttribute('dir') || '',
          };
        })()
      `);

      if (!arContactForm.action.endsWith('/ar/contact')) {
        throw new Error(`Expected /ar/contact form action="/ar/contact", got "${arContactForm.action}"`);
      }
      if (
        !/[\u0600-\u06FF]/.test(arContactForm.labelsText) ||
        !/[\u0600-\u06FF]/.test(arContactForm.namePlaceholder) ||
        !/[\u0600-\u06FF]/.test(arContactForm.submitText)
      ) {
        throw new Error('Arabic /ar/contact form labels, placeholders, or submit CTA missing Arabic translations');
      }
      if (arContactForm.emailDir !== 'ltr' || arContactForm.phoneDir !== 'ltr') {
        throw new Error('Expected email and phone inputs on /ar/contact to maintain dir="ltr"');
      }

      if (page.getErrors().length > 0) {
        throw new Error(`Browser errors on Arabic routes: ${page.getErrors().map((e) => e.message).join(' | ')}`);
      }

      tests.push({
        name: 'Tier 7.2: Arabic public pages render localized RTL navigation, headings, pricing & contact form',
        passed: true,
        durationMs: Date.now() - t2Start,
        details: `Verified ${arabicRoutes.length} Arabic routes + /ar/contact RTL labels/placeholders`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 7.2: Arabic public pages render localized RTL navigation, headings, pricing & contact form',
        passed: false,
        durationMs: Date.now() - t2Start,
        error: err.message,
      });
    }

    // 7.3 Localized SEO (hreflang, canonicals, og:locale) & Bilingual Sitemap
    const t3Start = Date.now();
    try {
      const anon = new HttpClient(ctx.baseUrl);
      const enPricing = await anon.get('/pricing');
      const arPricing = await anon.get('/ar/pricing');
      const sitemap = await anon.get('/sitemap.xml');

      if (
        !enPricing.text.includes('hreflang="en"') ||
        !enPricing.text.includes('hreflang="ar"') ||
        !enPricing.text.includes('hreflang="x-default"') ||
        !enPricing.text.includes('content="en_US"')
      ) {
        throw new Error('/pricing missing complete hreflang or og:locale=en_US metadata');
      }
      if (
        !arPricing.text.includes('hreflang="en"') ||
        !arPricing.text.includes('hreflang="ar"') ||
        !arPricing.text.includes('/ar/pricing"') ||
        !arPricing.text.includes('content="ar_EG"')
      ) {
        throw new Error('/ar/pricing missing complete hreflang, /ar/pricing canonical, or og:locale=ar_EG metadata');
      }
      if (
        sitemap.status !== 200 ||
        !sitemap.text.includes('/ar/services') ||
        !sitemap.text.includes('/ar/blog') ||
        !sitemap.text.includes('/blog/')
      ) {
        throw new Error('/sitemap.xml missing localized /ar/* or /blog/* entries');
      }

      tests.push({
        name: 'Tier 7.3: Localized SEO metadata (hreflang en/ar/x-default, canonicals, og:locale) & /sitemap.xml',
        passed: true,
        durationMs: Date.now() - t3Start,
        details: 'Confirmed reciprocal EN/AR hreflang, canonical URLs, og:locale, and bilingual sitemap.xml',
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 7.3: Localized SEO metadata (hreflang en/ar/x-default, canonicals, og:locale) & /sitemap.xml',
        passed: false,
        durationMs: Date.now() - t3Start,
        error: err.message,
      });
    }

    // 7.4 Full 16-State Overflow Matrix: (375, 768, 1024, 1440) x (en, ar) x (insource-dark, winter)
    for (const loc of LOCALES) {
      for (const vp of VIEWPORTS) {
        for (const theme of THEMES) {
          const tCellStart = Date.now();
          const testName = `Tier 7.4: Zero overflow [${loc.locale.toUpperCase()} ${loc.expectedDir.toUpperCase()}] ${vp.label} (${theme})`;
          try {
            await page.setViewport(vp.width, vp.height, vp.mobile);
            await page.navigate(`${ctx.baseUrl}${loc.path}`, 250);
            await page.evaluate(`document.documentElement.setAttribute('data-theme', '${theme}')`);
            await page.sleep(80);

            const metrics = await page.evaluate<{
              scrollWidth: number;
              innerWidth: number;
              dir: string;
              lang: string;
            }>(`
              (() => ({
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
                dir: document.documentElement.getAttribute('dir') || '',
                lang: document.documentElement.getAttribute('lang') || '',
              }))()
            `);

            if (metrics.dir !== loc.expectedDir || metrics.lang !== loc.locale) {
              throw new Error(
                `Locale/dir mismatch on ${loc.path}: expected ${loc.locale}/${loc.expectedDir}, got ${metrics.lang}/${metrics.dir}`
              );
            }
            if (metrics.scrollWidth > metrics.innerWidth) {
              throw new Error(
                `Horizontal overflow at ${vp.width}px [${loc.locale}/${theme}]: scrollWidth (${metrics.scrollWidth}px) > innerWidth (${metrics.innerWidth}px)`
              );
            }

            tests.push({
              name: testName,
              passed: true,
              durationMs: Date.now() - tCellStart,
              details: `scrollWidth=${metrics.scrollWidth}px <= innerWidth=${metrics.innerWidth}px`,
            });
          } catch (err: any) {
            tests.push({
              name: testName,
              passed: false,
              durationMs: Date.now() - tCellStart,
              error: err.message,
            });
          }
        }
      }
    }

    // 7.5 Inner Arabic Pages Overflow Check at 375px Mobile & 1440px Desktop
    const t5Start = Date.now();
    try {
      const innerArRoutes = ['/ar/services/digital-cx', '/ar/industries/saas', '/ar/pricing', '/ar/contact'];
      for (const vp of [
        { width: 375, height: 812, mobile: true },
        { width: 1440, height: 900, mobile: false },
      ]) {
        await page.setViewport(vp.width, vp.height, vp.mobile);
        for (const r of innerArRoutes) {
          await page.navigate(`${ctx.baseUrl}${r}`, 220);
          const m = await page.evaluate<{ scrollWidth: number; innerWidth: number }>(`
            (() => ({
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
            }))()
          `);
          if (m.scrollWidth > m.innerWidth) {
            throw new Error(`Overflow on ${r} at ${vp.width}px: ${m.scrollWidth} > ${m.innerWidth}`);
          }
        }
      }

      tests.push({
        name: 'Tier 7.5: Inner Arabic hub/detail/pricing/contact pages have zero overflow at 375px & 1440px',
        passed: true,
        durationMs: Date.now() - t5Start,
        details: `Verified ${innerArRoutes.length} inner /ar/* pages at 375px & 1440px`,
      });
    } catch (err: any) {
      tests.push({
        name: 'Tier 7.5: Inner Arabic hub/detail/pricing/contact pages have zero overflow at 375px & 1440px',
        passed: false,
        durationMs: Date.now() - t5Start,
        error: err.message,
      });
    }
  } finally {
    try {
      await page.clearSession();
    } catch {}
  }

  return {
    tier: 7,
    name: 'Tier 7: Bilingual English (LTR) & Arabic (RTL) Routing, SEO & 16-State Overflow Matrix',
    tests,
    durationMs: Date.now() - startTime,
  };
}
