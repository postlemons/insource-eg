import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';

const BASE_URL = 'https://insource-eg.com';

const WEBP_IMAGES = [
  'brand-hero.webp',
  'service-digital-cx.webp',
  'service-customer-care.webp',
  'service-sales-growth.webp',
  'service-strategy-tech.webp',
  'healthcare.webp',
  'technology.webp',
  'retail.webp',
  'back-office.webp',
  'partnership-cta.webp',
  'energy.webp',
  'government.webp',
  'travel.webp',
  'banking.webp',
];

const ROOT_BRAND_ASSETS = [
  'logo.png',
  'logo-small.png',
  'favicon.png',
  'apple-icon.png',
  'manifest.webmanifest',
  'robots.txt',
  'sitemap.xml',
];

const FONT_FILES = [
  'insource-s.p.356im7s17x643.woff',
  '68d403cf9f2c68c5-s.p.20at88_q9f_kt.woff2',
  'a343f882a40d2cc9-s.p.1sj6eobyi31rd.woff2',
  'a342834df7752944-s.3hd2l7bm32o7k.woff2',
  'd3fe2f289711ac3f-s.1l2zhvq5eocqf.woff2',
  '58c4895d0a0ef7cc-s.2vhvl9vrvk-va.woff2',
  'bfc7db5c00d21bc5-s.173xwsdme27n8.woff2',
  '6ab0db14f70d8ed6-s.13hnt-xgp82zk.woff2',
  '20aee433927f7d4b-s.3x137p1ifayze.woff2',
  '256e1f7f180674ba-s.1x971o6gwfy6w.woff2',
  'be3bf58b83159894-s.1ri8jgkzoo1l-.woff2',
  '753b6407f468151f-s.1veyi_qwtij86.woff2',
  '292081311a6a8abc-s.1t-2a-g4m3ypx.woff2',
];

const SERVICE_SLUGS = [
  'digital-cx',
  'customer-care',
  'sales-growth',
  'strategy-tech',
  'technical-support',
  'digital-sales',
  'back-office-bpo',
  'social-media-brand-care',
  'business-strategy-analytics',
];

const INDUSTRY_SLUGS = [
  'healthcare-medical-aesthetics',
  'medtech-digital-health',
  'telecom-contact-centers',
  'b2b-tech-software',
  'saas',
  'erp-systems',
  'ai-cloud-services',
  'cybersecurity-agencies',
  'it-consulting',
  'fintech',
  'logistics-technology',
  'software-development',
];

const PUBLIC_DIR = path.resolve(__dirname, '../public');
const IMAGES_DIR = path.resolve(PUBLIC_DIR, 'images');
const OG_DIR = path.resolve(IMAGES_DIR, 'og');
const FONTS_DIR = path.resolve(PUBLIC_DIR, 'assets/_next/static/media');

function downloadUrl(url: string, destPath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const file = fs.createWriteStream(destPath);

    https
      .get(
        url,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          },
        },
        (res) => {
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            file.close();
            const redirectUrl = res.headers.location.startsWith('http')
              ? res.headers.location
              : `${BASE_URL}${res.headers.location}`;
            downloadUrl(redirectUrl, destPath).then(resolve).catch(reject);
            return;
          }

          if (res.statusCode !== 200) {
            file.close();
            if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
            reject(new Error(`Failed to download ${url}: HTTP ${res.statusCode}`));
            return;
          }

          res.pipe(file);
          file.on('finish', () => {
            file.close(() => {
              const stats = fs.statSync(destPath);
              resolve(stats.size);
            });
          });
        }
      )
      .on('error', (err) => {
        file.close();
        if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
        reject(err);
      });
  });
}

async function main(): Promise<void> {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(OG_DIR, { recursive: true });
  fs.mkdirSync(FONTS_DIR, { recursive: true });

  console.log('=== 1. Downloading 14 Official .webp Photography & Banner Assets ===');
  for (const filename of WEBP_IMAGES) {
    const dest = path.join(IMAGES_DIR, filename);
    const size = await downloadUrl(`${BASE_URL}/${filename}`, dest);
    // Also copy to public/ root so root-level references (/brand-hero.webp, etc.) resolve 1:1
    fs.copyFileSync(dest, path.join(PUBLIC_DIR, filename));
    console.log(`  [OK] ${filename} (${(size / 1024).toFixed(1)} KB)`);
  }

  console.log('\n=== 2. Downloading Official Brand Logos, Favicons, Manifest, Robots & Sitemap ===');
  for (const filename of ROOT_BRAND_ASSETS) {
    const dest = path.join(PUBLIC_DIR, filename);
    const size = await downloadUrl(`${BASE_URL}/${filename}`, dest);
    if (filename.endsWith('.png')) {
      fs.copyFileSync(dest, path.join(IMAGES_DIR, filename));
    }
    console.log(`  [OK] ${filename} (${(size / 1024).toFixed(1)} KB)`);
  }
  // Create favicon.ico copy from favicon.png so legacy browsers never 404
  fs.copyFileSync(path.join(PUBLIC_DIR, 'favicon.png'), path.join(PUBLIC_DIR, 'favicon.ico'));

  console.log('\n=== 3. Downloading All 13 Official Font Files ===');
  for (const fontFile of FONT_FILES) {
    const dest = path.join(FONTS_DIR, fontFile);
    const size = await downloadUrl(`${BASE_URL}/_next/static/media/${fontFile}`, dest);
    console.log(`  [OK] ${fontFile} (${(size / 1024).toFixed(1)} KB)`);
  }

  console.log('\n=== 4. Downloading Official 1200x630 OpenGraph & Twitter Banners ===');
  const ogTargets: Array<{ remotePath: string; localFile: string }> = [
    { remotePath: '/opengraph-image', localFile: 'home-og.png' },
    { remotePath: '/twitter-image', localFile: 'home-twitter.png' },
  ];

  for (const slug of SERVICE_SLUGS) {
    ogTargets.push({
      remotePath: `/services/${slug}/opengraph-image`,
      localFile: `services-${slug}-og.png`,
    });
    ogTargets.push({
      remotePath: `/services/${slug}/twitter-image`,
      localFile: `services-${slug}-twitter.png`,
    });
  }

  for (const slug of INDUSTRY_SLUGS) {
    ogTargets.push({
      remotePath: `/industries/${slug}/opengraph-image`,
      localFile: `industries-${slug}-og.png`,
    });
    ogTargets.push({
      remotePath: `/industries/${slug}/twitter-image`,
      localFile: `industries-${slug}-twitter.png`,
    });
  }

  // Download in batches of 6 for speed
  for (let i = 0; i < ogTargets.length; i += 6) {
    const batch = ogTargets.slice(i, i + 6);
    await Promise.all(
      batch.map(async (item) => {
        const dest = path.join(OG_DIR, item.localFile);
        const size = await downloadUrl(`${BASE_URL}${item.remotePath}`, dest);
        console.log(`  [OK] ${item.localFile} (${(size / 1024).toFixed(1)} KB)`);
      })
    );
  }

  console.log('\nAll official assets, logos, icons, fonts, and OG/Twitter banners downloaded successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
