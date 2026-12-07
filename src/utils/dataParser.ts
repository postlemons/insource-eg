import fs from 'node:fs';
import path from 'node:path';
import { HOME_ABOUT_TEASER, type HomeAboutTeaserContent } from '../content/home';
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
  if (rawSrc.startsWith('/images/') || rawSrc.startsWith('/uploads/')) {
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

export function getUiDictionary(locale: Locale = 'en'): UiDictionary {
  return getEffectiveUi(locale);
}

export function getNavigationLinks(locale: Locale = 'en'): NavLink[] {
  const ui = getEffectiveUi(locale);
  return ui.navbar.links.map((l) => ({
    text: l.text,
    href: l.href,
  }));
}

export function getFooterLinks(locale: Locale = 'en'): NavLink[] {
  const ui = getEffectiveUi(locale);
  return ui.footer.navLinks.map((l) => ({
    text: l.text,
    href: l.href,
  }));
}

export function getFooterData(locale: Locale = 'en'): FooterData {
  const ui = getEffectiveUi(locale);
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
    phoneHref: `tel:${f.phone.replace(/[^+\d]/g, '')}`,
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

export function getServicesHubData(locale: Locale = 'en'): ServicesHubData {
  const ui = getEffectiveUi(locale);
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

function buildIndustryItems(locale: Locale): IndustryCardItem[] {
  const ui = getEffectiveUi(locale);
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

export function getPricingData(locale: Locale = 'en'): PricingPageData {
  const ui = getEffectiveUi(locale);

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

export function getHomePageData(locale: Locale = 'en'): HomePageData {
  const ui = getEffectiveUi(locale);
  const allServices = getServicesHubData(locale).services;
  const pricingFull = getPricingData(locale);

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
    },
    metrics: ui.metrics.items.map((m) => ({ ...m })),
    coreServices: allServices.slice(0, 4),
    featuredIndustries: {
      eyebrow: ui.industries.eyebrow,
      headline: ui.industries.headline,
      description: ui.industries.description,
      items: buildIndustryItems(locale),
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

export function getDetailPageData(routeKey: string, locale: Locale = 'en'): DetailPageData | null {
  if (!routeKey.startsWith('/services/')) {
    return null;
  }

  const slug = routeKey.replace(/^\/services\//, '').trim();
  const editorial = getServiceEditorialBySlug(slug, locale);
  if (!editorial) {
    return null;
  }

  const ui = getEffectiveUi(locale);
  const categoryHref: '/services' | '/ar/services' =
    locale === 'ar' ? '/ar/services' : '/services';

  const servicesHub = getServicesHubData(locale).services;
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

export function getContactPageData(locale: Locale = 'en'): ContactPageData {
  const ui = getEffectiveUi(locale);
  const services = getServicesHubData(locale).services.map((s) => ({
    slug: s.slug,
    title: s.title,
    href: s.href,
  }));
  const industries = buildIndustryItems(locale).map((ind) => ({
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
    phoneHref: `tel:${ui.contact.phone.replace(/[^+\d]/g, '')}`,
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
    'Customer experience, sales, and digital operations powered by people, technology, and AI across Egypt and the GCC.',
  email: 'Bassant.Mohamed@insource-eg.com',
  telephone: '+20 102 964 4933',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '4 Emad El Din Kamel, Awel Abbas',
    addressLocality: 'Nasr City',
    addressRegion: 'Cairo',
    postalCode: '11765',
    addressCountry: 'EG',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+20-102-964-4933',
      contactType: 'sales',
      email: 'Bassant.Mohamed@insource-eg.com',
      areaServed: ['EG', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM'],
      availableLanguage: ['English', 'Arabic'],
    },
    {
      '@type': 'ContactPoint',
      telephone: '+20-102-964-4933',
      contactType: 'customer support',
      email: 'Bassant.Mohamed@insource-eg.com',
      areaServed: ['EG', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM'],
      availableLanguage: ['English', 'Arabic'],
    },
  ],
  areaServed: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'GCC'],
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
        ? 'عمليات تجربة العملاء والمبيعات والتمكين الرقمي عبر مصر ودول الخليج.'
        : 'Customer experience, sales, and digital operations powered by people, technology, and AI across Egypt and the GCC.',
    publisher: { '@id': 'https://insource-eg.com/#organization' },
    inLanguage: locale,
  };
}

function resolveLocalOgImage(routeKey: string, remoteUrl: string, kind: 'og' | 'twitter'): string {
  if (routeKey === '/') {
    return `/images/og/home-${kind}.png`;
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

export interface SeoOverrideInput {
  title?: string | undefined;
  description?: string | undefined;
  ogType?: string | undefined;
  ogImage?: string | undefined;
  ogImageAlt?: string | undefined;
  extraJsonLd?: Array<Record<string, unknown>> | undefined;
}

export function getSeoMetadata(
  routeKey: string,
  locale: Locale = 'en',
  override?: SeoOverrideInput
): SeoPageMetadata {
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

  let pageTitle =
    override?.title ||
    serviceEditorial?.seoTitle ||
    arSeoEntry?.title ||
    scraped?.title ||
    extractedPages[normalizedRoute]?.title ||
    (locale === 'ar'
      ? 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات'
      : 'Insource | Customer Experience, Sales & Growth Operations');

  let description =
    override?.description ||
    serviceEditorial?.seoDescription ||
    arSeoEntry?.description ||
    scraped?.description ||
    (locale === 'ar'
      ? 'تبني إنسورس وتدير فرق تجربة العملاء، والدعم الفني، والمبيعات الخارجية، والتقنية عبر مصر ودول الخليج.'
      : 'Insource builds and runs customer care, digital CX, sales, lead-generation, and technology operations across Egypt and the GCC.');

  if (normalizedRoute === '/blog' && !override?.title && locale === 'en') {
    pageTitle = 'Operations Journal | Insource Blog';
    description =
      'Practical guides, QA frameworks, and operating habits written by our delivery leads in Egypt.';
  } else if (normalizedRoute === '/about' && !override?.title) {
    pageTitle =
      locale === 'ar'
        ? 'من نحن وشركاء النجاح | إنسورس'
        : 'About Us & Success Partners | Insource';
    description =
      locale === 'ar'
        ? 'تعرّف على إنسورس، شريك المبيعات وتجربة العملاء من مصر للشركات في الشرق الأوسط والسوق الأمريكي.'
        : 'Meet Insource, an Egypt-based B2B sales, customer care, and operations partner serving organizations across MENA and the United States.';
  }

  const ogImageRemote = override?.ogImage
    ? `https://insource-eg.com${override.ogImage}`
    : scraped?.ogImage || 'https://insource-eg.com/opengraph-image';
  const twitterImageRemote = override?.ogImage
    ? `https://insource-eg.com${override.ogImage}`
    : scraped?.twitterImage || ogImageRemote;
  const ogImageLocal = override?.ogImage || resolveLocalOgImage(normalizedRoute, ogImageRemote, 'og');
  const twitterImageLocal =
    override?.ogImage || resolveLocalOgImage(normalizedRoute, twitterImageRemote, 'twitter');
  const isWebpOg = ogImageLocal.endsWith('.webp');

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
          'Customer Experience Outsourcing GCC',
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
    } else if (locale === 'ar' && (schemaType === 'WebPage' || schemaType === 'ContactPage')) {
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
    } else if (locale === 'ar' && schemaType === 'Service') {
      schemas.push({
        ...s,
        '@id': `${canonical}#service`,
        name: localizedLeafName,
        description,
        url: canonical,
      });
    } else {
      schemas.push(s);
    }
  }

  if (normalizedRoute === '/pricing') {
    const pricing = getPricingData(locale);
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      '@id': `${canonical}#offers`,
      name:
        locale === 'ar'
          ? 'خطط التشغيل المخصصة من إنسورس'
          : 'Insource Custom Outbound & CX Operations',
      url: canonical,
      itemListElement: pricing.tiers.map((tier, idx) => ({
        '@type': 'Offer',
        position: idx + 1,
        name: tier.name,
        description: tier.features.join(', '),
        price: tier.price.replace(/[^0-9.]/g, ''),
        priceCurrency: 'USD',
        url: locale === 'ar' ? 'https://insource-eg.com/ar/contact' : 'https://insource-eg.com/contact',
        seller: { '@id': 'https://insource-eg.com/#organization' },
      })),
    });
  } else if (normalizedRoute === '/services') {
    const services = getServicesHubData(locale).services;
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
  }

  if (override?.extraJsonLd) {
    for (const item of override.extraJsonLd) {
      schemas.push(item);
    }
  }

  const ogTitle =
    override?.title || serviceEditorial?.seoTitle || arSeoEntry?.ogTitle || scraped?.ogTitle || pageTitle;
  const ogDescription =
    override?.description ||
    serviceEditorial?.seoDescription ||
    arSeoEntry?.ogDescription ||
    scraped?.ogDescription ||
    description;

  const arDefaultImageAlt = cleanArTitle
    ? `${cleanArTitle} — إنسورس`
    : 'إنسورس — عمليات تجربة العملاء والمبيعات والتقنية';
  const enDefaultImageAlt = `${pageTitle} — Insource customer experience, sales, and technology operations`;

  return {
    title: pageTitle,
    description,
    keywords: routeKeywords,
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
    ogImageAlt:
      override?.ogImageAlt ||
      (locale === 'ar' ? arDefaultImageAlt : scraped?.ogImageAlt || enDefaultImageAlt),
    ogImageType: isWebpOg ? 'image/webp' : 'image/png',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    twitterCard: scraped?.twitterCard || 'summary_large_image',
    twitterTitle: ogTitle,
    twitterDescription: ogDescription,
    twitterImage: twitterImageRemote,
    twitterImageLocal,
    twitterImageAlt:
      override?.ogImageAlt ||
      (locale === 'ar'
        ? arDefaultImageAlt
        : scraped?.twitterImageAlt || scraped?.ogImageAlt || enDefaultImageAlt),
    heroPreloadImage,
    jsonLd: schemas,
  };
}
