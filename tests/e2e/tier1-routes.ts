import http from 'http';
import { execSync } from 'child_process';
import { TestCaseResult, TierResult } from './types';
import { extractedPages } from '../../src/utils/dataParser';

const IMAGES = [
  '/images/brand-hero.webp',
  '/images/service-digital-cx.webp',
  '/images/service-customer-care.webp',
  '/images/service-sales-growth.webp',
  '/images/service-strategy-tech.webp',
  '/images/healthcare.webp',
  '/images/technology.webp',
  '/images/retail.webp',
  '/images/back-office.webp',
  '/images/partnership-cta.webp',
  '/images/energy.webp',
  '/images/government.webp',
  '/images/travel.webp',
  '/images/banking.webp',
];

const BRAND_AND_SEO_ASSETS = [
  '/logo.png',
  '/logo-small.png',
  '/favicon.png',
  '/favicon.ico',
  '/apple-icon.png',
  '/manifest.webmanifest',
  '/robots.txt',
  '/sitemap.xml',
  '/opengraph-image',
  '/twitter-image',
  '/services/digital-cx/opengraph-image',
  '/services/digital-cx/twitter-image',
];

const FONTS = [
  '/assets/_next/static/media/insource-s.p.356im7s17x643.woff',
  '/assets/_next/static/media/68d403cf9f2c68c5-s.p.20at88_q9f_kt.woff2',
  '/assets/_next/static/media/a343f882a40d2cc9-s.p.1sj6eobyi31rd.woff2',
  '/assets/_next/static/media/292081311a6a8abc-s.1t-2a-g4m3ypx.woff2',
  '/assets/_next/static/media/6ab0db14f70d8ed6-s.13hnt-xgp82zk.woff2',
];

const STATIC_ASSETS = ['/css/style.css', '/js/animations.js'];

function fetchUrl(baseUrl: string, urlPath: string): Promise<{ statusCode: number; bodyLength: number; bodyText: string }> {
  return new Promise((resolve, reject) => {
    http
      .get(`${baseUrl}${urlPath}`, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({
            statusCode: res.statusCode || 0,
            bodyLength: buf.length,
            bodyText: buf.toString('utf-8'),
          });
        });
      })
      .on('error', reject);
  });
}

export async function runTier1Tests(baseUrl: string): Promise<TierResult> {
  const startTime = Date.now();
  const tests: TestCaseResult[] = [];

  // 1. Build Verification
  const tBuildStart = Date.now();
  try {
    execSync('npm run build', { stdio: 'pipe' });
    tests.push({
      name: 'Tier 1.1: Build command `npm run build` exits code 0',
      passed: true,
      durationMs: Date.now() - tBuildStart,
      details: 'Tailwind CSS v4 & daisyUI 5 compilation and tsc succeeded with code 0',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 1.1: Build command `npm run build` exits code 0',
      passed: false,
      durationMs: Date.now() - tBuildStart,
      error: err.message || 'Build failed',
    });
  }

  // 2. Active Routes HTTP 200 and SEO/Metadata Validation (excluding removed /industries* pages)
  const routes = Object.keys(extractedPages).filter(
    (route) => route !== '/industries' && !route.startsWith('/industries/')
  );
  for (const route of routes) {
    const tRouteStart = Date.now();
    try {
      const res = await fetchUrl(baseUrl, route);
      if (res.statusCode !== 200) {
        throw new Error(`Expected HTTP 200 but received ${res.statusCode}`);
      }
      if (res.bodyText.includes('/_next/image')) {
        throw new Error(`Route contains unsanitized /_next/image path`);
      }
      if (!res.bodyText.includes('rel="canonical"')) {
        throw new Error(`Route missing canonical link tag`);
      }
      if (!res.bodyText.includes('application/ld+json')) {
        throw new Error(`Route missing JSON-LD structured data`);
      }
      if (!res.bodyText.includes('property="og:image"')) {
        throw new Error(`Route missing og:image meta tag`);
      }
      if (!res.bodyText.includes('/logo-small.png')) {
        throw new Error(`Route missing /logo-small.png brand logo`);
      }

      tests.push({
        name: `Tier 1.2: Route HTTP 200 & SEO — ${route}`,
        passed: true,
        durationMs: Date.now() - tRouteStart,
        details: `HTTP 200 (${res.bodyLength} bytes), canonical, og:image, JSON-LD verified`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 1.2: Route HTTP 200 & SEO — ${route}`,
        passed: false,
        durationMs: Date.now() - tRouteStart,
        error: err.message,
      });
    }
  }

  // 3. Static Photography & Banner Assets
  for (const img of IMAGES) {
    const tImgStart = Date.now();
    try {
      const res = await fetchUrl(baseUrl, img);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Image asset failed with HTTP ${res.statusCode} (${res.bodyLength} bytes)`);
      }
      tests.push({
        name: `Tier 1.3: Photography asset — ${img}`,
        passed: true,
        durationMs: Date.now() - tImgStart,
        details: `HTTP 200 (${(res.bodyLength / 1024).toFixed(1)} KB)`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 1.3: Photography asset — ${img}`,
        passed: false,
        durationMs: Date.now() - tImgStart,
        error: err.message,
      });
    }
  }

  // 4. Brand & SEO Assets
  for (const asset of BRAND_AND_SEO_ASSETS) {
    const tAssetStart = Date.now();
    try {
      const res = await fetchUrl(baseUrl, asset);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Asset failed with HTTP ${res.statusCode} (${res.bodyLength} bytes)`);
      }
      tests.push({
        name: `Tier 1.4: Brand/SEO asset — ${asset}`,
        passed: true,
        durationMs: Date.now() - tAssetStart,
        details: `HTTP 200 (${(res.bodyLength / 1024).toFixed(1)} KB)`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 1.4: Brand/SEO asset — ${asset}`,
        passed: false,
        durationMs: Date.now() - tAssetStart,
        error: err.message,
      });
    }
  }

  // 5. Local Fonts & Stylesheets / JS
  for (const font of FONTS) {
    const tFontStart = Date.now();
    try {
      const res = await fetchUrl(baseUrl, font);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Font file failed with HTTP ${res.statusCode}`);
      }
      tests.push({
        name: `Tier 1.5: Font asset — ${font}`,
        passed: true,
        durationMs: Date.now() - tFontStart,
        details: `HTTP 200 (${(res.bodyLength / 1024).toFixed(1)} KB)`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 1.5: Font asset — ${font}`,
        passed: false,
        durationMs: Date.now() - tFontStart,
        error: err.message,
      });
    }
  }

  for (const st of STATIC_ASSETS) {
    const tStStart = Date.now();
    try {
      const res = await fetchUrl(baseUrl, st);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Static asset ${st} failed with HTTP ${res.statusCode}`);
      }
      tests.push({
        name: `Tier 1.6: Engine asset — ${st}`,
        passed: true,
        durationMs: Date.now() - tStStart,
        details: `HTTP 200 (${(res.bodyLength / 1024).toFixed(1)} KB)`,
      });
    } catch (err: any) {
      tests.push({
        name: `Tier 1.6: Engine asset — ${st}`,
        passed: false,
        durationMs: Date.now() - tStStart,
        error: err.message,
      });
    }
  }

  // 6. Cache-busting Query Parameters in HTML
  const tCacheStart = Date.now();
  try {
    const homeRes = await fetchUrl(baseUrl, '/');
    const hasCssVersion = /\/css\/style\.css\?v=\d+/.test(homeRes.bodyText);
    const hasJsVersion = /\/js\/animations\.js\?v=\d+/.test(homeRes.bodyText);
    if (!hasCssVersion || !hasJsVersion) {
      throw new Error(`Missing cache-busting ?v=N parameter on CSS or animations.js link tags`);
    }
    tests.push({
      name: 'Tier 1.7: Cache-busting version query parameters on CSS & JS',
      passed: true,
      durationMs: Date.now() - tCacheStart,
      details: 'Confirmed /css/style.css?v=N and /js/animations.js?v=N present in <head>',
    });
  } catch (err: any) {
    tests.push({
      name: 'Tier 1.7: Cache-busting version query parameters on CSS & JS',
      passed: false,
      durationMs: Date.now() - tCacheStart,
      error: err.message,
    });
  }

  return {
    tier: 1,
    name: 'Tier 1: Infrastructure, Build & Route Integrity',
    tests,
    durationMs: Date.now() - startTime,
  };
}
