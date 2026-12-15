import fs from 'node:fs';
import path from 'node:path';
import {
  HOME_ABOUT_TEASER,
  HOME_CASE_STUDIES,
  HOME_PARTNERS_GROUPED,
  type HomeAboutTeaserContent,
  type HomeCaseStudiesContent,
  type HomePartnersGroupedContent,
} from '../content/home';
import { PRICING_PAGE, type PricingPageContent } from '../content/pricing';
import {
  getAllServiceEditorialEntries,
  getServiceEditorialBySlug,
  type ServiceEditorialEntry,
} from '../content/services';
import { AR_SEO } from '../data/i18n-ar';
import { getEffectiveUi } from '../services/cmsService';
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import { SectorFeatureConfig, getSectorFeature } from './industryCards';

export interface RawButton {
  text: string;
  href: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
}

export interface NavLink {
  text: string;
  href: string;
}

export interface MetricItem {
  value: number;
  suffix: string;
  rawValue: string;
  label: string;
  indexTag: string;
}

export interface ServiceCardItem {
  number: string;
  slug: string;
  title: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
  ctaText: string;
  wide: boolean;
}

export interface IndustryCardItem {
  number: string;
  slug: string;
  title: string;
  subtitleTag: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
  ctaText: string;
  wide: boolean;
  feature?: SectorFeatureConfig | undefined;
}

export interface LeadGenStageItem {
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface PricingTierItem {
  number: string;
  name: string;
  price: string;
  period: string;
  quota: string;
  features: string[];
  image: string;
  imageAlt: string;
  recommended: boolean;
  ctaText: string;
  ctaHref: string;
}

export interface ImplementationPhaseItem {
  number: string;
  phaseLabel: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface HomePageData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryCta: RawButton;
    secondaryCta: RawButton;
    image: ImageAsset;
    videoSrc?: string;
  };
  metrics: MetricItem[];
  coreServices: ServiceCardItem[];
  featuredIndustries: {
    eyebrow: string;
    headline: string;
    description: string;
    items: IndustryCardItem[];
    cta: RawButton;
  };
  qualitySla: {
    eyebrow: string;
    headline: string;
    description: string;
    negativeTitle: string;
    negativeItems: string[];
    positiveTitle: string;
    positiveItems: string[];
  };
  leadGenPreview: {
    eyebrow: string;
    headline: string;
    description: string;
    backgroundImage: string;
    stages: LeadGenStageItem[];
    cta: RawButton;
  };
  pricingPreview: {
    eyebrow: string;
    headline: string;
    description: string;
    tiers: PricingTierItem[];
    cta: RawButton;
  };
  roadmapPreview: {
    eyebrow: string;
    headline: string;
    description: string;
    phases: ImplementationPhaseItem[];
    cta: RawButton;
  };
  aboutTeaser: HomeAboutTeaserContent;
  caseStudies: HomeCaseStudiesContent;
  partnersGrouped: HomePartnersGroupedContent;
  whoIsInsource: {
    badge: string;
    headline: string;
    description: string;
    stats: Array<{ value: string; label: string }>;
    images: ImageAsset[];
  };
  whyChooseUs: {
    badge: string;
    headline: string;
    description: string;
    stats: Array<{ value: string; label: string }>;
    images: ImageAsset[];
  };
}

export interface ServicesHubData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    image: ImageAsset;
  };
  introIndex: string;
  introHeading: string;
  services: ServiceCardItem[];
}

export interface PricingPageData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    cta: RawButton;
    image: ImageAsset;
  };
  tiers: PricingTierItem[];
  qualitySla: HomePageData['qualitySla'];
  bottomCta: {
    headline: string;
    button: RawButton;
  };
  content: PricingPageContent;
}

export interface DetailPageData {
  routeKey: string;
  slug: string;
  category: 'SERVICES' | 'INDUSTRIES';
  categoryLabel: string;
  categoryHref: '/services' | '/industries' | '/ar/services' | '/ar/industries';
  indexNumber: string;
  breadcrumb: string;
  name: string;
  title: string;
  hero: {
    headline: string;
    description: string;
    cta: RawButton;
    image: ImageAsset;
  };
  frictionPoint: {
    indexLabel: string;
    headline: string;
    description: string;
  };
  solutionsGrid: {
    indexLabel: string;
    headline: string;
    subtitle: string;
    items: Array<{
      number: string;
      title: string;
      description: string;
      image: string;
    }>;
  };
  methodSteps: {
    indexLabel: string;
    headline: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  whyInsource: {
    indexLabel: string;
    headline: string;
    items: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  ctaSection: {
    headline: string;
    description: string;
    button: RawButton;
  };
  relatedItems: Array<{
    number: string;
    title: string;
    description: string;
    href: string;
    image: string;
  }>;
  editorial?: ServiceEditorialEntry | undefined;
}

export interface ContactPageData {
  title: string;
  headline: string;
  description: string;
  email: string;
  emailHref: string;
  phone: string;
  phoneHref: string;
  address: string;
  backLink: RawButton;
  servicesList: Array<{ slug: string; title: string; href: string }>;
  industriesList: Array<{ title: string; href: string }>;
}

export interface FooterData {
  ctaHeadline: string;
  ctaDescription: string;
  ctaButton: RawButton;
  ctaImage: ImageAsset;
  reachLabel: string;
  address: string;
  email: string;
  emailHref: string;
  phone: string;
  phoneHref: string;
  copyright: string;
  tagline: string;
  links: NavLink[];
  labels: {
    hqAddressLabel: string;
    corporateEmailLabel: string;
    directContactLabel: string;
    ctaNowText: string;
  };
}

/**
 * Active public route index (exported as `extractedPages` for E2E & route verification compatibility).
 */
export const extractedPages: Record<string, { title: string }> = {
  '/': { title: 'Insource | Customer Experience, Sales & Growth Operations' },
  '/services': { title: 'Customer Experience & Growth Services | Insource' },
  '/pricing': { title: 'Custom Operational Pricing | Insource' },
  '/about': { title: 'About Us & Success Partners | Insource' },
  '/contact': { title: 'Contact Us | Insource' },
  ...Object.fromEntries(
    getAllServiceEditorialEntries('en').map((svc) => [`/services/${svc.slug}`, { title: svc.seoTitle }])
  ),
};

export function cleanImageUrl(rawSrc: string | undefined): string {
  if (!rawSrc) {
    return '/images/brand-hero.webp';
  }
  if (rawSrc.includes('/_next/image')) {
    const match = rawSrc.match(/[?&]url=([^&]+)/);
    if (match?.[1]) {
      const decoded = decodeURIComponent(match[1]).replace(/^\/+/, '');
      return decoded.startsWith('images/') ? `/${decoded}` : `/images/${decoded}`;
    }
  }
  if (
    rawSrc.startsWith('/images/') ||
    rawSrc.startsWith('https://') ||
    rawSrc.startsWith('http://')
  ) {
    return rawSrc;
  }
  const cleaned = rawSrc.replace(/^\/+/, '');
  return `/images/${cleaned}`;
}

function padIndex(num: number): string {
  return String(num).padStart(2, '0');
}

function prefixHref(href: string, locale: Locale): string {
  if (locale !== 'ar') {
    return href;
  }
  if (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href;
  }
  if (href === '/') {
    return '/ar';
  }
  if (href.startsWith('/#')) {
    return `/ar${href}`;
  }
  if (href.startsWith('/ar')) {
    return href;
  }
  return `/ar${href.startsWith('/') ? href : `/${href}`}`;
}

export async function getUiDictionary(locale: Locale = 'en'): Promise<UiDictionary> {
  return getEffectiveUi(locale);
}

export async function getNavigationLinks(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<NavLink[]> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  return ui.navbar.links.map((l) => ({
    text: l.text,
    href: l.href,
  }));
}

export async function getFooterLinks(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<NavLink[]> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  return ui.footer.navLinks.map((l) => ({
    text: l.text,
    href: l.href,
  }));
}

export async function getFooterData(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<FooterData> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  const f = ui.footer;
  return {
    ctaHeadline: f.ctaHeadline,
    ctaDescription: f.ctaDescription,
    ctaButton: {
      text: f.ctaButtonText,
      href: prefixHref('/contact', locale),
    },
    ctaImage: {
      src: f.ctaImageSrc,
      alt: f.ctaImageAlt,
    },
    reachLabel: f.reachLabel,
    address: f.address,
    email: f.email,
    emailHref: `mailto:${f.email}`,
    phone: f.phone,
    phoneHref: f.phone ? `tel:${f.phone.replace(/[^+\d]/g, '')}` : '',
    copyright: f.copyright,
    tagline: f.tagline,
    links: f.navLinks.map((l) => ({ text: l.text, href: l.href })),
    labels: {
      hqAddressLabel: f.hqLabel,
      corporateEmailLabel: f.emailLabel,
      directContactLabel: f.phoneLabel,
      ctaNowText: f.ctaButtonText,
    },
  };
}

export async function getServicesHubData(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<ServicesHubData> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  const editorialEntries = getAllServiceEditorialEntries(locale);

  const services: ServiceCardItem[] = editorialEntries.map((entry, idx) => ({
    number: entry.number,
    slug: entry.slug,
    title: entry.name,
    description: entry.hubSummary,
    href: prefixHref(`/services/${entry.slug}`, locale),
    image: entry.heroImage,
    imageAlt: entry.heroImageAlt,
    ctaText: ui.services.exploreCta,
    wide: idx === 0 || idx === 5,
  }));

  return {
    title: ui.services.hubTitle,
    hero: {
      eyebrow: '',
      headline: ui.services.hubHeroHeadline,
      description: ui.services.hubHeroDescription,
      image: {
        src: ui.services.hubHeroImage,
        alt: ui.services.hubHeroImageAlt,
      },
    },
    introIndex: '',
    introHeading: ui.services.hubIntroHeading,
    services,
  };
}

const DEFAULT_INDUSTRY_IMAGES = [
  '/images/healthcare.webp',
  '/images/technology.webp',
  '/images/retail.webp',
  '/images/back-office.webp',
  '/images/energy.webp',
  '/images/banking.webp',
];

function buildIndustryItems(locale: Locale, ui: UiDictionary): IndustryCardItem[] {
  return ui.industries.items.map((item, idx) => {
    const baseFeature = getSectorFeature(item.slug, idx);
    return {
      number: padIndex(idx + 1),
      slug: item.slug,
      title: item.title,
      subtitleTag: item.subtitleTag,
      description: item.description,
      href: prefixHref('/contact', locale),
      image: DEFAULT_INDUSTRY_IMAGES[idx % DEFAULT_INDUSTRY_IMAGES.length] ?? '/images/technology.webp',
      imageAlt: item.title,
      ctaText: ui.industries.exploreCta,
      wide: idx === 0 || idx === 5,
      feature: {
        ...baseFeature,
        badge: item.badge || baseFeature.badge,
        nodeLabel: item.nodeLabel || baseFeature.nodeLabel,
      },
    };
  });
}

const DEFAULT_STAGE_IMAGES = [
  '/images/service-sales-growth.webp',
  '/images/service-strategy-tech.webp',
  '/images/service-digital-cx.webp',
  '/images/service-customer-care.webp',
  '/images/technology.webp',
  '/images/healthcare.webp',
  '/images/partnership-cta.webp',
];

const DEFAULT_TIER_IMAGES = [
  '/images/service-customer-care.webp',
  '/images/service-sales-growth.webp',
  '/images/service-strategy-tech.webp',
];

const DEFAULT_PHASE_IMAGES = [
  '/images/service-strategy-tech.webp',
  '/images/technology.webp',
  '/images/service-sales-growth.webp',
  '/images/partnership-cta.webp',
];

export async function getPricingData(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<PricingPageData> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));

  const tiers: PricingTierItem[] = ui.pricing.tiers.map((tier, idx) => ({
    number: tier.number,
    name: tier.name,
    price: tier.price,
    period: tier.period,
    quota: tier.quota,
    features: [...tier.features],
    image: DEFAULT_TIER_IMAGES[idx] ?? '/images/service-sales-growth.webp',
    imageAlt: tier.name,
    recommended: tier.recommended,
    ctaText: tier.ctaText,
    ctaHref: prefixHref(tier.ctaHref, locale),
  }));

  return {
    title: ui.pricing.pageTitle,
    hero: {
      eyebrow: ui.pricing.heroEyebrow,
      headline: ui.pricing.heroHeadline,
      description: ui.pricing.heroDescription,
      cta: { text: ui.pricing.heroCtaText, href: prefixHref('/contact', locale) },
      image: { src: '/images/banking.webp', alt: ui.pricing.heroHeadline },
    },
    tiers,
    qualitySla: {
      eyebrow: ui.sla.eyebrow,
      headline: ui.sla.headline,
      description: ui.sla.description,
      negativeTitle: ui.sla.negativeTitle,
      negativeItems: [...ui.sla.negativeItems],
      positiveTitle: ui.sla.positiveTitle,
      positiveItems: [...ui.sla.positiveItems],
    },
    bottomCta: {
      headline: ui.pricing.bottomHeadline,
      button: { text: ui.pricing.heroCtaText, href: prefixHref('/contact', locale) },
    },
    content: PRICING_PAGE[locale],
  };
}

export async function getHomePageData(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<HomePageData> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  const allServices = (await getServicesHubData(locale, ui)).services;
  const pricingFull = await getPricingData(locale, ui);

  const stages: LeadGenStageItem[] = ui.leadGen.stages.map((st, idx) => ({
    number: st.number,
    title: st.title,
    description: st.description,
    image: DEFAULT_STAGE_IMAGES[idx] ?? '/images/service-sales-growth.webp',
    imageAlt: st.title,
  }));

  const phases: ImplementationPhaseItem[] = ui.roadmap.phases.map((ph, idx) => ({
    number: ph.number,
    phaseLabel: ph.phaseLabel,
    title: ph.title,
    description: ph.description,
    image: DEFAULT_PHASE_IMAGES[idx] ?? '/images/service-strategy-tech.webp',
    imageAlt: ph.title,
  }));

  return {
    title: ui.hero.pageTitle,
    hero: {
      eyebrow: ui.hero.eyebrow,
      headline: ui.hero.headline,
      description: ui.hero.description,
      primaryCta: {
        text: ui.hero.primaryCtaText,
        href: prefixHref(ui.hero.primaryCtaHref, locale),
      },
      secondaryCta: {
        text: ui.hero.secondaryCtaText,
        href: prefixHref(ui.hero.secondaryCtaHref, locale),
      },
      image: {
        src: ui.hero.imageSrc,
        alt: ui.hero.imageAlt,
      },
      ...(ui.hero.videoSrc ? { videoSrc: ui.hero.videoSrc } : {}),
    },
    metrics: ui.metrics.items.map((m) => ({ ...m })),
    coreServices: allServices.slice(0, 4),
    featuredIndustries: {
      eyebrow: ui.industries.eyebrow,
      headline: ui.industries.headline,
      description: ui.industries.description,
      items: buildIndustryItems(locale, ui),
      cta: {
        text: ui.industries.allCtaText,
        href: prefixHref(ui.industries.allCtaHref, locale),
      },
    },
    qualitySla: pricingFull.qualitySla,
    leadGenPreview: {
      eyebrow: ui.leadGen.eyebrow,
      headline: ui.leadGen.headline,
      description: ui.leadGen.description,
      backgroundImage: '/images/service-sales-growth.webp',
      stages,
      cta: { text: ui.leadGen.ctaText, href: prefixHref('/contact', locale) },
    },
    pricingPreview: {
      eyebrow: ui.pricing.heroEyebrow,
      headline: ui.pricing.heroHeadline,
      description: ui.pricing.heroDescription,
      tiers: pricingFull.tiers,
      cta: {
        text: locale === 'ar' ? 'استعرض تفاصيل الباقات' : 'SEE PRICING DETAILS',
        href: prefixHref('/pricing', locale),
      },
    },
    roadmapPreview: {
      eyebrow: locale === 'ar' ? 'خارطة التنفيذ' : 'IMPLEMENTATION ROADMAP',
      headline: ui.roadmap.headline,
      description: ui.roadmap.description,
      phases,
      cta: {
        text: ui.roadmap.ctaText,
        href: prefixHref('/contact', locale),
      },
    },
    aboutTeaser: HOME_ABOUT_TEASER[locale],
    caseStudies: HOME_CASE_STUDIES[locale],
    partnersGrouped: HOME_PARTNERS_GROUPED[locale],
    whoIsInsource: {
      badge: ui.company.card1.badge,
      headline: ui.company.card1.headline,
      description: ui.company.card1.description,
      stats: ui.company.card1.stats.map((s) => ({ ...s })),
      images: [],
    },
    whyChooseUs: {
      badge: ui.company.card2.badge,
      headline: ui.company.card2.headline,
      description: ui.company.card2.description,
      stats: ui.company.card2.stats.map((s) => ({ ...s })),
      images: [],
    },
  };
}

export async function getDetailPageData(
  routeKey: string,
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<DetailPageData | null> {
  if (!routeKey.startsWith('/services/')) {
    return null;
  }

  const slug = routeKey.replace(/^\/services\//, '').trim();
  const editorial = getServiceEditorialBySlug(slug, locale);
  if (!editorial) {
    return null;
  }

  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  const categoryHref: '/services' | '/ar/services' =
    locale === 'ar' ? '/ar/services' : '/services';

  const servicesHub = (await getServicesHubData(locale, ui)).services;
  const currentIdx = servicesHub.findIndex((item) => item.slug === slug);
  const relatedItems: DetailPageData['relatedItems'] = [];
  for (let offset = 1; offset <= 3; offset++) {
    const candidate = servicesHub[(Math.max(0, currentIdx) + offset) % servicesHub.length];
    if (candidate && candidate.slug !== slug) {
      relatedItems.push({
        number: candidate.number,
        title: candidate.title,
        description: candidate.description,
        href: candidate.href,
        image: candidate.image,
      });
    }
  }

  const contactHref = prefixHref(`/contact?service=${encodeURIComponent(slug)}`, locale);

  return {
    routeKey,
    slug,
    category: 'SERVICES',
    categoryLabel: ui.detail.servicesCategoryLabel,
    categoryHref,
    indexNumber: editorial.number,
    breadcrumb: `${ui.detail.servicesCategoryLabel} / ${editorial.number}`,
    name: editorial.name,
    title: editorial.seoTitle,
    hero: {
      headline: editorial.heroHeadline,
      description: editorial.heroDescription,
      cta: { text: editorial.heroCtaText, href: contactHref },
      image: {
        src: editorial.heroImage,
        alt: editorial.heroImageAlt,
      },
    },
    frictionPoint: {
      indexLabel: '',
      headline: editorial.capabilitiesHeading,
      description: editorial.heroDescription,
    },
    solutionsGrid: {
      indexLabel: '',
      headline: editorial.capabilitiesHeading,
      subtitle: '',
      items: editorial.capabilities.map((cap, idx) => ({
        number: padIndex(idx + 1),
        title: cap.title,
        description: cap.description,
        image: editorial.heroImage,
      })),
    },
    methodSteps: {
      indexLabel: '',
      headline: editorial.processHeading,
      steps: editorial.processSteps.map((step) => ({
        number: step.num,
        title: step.title,
        description: step.description,
      })),
    },
    whyInsource: {
      indexLabel: '',
      headline: editorial.scopeHeading,
      items: editorial.scopeSpecs.map((spec, idx) => ({
        number: padIndex(idx + 1),
        title: spec.label,
        description: spec.value,
      })),
    },
    ctaSection: {
      headline: editorial.closingHeadline,
      description: editorial.closingSubtitle,
      button: { text: editorial.closingCtaText, href: contactHref },
    },
    relatedItems,
    editorial,
  };
}

export async function getContactPageData(
  locale: Locale = 'en',
  preloadedUi?: UiDictionary
): Promise<ContactPageData> {
  const ui = preloadedUi ?? (await getEffectiveUi(locale));
  const services = (await getServicesHubData(locale, ui)).services.map((s) => ({
    slug: s.slug,
    title: s.title,
    href: s.href,
  }));
  const industries = buildIndustryItems(locale, ui).map((ind) => ({
    title: ind.title,
    href: ind.href,
  }));

  return {
    title: ui.contact.pageTitle,
    headline: ui.contact.headline,
    description: ui.contact.description,
    email: ui.contact.email,
    emailHref: `mailto:${ui.contact.email}`,
    phone: ui.contact.phone,
    phoneHref: ui.contact.phone ? `tel:${ui.contact.phone.replace(/[^+\d]/g, '')}` : '',
    address: ui.contact.address,
    backLink: {
      text: ui.contact.backLabel,
      href: prefixHref('/', locale),
    },
    servicesList: services,
    industriesList: industries,
  };
}

export interface RawScrapedSeoEntry {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  ogType: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
  heroImg: string | null;
  heroImgAlt: string | null;
  jsonLd: Array<Record<string, unknown>>;
}

export interface SeoPageMetadata {
  title: string;
  description: string;
  keywords: string;
  robots: string;
  canonical: string;
  enCanonical: string;
  arCanonical: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  ogTitle: string;
  ogDescription: string;
  ogType: string;
  ogImage: string;
  ogImageLocal: string;
  ogImageAlt: string;
  ogImageType: string;
  ogImageWidth: string;
  ogImageHeight: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageLocal: string;
  twitterImageAlt: string;
  heroPreloadImage: string | null;
  jsonLd: Array<Record<string, unknown>>;
}

const seoDataPath = path.resolve(process.cwd(), 'src/data/seo-metadata.json');
const rawSeoMap: Record<string, RawScrapedSeoEntry> = fs.existsSync(seoDataPath)
  ? (JSON.parse(fs.readFileSync(seoDataPath, 'utf-8')) as Record<string, RawScrapedSeoEntry>)
  : {};

const BASE_ORGANIZATION_SCHEMA: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://insource-eg.com/#organization',
  name: 'Insource',
  url: 'https://insource-eg.com',
  logo: {
    '@type': 'ImageObject',
    url: 'https://insource-eg.com/logo.png',
    width: 512,
    height: 620,
  },
  image: 'https://insource-eg.com/opengraph-image',
  description:
    'Contact center and sales outsourcing company with 9+ years of operations across Egypt, Saudi Arabia, the UAE, and the US.',
  email: 'info@insource-eg.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Cairo',
    addressCountry: 'EG',
  },
  sameAs: [
    'https://www.linkedin.com/company/insourceeg',
    'https://www.facebook.com/insourceeg',
    'https://www.instagram.com/insource.eg',
    'https://x.com/InsourceCX',
    'https://www.tiktok.com/@insource.eg',
  ],
  location: [
    {
      '@type': 'Place',
      name: 'Insource Egypt (Operations HQ)',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Cairo',
        addressCountry: 'EG',
      },
    },
    {
      '@type': 'Place',
      name: 'Insource UAE (Dubai)',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
    },
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'info@insource-eg.com',
      areaServed: ['EG', 'SA', 'AE', 'US'],
      availableLanguage: ['English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'info@insource-eg.com',
      areaServed: ['EG', 'SA', 'AE', 'US'],
      availableLanguage: ['English', 'Arabic'],
    },
  ],
  areaServed: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'United States'],
};

function buildWebsiteSchema(locale: Locale): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://insource-eg.com/#website',
    name: locale === 'ar' ? 'إنسورس | Insource' : 'Insource',
    url: 'https://insource-eg.com',
    description:
      locale === 'ar'
        ? 'شركة تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات عبر مصر والسعودية والإمارات وأمريكا.'
        : 'Contact center and sales outsourcing company with 9+ years of operations across Egypt, Saudi Arabia, the UAE, and the US.',
    publisher: { '@id': 'https://insource-eg.com/#organization' },
    inLanguage: locale,
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function resolveDedicatedOgRoute(routeKey: string, kind: 'opengraph' | 'twitter'): string {
  if (routeKey === '/') {
    return `https://insource-eg.com/${kind}-image`;
  }
  if (
    routeKey === '/about' ||
    routeKey === '/services' ||
    routeKey === '/pricing' ||
    routeKey === '/contact' ||
    routeKey === '/blog'
  ) {
    return `https://insource-eg.com${routeKey}/${kind}-image`;
  }
  if (routeKey.startsWith('/services/')) {
    return `https://insource-eg.com${routeKey}/${kind}-image`;
  }
  return `https://insource-eg.com/${kind}-image`;
}

function resolveLocalOgImage(routeKey: string, remoteUrl: string, kind: 'og' | 'twitter'): string {
  if (routeKey === '/') {
    return `/images/og/home-${kind}.png`;
  }
  if (
    routeKey === '/about' ||
    routeKey === '/services' ||
    routeKey === '/pricing' ||
    routeKey === '/contact' ||
    routeKey === '/blog'
  ) {
    return `/images/og/${routeKey.slice(1)}-${kind}.png`;
  }
  if (routeKey.startsWith('/services/')) {
    const slug = routeKey.replace('/services/', '');
    return `/images/og/services-${slug}-${kind}.png`;
  }
  if (remoteUrl.endsWith('.webp')) {
    const filename = remoteUrl.split('/').pop() || 'brand-hero.webp';
    return `/images/${filename}`;
  }
  return `/images/og/home-${kind}.png`;
}

function inferImageMimeType(urlOrPath: string): string {
  const lower = urlOrPath.split('?')[0]?.toLowerCase() || '';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/png';
}

export interface SeoOverrideInput {
  title?: string | undefined;
  description?: string | undefined;
  robots?: string | undefined;
  ogType?: string | undefined;
  ogImage?: string | undefined;
  ogImageAlt?: string | undefined;
  extraJsonLd?: Array<Record<string, unknown>> | undefined;
}

export async function getSeoMetadata(
  routeKey: string,
  locale: Locale = 'en',
  override?: SeoOverrideInput,
  preloadedUi?: UiDictionary
): Promise<SeoPageMetadata> {
  const cleanRoute = routeKey.replace(/^\/ar(?=\/|$)/, '') || '/';
  const normalizedRoute = cleanRoute === '' ? '/' : cleanRoute;
  const scraped = rawSeoMap[normalizedRoute] || rawSeoMap['/'];

  const enCanonical = `https://insource-eg.com${normalizedRoute === '/' ? '' : normalizedRoute}`;
  const arCanonical = `https://insource-eg.com/ar${normalizedRoute === '/' ? '' : normalizedRoute}`;
  const canonical = locale === 'ar' ? arCanonical : enCanonical;

  const arSeoEntry = locale === 'ar' ? AR_SEO[normalizedRoute] : undefined;
  const serviceSlug = normalizedRoute.startsWith('/services/')
    ? normalizedRoute.replace(/^\/services\//, '')
    : '';
  const serviceEditorial = serviceSlug ? getServiceEditorialBySlug(serviceSlug, locale) : null;

  let pageTitle = decodeHtmlEntities(
    override?.title ||
      serviceEditorial?.seoTitle ||
      arSeoEntry?.title ||
      scraped?.title ||
      extractedPages[normalizedRoute]?.title ||
      (locale === 'ar'
        ? 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات'
        : 'Insource | Customer Experience, Sales & Growth Operations')
  );

  let description = decodeHtmlEntities(
    override?.description ||
      serviceEditorial?.seoDescription ||
      arSeoEntry?.description ||
      scraped?.description ||
      (locale === 'ar'
        ? 'إنسورس شركة متخصصة في تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات وأكثر من 200 وكيل تم تدريبهم ونشرهم عبر مصر والسعودية والإمارات وأمريكا.'
        : 'Insource is a contact center and sales outsourcing company with 9+ years of operations across Egypt, Saudi Arabia, the UAE, and the US.')
  );

  if (normalizedRoute === '/blog' && !override?.title && locale === 'en') {
    pageTitle = 'Operations Journal | Insource Blog';
    description =
      'Practical contact center playbooks, sales outreach guides, QA calibration frameworks, and CRM notes written by Insource delivery leads in Egypt.';
  } else if (normalizedRoute === '/about' && !override?.title) {
    pageTitle =
      locale === 'ar'
        ? 'من نحن وشركاء النجاح | إنسورس'
        : 'About Us & Success Partners | Insource';
    description =
      locale === 'ar'
        ? 'تعرّف على إنسورس، شركة تعهيد مراكز الاتصال والمبيعات بخبرة تتجاوز 9 سنوات وأكثر من 200 وكيل تم تدريبهم ونشرهم عبر 4 أسواق.'
        : 'Meet Insource—a contact center and sales outsourcing company with 9+ years of operations and 200+ agents trained and deployed across Egypt, Saudi Arabia, the UAE, and the US.';
  }

  const normalizeOverrideImage = (rawImg: string): string =>
    rawImg.startsWith('http://') || rawImg.startsWith('https://')
      ? rawImg
      : `https://insource-eg.com${rawImg.startsWith('/') ? rawImg : `/${rawImg}`}`;

  const ogImageRemote = override?.ogImage
    ? normalizeOverrideImage(override.ogImage)
    : resolveDedicatedOgRoute(normalizedRoute, 'opengraph');
  const twitterImageRemote = override?.ogImage
    ? normalizeOverrideImage(override.ogImage)
    : resolveDedicatedOgRoute(normalizedRoute, 'twitter');
  const ogImageLocal = override?.ogImage || resolveLocalOgImage(normalizedRoute, ogImageRemote, 'og');
  const twitterImageLocal =
    override?.ogImage || resolveLocalOgImage(normalizedRoute, twitterImageRemote, 'twitter');

  const heroPreloadImage =
    serviceEditorial?.heroImage || (scraped?.heroImg ? cleanImageUrl(scraped.heroImg) : null);

  const routeKeywords =
    locale === 'ar'
      ? [
          'إنسورس مصر',
          'تعهيد مراكز الاتصال',
          'تجربة العملاء الرقمية',
          'مبيعات B2B في الخليج',
          'فرق SDR مخصصة',
          'الدعم الفني للشركات',
          pageTitle.replace(/\s*\|\s*إنسورس/i, ''),
        ].join(', ')
      : [
          'Insource Egypt',
          'BPO Egypt',
          'Customer Experience Outsourcing MENA',
          'Digital CX Operations',
          'Outsourced SDR Team',
          'B2B Lead Generation Egypt',
          'Omnichannel Customer Care',
          'Technical Support Outsourcing',
          pageTitle.replace(/\s*\|\s*Insource/i, ''),
        ].join(', ');

  const cleanArTitle = pageTitle
    .replace(/\s*\|\s*إنسورس\s*$/i, '')
    .replace(/^إنسورس\s*\|\s*/i, '')
    .trim();
  const localizedLeafName =
    override?.title || serviceEditorial?.name || arSeoEntry?.ogTitle || cleanArTitle || pageTitle;

  const arBreadcrumbMap: Record<string, { name: string; item: string }> = {
    'https://insource-eg.com/': { name: 'الرئيسية', item: 'https://insource-eg.com/ar' },
    'https://insource-eg.com/services': { name: 'الخدمات', item: 'https://insource-eg.com/ar/services' },
    'https://insource-eg.com/pricing': { name: 'الباقات', item: 'https://insource-eg.com/ar/pricing' },
    'https://insource-eg.com/about': { name: 'من نحن', item: 'https://insource-eg.com/ar/about' },
    'https://insource-eg.com/blog': { name: 'المدونة', item: 'https://insource-eg.com/ar/blog' },
    'https://insource-eg.com/contact': { name: 'تواصل معنا', item: 'https://insource-eg.com/ar/contact' },
  };

  const schemas: Array<Record<string, unknown>> = [];
  const rawSchemas = scraped?.jsonLd || [];
  const hasOrg = rawSchemas.some((s) => s['@type'] === 'Organization');
  const hasSite = rawSchemas.some((s) => s['@type'] === 'WebSite');

  if (!hasOrg) schemas.push(BASE_ORGANIZATION_SCHEMA);
  if (!hasSite) schemas.push(buildWebsiteSchema(locale));
  for (const s of rawSchemas) {
    const schemaType = s['@type'];
    if (schemaType === 'Organization') {
      schemas.push(BASE_ORGANIZATION_SCHEMA);
    } else if (schemaType === 'WebSite') {
      schemas.push(buildWebsiteSchema(locale));
    } else if (
      locale === 'ar' &&
      (schemaType === 'WebPage' ||
        schemaType === 'ContactPage' ||
        schemaType === 'AboutPage' ||
        schemaType === 'CollectionPage')
    ) {
      const rawId = typeof s['@id'] === 'string' ? s['@id'] : '';
      const hashIdx = rawId.indexOf('#');
      const idSuffix = hashIdx >= 0 ? rawId.slice(hashIdx) : '#webpage';
      const localizedPage: Record<string, unknown> = {
        ...s,
        '@id': `${canonical}${idSuffix}`,
        url: canonical,
        name: localizedLeafName,
        description,
        inLanguage: 'ar',
      };
      if (typeof s.about === 'string') {
        localizedPage.about = localizedLeafName;
      }
      schemas.push(localizedPage);
    } else if (locale === 'ar' && schemaType === 'BreadcrumbList') {
      const items = Array.isArray(s.itemListElement)
        ? (s.itemListElement as Array<Record<string, unknown>>).map((entry) => {
            const rawItem = typeof entry.item === 'string' ? entry.item : '';
            const mapped = arBreadcrumbMap[rawItem];
            if (mapped) {
              return { ...entry, name: mapped.name, item: mapped.item };
            }
            return {
              ...entry,
              name: localizedLeafName,
              item: canonical,
            };
          })
        : [];
      schemas.push({
        ...s,
        itemListElement: items,
      });
    } else if (schemaType === 'Service') {
      const serviceImage = serviceEditorial?.heroImage
        ? `https://insource-eg.com${serviceEditorial.heroImage}`
        : s.image;
      schemas.push({
        ...s,
        '@id': `${canonical}#service`,
        name: locale === 'ar' ? localizedLeafName : serviceEditorial?.name || s.name,
        description,
        url: canonical,
        image: serviceImage,
      });
    } else {
      schemas.push(s);
    }
  }

  if (normalizedRoute === '/pricing') {
    const pricing = await getPricingData(locale, preloadedUi);
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      '@id': `${canonical}#offers`,
      name:
        locale === 'ar'
          ? 'خطط التشغيل المخصصة من إنسورس'
          : 'Insource Custom Outbound & CX Operations',
      url: canonical,
      itemListElement: pricing.tiers.map((tier, idx) => {
        const numericPrice = tier.price.replace(/[^0-9.]/g, '');
        const offer: Record<string, unknown> = {
          '@type': 'Offer',
          position: idx + 1,
          name: tier.name,
          description: tier.features.join(', '),
          url: locale === 'ar' ? 'https://insource-eg.com/ar/contact' : 'https://insource-eg.com/contact',
          seller: { '@id': 'https://insource-eg.com/#organization' },
        };
        if (numericPrice) {
          offer.price = numericPrice;
          offer.priceCurrency = 'USD';
        }
        return offer;
      }),
    });

    if (pricing.content.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: pricing.content.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      });
    }
  } else if (normalizedRoute === '/services') {
    const services = (await getServicesHubData(locale, preloadedUi)).services;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#itemlist`,
      name:
        locale === 'ar'
          ? 'خدمات إنسورس لتجربة العملاء والنمو'
          : 'Insource Customer Experience & Growth Services',
      itemListElement: services.map((s, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: s.title,
        description: s.description,
        url: `https://insource-eg.com${s.href}`,
      })),
    });
  } else if (serviceEditorial && serviceEditorial.faqs && serviceEditorial.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: serviceEditorial.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  if (override?.extraJsonLd) {
    for (const item of override.extraJsonLd) {
      schemas.push(item);
    }
  }

  const ogTitle = decodeHtmlEntities(
    override?.title || serviceEditorial?.seoTitle || arSeoEntry?.ogTitle || scraped?.ogTitle || pageTitle
  );
  const ogDescription = decodeHtmlEntities(
    override?.description ||
      serviceEditorial?.seoDescription ||
      arSeoEntry?.ogDescription ||
      scraped?.ogDescription ||
      description
  );

  const arDefaultImageAlt = cleanArTitle
    ? `${cleanArTitle} — إنسورس`
    : 'إنسورس — عمليات تجربة العملاء والمبيعات والتقنية';
  const enDefaultImageAlt = `${pageTitle} — Insource customer experience, sales, and technology operations`;

  return {
    title: pageTitle,
    description,
    keywords: routeKeywords,
    robots: override?.robots || 'index, follow',
    canonical,
    enCanonical,
    arCanonical,
    ogLocale: locale === 'ar' ? 'ar_EG' : 'en_US',
    ogLocaleAlternate: locale === 'ar' ? 'en_US' : 'ar_EG',
    ogTitle,
    ogDescription,
    ogType: override?.ogType || scraped?.ogType || 'website',
    ogImage: ogImageRemote,
    ogImageLocal,
    ogImageAlt: decodeHtmlEntities(
      override?.ogImageAlt ||
        (locale === 'ar' ? arDefaultImageAlt : scraped?.ogImageAlt || enDefaultImageAlt)
    ),
    ogImageType: inferImageMimeType(ogImageLocal),
    ogImageWidth: '1200',
    ogImageHeight: '630',
    twitterCard: scraped?.twitterCard || 'summary_large_image',
    twitterTitle: ogTitle,
    twitterDescription: ogDescription,
    twitterImage: twitterImageRemote,
    twitterImageLocal,
    twitterImageAlt: decodeHtmlEntities(
      override?.ogImageAlt ||
        (locale === 'ar'
          ? arDefaultImageAlt
          : scraped?.twitterImageAlt || scraped?.ogImageAlt || enDefaultImageAlt)
    ),
    heroPreloadImage,
    jsonLd: schemas,
  };
}
