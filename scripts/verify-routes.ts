import http from 'http';
import { spawn, ChildProcess } from 'child_process';
import { extractedPages } from '../src/utils/dataParser';

const BASE_URL = 'http://localhost:3000';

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
  '/about/opengraph-image',
  '/about/twitter-image',
  '/services/opengraph-image',
  '/services/twitter-image',
  '/pricing/opengraph-image',
  '/pricing/twitter-image',
  '/contact/opengraph-image',
  '/contact/twitter-image',
  '/blog/opengraph-image',
  '/blog/twitter-image',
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

function httpGet(urlPath: string): Promise<{ statusCode: number; bodyLength: number; bodyText: string }> {
  return new Promise((resolve, reject) => {
    http
      .get(`${BASE_URL}${urlPath}`, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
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

function waitForServer(maxAttempts = 25): Promise<void> {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      attempts++;
      httpGet('/')
        .then((res) => {
          if (res.statusCode === 200) {
            resolve();
          } else if (attempts < maxAttempts) {
            setTimeout(check, 300);
          } else {
            reject(new Error(`Server returned status ${res.statusCode}`));
          }
        })
        .catch((err) => {
          if (attempts < maxAttempts) {
            setTimeout(check, 300);
          } else {
            reject(err);
          }
        });
    };
    check();
  });
}

async function runVerification(): Promise<void> {
  let serverProc: ChildProcess | null = null;

  try {
    await httpGet('/');
    console.log('Connected to running server at http://localhost:3000');
  } catch {
    console.log('Starting local Express server on port 3000 for verification...');
    serverProc = spawn('npx', ['tsx', 'src/server.ts'], {
      stdio: 'ignore',
      env: { ...process.env, PORT: '3000' },
    });
    await waitForServer();
    console.log('Server is up at http://localhost:3000');
  }

  try {
    const routes = Object.keys(extractedPages);
    console.log(`\n1. Verifying all ${routes.length} routes + SEO metadata, JSON-LD & Brand Logo...`);

    for (const route of routes) {
      const res = await httpGet(route);
      if (res.statusCode !== 200) {
        throw new Error(`Route ${route} failed with HTTP ${res.statusCode}`);
      }
      if (res.bodyText.includes('/_next/image')) {
        throw new Error(`Route ${route} still contains unsanitized /_next/image URL!`);
      }
      if (!res.bodyText.includes('rel="canonical"')) {
        throw new Error(`Route ${route} missing canonical link tag!`);
      }
      if (!res.bodyText.includes('application/ld+json')) {
        throw new Error(`Route ${route} missing JSON-LD structured data!`);
      }
      if (!res.bodyText.includes('property="og:image"')) {
        throw new Error(`Route ${route} missing og:image meta tag!`);
      }
      if (!res.bodyText.includes('/logo-small.png')) {
        throw new Error(`Route ${route} missing official /logo-small.png brand icon!`);
      }
      console.log(`  ✓ GET ${route.padEnd(42)} -> HTTP ${res.statusCode} (${res.bodyLength} bytes) [SEO + JSON-LD + Logo OK]`);
    }

    console.log(`\n2. Verifying all ${IMAGES.length} official .webp photography & banner assets...`);
    for (const imgPath of IMAGES) {
      const res = await httpGet(imgPath);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Image ${imgPath} failed: HTTP ${res.statusCode}, ${res.bodyLength} bytes`);
      }
      console.log(`  ✓ GET ${imgPath.padEnd(42)} -> HTTP ${res.statusCode} (${(res.bodyLength / 1024).toFixed(1)} KB)`);
    }

    console.log(`\n3. Verifying official Brand Logos, Favicons, Manifest, Sitemap & OG Banners...`);
    for (const assetPath of BRAND_AND_SEO_ASSETS) {
      const res = await httpGet(assetPath);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Brand/SEO asset ${assetPath} failed: HTTP ${res.statusCode}, ${res.bodyLength} bytes`);
      }
      console.log(`  ✓ GET ${assetPath.padEnd(42)} -> HTTP ${res.statusCode} (${(res.bodyLength / 1024).toFixed(1)} KB)`);
    }

    console.log(`\n4. Verifying local brand font files...`);
    for (const fontPath of FONTS) {
      const res = await httpGet(fontPath);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Font ${fontPath} failed: HTTP ${res.statusCode}, ${res.bodyLength} bytes`);
      }
      console.log(`  ✓ GET ${fontPath.padEnd(62)} -> HTTP ${res.statusCode} (${(res.bodyLength / 1024).toFixed(1)} KB)`);
    }

    console.log(`\n5. Verifying compiled CSS & Animation Engine JS...`);
    for (const asset of STATIC_ASSETS) {
      const res = await httpGet(asset);
      if (res.statusCode !== 200 || res.bodyLength === 0) {
        throw new Error(`Asset ${asset} failed: HTTP ${res.statusCode}, ${res.bodyLength} bytes`);
      }
      console.log(`  ✓ GET ${asset.padEnd(42)} -> HTTP ${res.statusCode} (${(res.bodyLength / 1024).toFixed(1)} KB)`);
    }

    console.log('\n============================================================');
    console.log('ALL 28 ROUTES, BRAND LOGOS, OG BANNERS, SITEMAP & SEO CHECKS PASSED');
    console.log('============================================================\n');
  } finally {
    if (serverProc) {
      serverProc.kill('SIGTERM');
    }
  }
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
