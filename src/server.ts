import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  getNavigationLinks,
  getFooterData,
  getHomePageData,
  getServicesHubData,
  getIndustriesHubData,
  getLeadGenData,
  getPricingData,
  getImplementationData,
  getDetailPageData,
  getContactPageData,
  getSeoMetadata,
} from './utils/dataParser';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const OG_DIR = path.resolve(PUBLIC_DIR, 'images/og');

app.set('view engine', 'ejs');
app.set('views', path.resolve(process.cwd(), 'views'));

app.use(express.static(PUBLIC_DIR));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve original Next.js OpenGraph & Twitter 1200x630 banner routes 1:1
function serveOgBanner(res: Response, filename: string): void {
  const filePath = path.join(OG_DIR, filename);
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(filePath);
    return;
  }
  const fallback = path.join(OG_DIR, 'home-og.png');
  res.setHeader('Content-Type', 'image/png');
  res.sendFile(fallback);
}

app.get('/opengraph-image', (_req: Request, res: Response): void => {
  serveOgBanner(res, 'home-og.png');
});

app.get('/twitter-image', (_req: Request, res: Response): void => {
  serveOgBanner(res, 'home-twitter.png');
});

app.get('/services/:slug/opengraph-image', (req: Request, res: Response): void => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  serveOgBanner(res, `services-${slug || 'digital-cx'}-og.png`);
});

app.get('/services/:slug/twitter-image', (req: Request, res: Response): void => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  serveOgBanner(res, `services-${slug || 'digital-cx'}-twitter.png`);
});

app.get('/industries/:slug/opengraph-image', (req: Request, res: Response): void => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  serveOgBanner(res, `industries-${slug || 'saas'}-og.png`);
});

app.get('/industries/:slug/twitter-image', (req: Request, res: Response): void => {
  const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
  serveOgBanner(res, `industries-${slug || 'saas'}-twitter.png`);
});

// Global template locals for shared partials (navbar, footer, head, SEO)
app.use((req: Request, res: Response, next: NextFunction): void => {
  const seo = getSeoMetadata(req.path);
  res.locals.currentPath = req.path;
  res.locals.navLinks = getNavigationLinks();
  res.locals.footerData = getFooterData();
  res.locals.seo = seo;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Link', `<${seo.canonical}>; rel="canonical"`);
  next();
});

// 1. Flagship Landing Page (/)
app.get('/', (req: Request, res: Response): void => {
  const data = getHomePageData();
  res.render('pages/home', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 2. Services Hub (/services)
app.get('/services', (req: Request, res: Response): void => {
  const data = getServicesHubData();
  res.render('pages/services-hub', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 3. Dynamic Service Detail (/services/:slug) -> views/pages/detail.ejs
app.get('/services/:slug', (req: Request, res: Response): void => {
  const slugParam = req.params.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const routeKey = `/services/${slug || ''}`;
  const data = getDetailPageData(routeKey);

  if (!data) {
    res.status(404).render('pages/404', {
      title: 'Service Not Found | Insource',
      currentPath: req.path,
    });
    return;
  }

  res.render('pages/detail', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 4. Industries Hub (/industries)
app.get('/industries', (req: Request, res: Response): void => {
  const data = getIndustriesHubData();
  res.render('pages/industries-hub', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 5. Dynamic Industry Detail (/industries/:slug) -> views/pages/detail.ejs
app.get('/industries/:slug', (req: Request, res: Response): void => {
  const slugParam = req.params.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const routeKey = `/industries/${slug || ''}`;
  const data = getDetailPageData(routeKey);

  if (!data) {
    res.status(404).render('pages/404', {
      title: 'Industry Not Found | Insource',
      currentPath: req.path,
    });
    return;
  }

  res.render('pages/detail', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 6. Lead Gen Engine (/lead-gen)
app.get('/lead-gen', (req: Request, res: Response): void => {
  const data = getLeadGenData();
  res.render('pages/lead-gen', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 7. Pricing (/pricing)
app.get('/pricing', (req: Request, res: Response): void => {
  const data = getPricingData();
  res.render('pages/pricing', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 8. Implementation (/implementation)
app.get('/implementation', (req: Request, res: Response): void => {
  const data = getImplementationData();
  res.render('pages/implementation', {
    title: data.title,
    currentPath: req.path,
    data,
  });
});

// 9. Contact Us (GET & POST /contact)
app.get('/contact', (req: Request, res: Response): void => {
  const data = getContactPageData();
  res.render('pages/contact', {
    title: data.title,
    currentPath: req.path,
    data,
    submitted: false,
    submissionData: null,
  });
});

app.post('/contact', (req: Request, res: Response): void => {
  const data = getContactPageData();
  const body = req.body as Record<string, string | undefined>;
  const submissionData = {
    fullName: body.fullName || 'Enterprise Partner',
    email: body.email || '',
    company: body.company || '',
    phone: body.phone || '',
    focusArea: body.focusArea || 'Digital CX',
    monthlyVolume: body.monthlyVolume || '',
    message: body.message || '',
    referenceId: `INS-${Date.now().toString(36).toUpperCase()}`,
  };

  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    res.status(200).json({
      ok: true,
      message: 'Operational briefing received. An Insource architect will respond within 4 business hours.',
      submission: submissionData,
    });
    return;
  }

  res.status(200).render('pages/contact', {
    title: data.title,
    currentPath: req.path,
    data,
    submitted: true,
    submissionData,
  });
});

// 404 Handler
app.use((req: Request, res: Response): void => {
  res.status(404).render('pages/404', {
    title: 'Page Not Found | Insource',
    currentPath: req.path,
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
