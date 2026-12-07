import fs from 'node:fs';
import path from 'node:path';
import { AR_DETAILS, AR_SEO } from '../data/i18n-ar';
import { getEffectiveUi } from '../services/cmsService';
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import { SectorFeatureConfig, getSectorFeature } from './industryCards';

export interface RawHeading {
  tag: string;
  text: string;
}

export interface RawButton {
  text: string;
  href: string;
}

export interface RawImage {
  src: string;
  alt: string;
}

export interface RawSection {
  headings: RawHeading[];
  paragraphs: string[];
  lists: string[];
  buttons: RawButton[];
  images: RawImage[];
}

export interface RawPageData {
  title: string;
  sections: RawSection[];
}

export type ExtractedPagesMap = Record<string, RawPageData>;

export interface NavLink {
  text: string;
  href: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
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

export interface IndustriesHubData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    image: ImageAsset;
  };
  introIndex: string;
  introHeading: string;
  industries: IndustryCardItem[];
}

export interface LeadGenPageData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    cta: RawButton;
    image: ImageAsset;
  };
  stages: LeadGenStageItem[];
  qualitySla: HomePageData['qualitySla'];
  bottomCta: {
    headline: string;
    button: RawButton;
  };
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
}

export interface ImplementationPageData {
  title: string;
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    cta: RawButton;
    image: ImageAsset;
  };
  whoIsInsource: HomePageData['whoIsInsource'];
  whyChooseUs: HomePageData['whyChooseUs'];
  phases: ImplementationPhaseItem[];
  bottomCta: {
    headline: string;
    button: RawButton;
  };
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
  servicesList: Array<{ title: string; href: string }>;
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

const dataPath = path.resolve(process.cwd(), 'src/data/extracted-pages.json');
const rawJson = fs.readFileSync(dataPath, 'utf-8');
export const extractedPages: ExtractedPagesMap = JSON.parse(rawJson) as ExtractedPagesMap;

export function cleanImageUrl(rawSrc: string | undefined): string {
  if (!rawSrc) {
    return '/images/brand-hero.webp';
  }
  if (rawSrc.startsWith('/images/') || rawSrc.startsWith('/uploads/')) {
    return rawSrc;
  }
  try {
    if (rawSrc.includes('url=')) {
      const parsed = new URL(rawSrc, 'https://insource-eg.com');
      const urlParam = parsed.searchParams.get('url');
      if (urlParam) {
        const cleanFilename = urlParam.replace(/^\/+/, '');
        return `/images/${cleanFilename}`;
      }
    }
  } catch {
    // Fallback to regex parsing below
  }
  const match = rawSrc.match(/url=([^&]+)/);
  if (match && match[1]) {
    const decoded = decodeURIComponent(match[1]).replace(/^\/+/, '');
    return `/images/${decoded}`;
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
  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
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
  const page = extractedPages['/services'];
  const gridSec = page?.sections[2];
  const buttons = gridSec?.buttons || [];
  const images = gridSec?.images || [];

  const services: ServiceCardItem[] = ui.services.items.map((item, idx) => {
    const img = images[idx];
    const baseHref = buttons[idx]?.href || `/services/${item.slug}`;
    return {
      number: padIndex(idx + 1),
      slug: item.slug,
      title: item.title,
      description: item.description,
      href: prefixHref(baseHref, locale),
      image: cleanImageUrl(img?.src),
      imageAlt: locale === 'ar' ? item.title : img?.alt || item.title,
      ctaText: `${ui.services.exploreCta} ↗`,
      wide: idx === 0 || idx === 5,
    };
  });

  return {
    title: ui.services.hubTitle,
    hero: {
      eyebrow: ui.pillars.eyebrow,
      headline: ui.services.hubHeroHeadline,
      description: ui.services.hubHeroDescription,
      image: {
        src: ui.services.hubHeroImage,
        alt: ui.services.hubHeroImageAlt,
      },
    },
    introIndex: ui.hero.scrollLabel,
    introHeading: ui.services.hubIntroHeading,
    services,
  };
}

export function getIndustriesHubData(locale: Locale = 'en'): IndustriesHubData {
  const ui = getEffectiveUi(locale);
  const page = extractedPages['/industries'];
  const gridSec = page?.sections[2];
  const images = gridSec?.images || [];

  const industries: IndustryCardItem[] = ui.industries.items.map((item, idx) => {
    const img = images[idx];
    const baseFeature = getSectorFeature(item.slug, idx);
    const localizedFeature: SectorFeatureConfig = {
      ...baseFeature,
      badge: item.badge || baseFeature.badge,
      nodeLabel: item.nodeLabel || baseFeature.nodeLabel,
    };

    return {
      number: padIndex(idx + 1),
      slug: item.slug,
      title: item.title,
      subtitleTag: item.subtitleTag,
      description: item.description,
      href: prefixHref('/#industries-section', locale),
      image: cleanImageUrl(img?.src),
      imageAlt: locale === 'ar' ? item.title : img?.alt || item.title,
      ctaText: `${ui.industries.exploreCta} ↗`,
      wide: idx === 0 || idx === 5 || idx === 10,
      feature: localizedFeature,
    };
  });

  return {
    title: ui.industries.hubTitle,
    hero: {
      eyebrow: ui.industries.eyebrow,
      headline: ui.industries.hubHeroHeadline,
      description: ui.industries.hubHeroDescription,
      image: {
        src: ui.industries.hubHeroImage,
        alt: ui.industries.hubHeroImageAlt,
      },
    },
    introIndex: ui.hero.scrollLabel,
    introHeading: ui.industries.hubIntroHeading,
    industries,
  };
}

export function getLeadGenData(locale: Locale = 'en'): LeadGenPageData {
  const ui = getEffectiveUi(locale);
  const page = extractedPages['/lead-gen'];
  const heroSec = page?.sections[1];
  const stagesSec = page?.sections[2];
  const images = stagesSec?.images || [];

  const stages: LeadGenStageItem[] = ui.leadGen.stages.map((st, idx) => ({
    number: st.number,
    title: st.title,
    description: st.description,
    image: cleanImageUrl(images[idx]?.src),
    imageAlt: st.title,
  }));

  return {
    title: ui.leadGen.pageTitle,
    hero: {
      eyebrow: ui.leadGen.eyebrow,
      headline: ui.leadGen.headline,
      description: ui.leadGen.description,
      cta: { text: ui.leadGen.ctaText, href: prefixHref('/contact', locale) },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: locale === 'ar' ? ui.leadGen.headline : heroSec?.images[0]?.alt || 'Lead Gen Engine at Insource',
      },
    },
    stages,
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
      headline: ui.leadGen.bottomHeadline,
      button: { text: ui.leadGen.ctaText, href: prefixHref('/contact', locale) },
    },
  };
}

export function getPricingData(locale: Locale = 'en'): PricingPageData {
  const ui = getEffectiveUi(locale);
  const page = extractedPages['/pricing'];
  const heroSec = page?.sections[1];
  const tiersSec = page?.sections[2];
  const images = tiersSec?.images || [];

  const tiers: PricingTierItem[] = ui.pricing.tiers.map((tier, idx) => ({
    number: tier.number,
    name: tier.name,
    price: tier.price,
    period: tier.period,
    quota: tier.quota,
    features: [...tier.features],
    image: cleanImageUrl(images[idx]?.src),
    imageAlt: tier.name,
    recommended: tier.recommended,
    ctaText: tier.ctaText,
    ctaHref: prefixHref('/contact', locale),
  }));

  return {
    title: ui.pricing.pageTitle,
    hero: {
      eyebrow: ui.pricing.heroEyebrow,
      headline: ui.pricing.heroHeadline,
      description: ui.pricing.heroDescription,
      cta: { text: ui.pricing.heroCtaText, href: prefixHref('/contact', locale) },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: locale === 'ar' ? ui.pricing.heroHeadline : heroSec?.images[0]?.alt || 'Pricing at Insource',
      },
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
      button: { text: ui.pricing.ctaText, href: prefixHref('/contact', locale) },
    },
  };
}

const DEFAULT_PHASE_IMAGES = [
  '/images/service-strategy-tech.webp',
  '/images/technology.webp',
  '/images/service-sales-growth.webp',
  '/images/partnership-cta.webp',
];

export function getImplementationData(locale: Locale = 'en'): ImplementationPageData {
  const ui = getEffectiveUi(locale);
  const home = extractedPages['/'];
  const page = extractedPages['/implementation'];
  const heroSec = page?.sections[1];
  const whoSec = home?.sections[9];
  const whySec = home?.sections[10];

  const phases: ImplementationPhaseItem[] = ui.roadmap.phases.map((ph, idx) => ({
    number: ph.number,
    phaseLabel: ph.phaseLabel,
    title: ph.title,
    description: ph.description,
    image: DEFAULT_PHASE_IMAGES[idx] ?? '/images/service-strategy-tech.webp',
    imageAlt: ph.title,
  }));

  return {
    title:
      locale === 'ar'
        ? 'من هي إنسورس وخارطة التنفيذ | إنسورس'
        : 'Who Is Insource & Implementation Roadmap | Insource',
    hero: {
      eyebrow: '',
      headline: ui.roadmap.headline,
      description: ui.roadmap.description,
      cta: { text: ui.roadmap.ctaText, href: prefixHref('/contact', locale) },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: ui.roadmap.headline,
      },
    },
    whoIsInsource: {
      badge: ui.company.card1.badge,
      headline: ui.company.card1.headline,
      description: ui.company.card1.description,
      stats: ui.company.card1.stats.map((s) => ({ ...s })),
      images: (whoSec?.images || []).map((img, idx) => ({
        src: cleanImageUrl(img.src),
        alt: ui.company.card1.imageAlts[idx] ?? img.alt ?? 'Insource operations',
      })),
    },
    whyChooseUs: {
      badge: ui.company.card2.badge,
      headline: ui.company.card2.headline,
      description: ui.company.card2.description,
      stats: ui.company.card2.stats.map((s) => ({ ...s })),
      images: (whySec?.images || []).map((img, idx) => ({
        src: cleanImageUrl(img.src),
        alt: ui.company.card2.imageAlts[idx] ?? img.alt ?? 'Insource operations',
      })),
    },
    phases,
    bottomCta: {
      headline: ui.leadGen.bottomHeadline,
      button: { text: ui.roadmap.ctaText, href: prefixHref('/contact', locale) },
    },
  };
}

export function getHomePageData(locale: Locale = 'en'): HomePageData {
  const ui = getEffectiveUi(locale);
  const home = extractedPages['/'];
  const leadGenSec = home?.sections[6];

  const allServices = getServicesHubData(locale).services;
  const allIndustries = getIndustriesHubData(locale).industries;
  const leadGenFull = getLeadGenData(locale);
  const pricingFull = getPricingData(locale);
  const implementationFull = getImplementationData(locale);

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
      items: allIndustries,
      cta: {
        text: ui.industries.allCtaText,
        href: prefixHref(ui.industries.allCtaHref, locale),
      },
    },
    qualitySla: leadGenFull.qualitySla,
    leadGenPreview: {
      eyebrow: ui.leadGen.eyebrow,
      headline: ui.leadGen.headline,
      description: ui.leadGen.description,
      backgroundImage: cleanImageUrl(leadGenSec?.images[0]?.src),
      stages: leadGenFull.stages,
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
      phases: implementationFull.phases,
      cta: {
        text: ui.roadmap.ctaText,
        href: prefixHref('/contact', locale),
      },
    },
    whoIsInsource: implementationFull.whoIsInsource,
    whyChooseUs: implementationFull.whyChooseUs,
  };
}

const SOLUTION_CARD_FALLBACK_IMAGES = [
  '/images/service-digital-cx.webp',
  '/images/service-customer-care.webp',
  '/images/service-sales-growth.webp',
  '/images/service-strategy-tech.webp',
];

export function getDetailPageData(routeKey: string, locale: Locale = 'en'): DetailPageData | null {
  if (!routeKey.startsWith('/services/')) {
    return null;
  }
  const page = extractedPages[routeKey];
  if (!page) {
    return null;
  }

  const ui = getEffectiveUi(locale);
  const isService = true;
  const category: 'SERVICES' | 'INDUSTRIES' = 'SERVICES';
  const categoryLabel = ui.detail.servicesCategoryLabel;
  const categoryHref: '/services' | '/industries' | '/ar/services' | '/ar/industries' =
    locale === 'ar' ? '/ar/services' : '/services';
  const slug = routeKey.replace(/^\/services\//, '');

  const servicesHub = getServicesHubData(locale).services;

  let indexNumber = '01';
  const found = servicesHub.find((s) => s.slug === slug);
  if (found) indexNumber = found.number;

  const heroSec = page.sections[1];
  const frictionSec = page.sections[2];
  const solutionSec = page.sections[3];
  const methodSec = page.sections[4];
  const whySec = page.sections[5];
  const ctaSec = page.sections[6];

  const heroImageSrc = cleanImageUrl(heroSec?.images[0]?.src);

  const solH3s = (solutionSec?.headings || []).filter((h) => h.tag === 'H3');
  const solParas = solutionSec?.paragraphs || [];
  const methodH3s = (methodSec?.headings || []).filter((h) => h.tag === 'H3');
  const methodParas = methodSec?.paragraphs || [];
  const whyH3s = (whySec?.headings || []).filter((h) => h.tag === 'H3');
  const whyParas = whySec?.paragraphs || [];

  const pool = servicesHub;
  const currentIdx = pool.findIndex((item) => item.slug === slug);
  const relatedItems: DetailPageData['relatedItems'] = [];
  for (let offset = 1; offset <= 3; offset++) {
    const candidate = pool[(Math.max(0, currentIdx) + offset) % pool.length];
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

  const arEntry = locale === 'ar' ? AR_DETAILS[routeKey] : undefined;
  const contactHref = prefixHref('/contact', locale);

  if (arEntry) {
    return {
      routeKey,
      slug,
      category,
      categoryLabel,
      categoryHref,
      indexNumber,
      breadcrumb: arEntry.breadcrumb,
      name: arEntry.name,
      title: arEntry.title,
      hero: {
        headline: arEntry.hero.headline,
        description: arEntry.hero.description,
        cta: { text: arEntry.hero.ctaText, href: contactHref },
        image: {
          src: heroImageSrc,
          alt: arEntry.name,
        },
      },
      frictionPoint: {
        indexLabel: ui.detail.frictionIndexLabel,
        headline: arEntry.frictionPoint.headline,
        description: arEntry.frictionPoint.description,
      },
      solutionsGrid: {
        indexLabel: ui.detail.solutionIndexLabel,
        headline: arEntry.solutionsGrid.headline,
        subtitle: arEntry.solutionsGrid.subtitle,
        items: arEntry.solutionsGrid.items.map((item, i) => ({
          number: padIndex(i + 1),
          title: item.title,
          description: item.description,
          image:
            i === 0
              ? heroImageSrc
              : SOLUTION_CARD_FALLBACK_IMAGES[i % SOLUTION_CARD_FALLBACK_IMAGES.length] ||
                heroImageSrc,
        })),
      },
      methodSteps: {
        indexLabel: ui.detail.methodIndexLabel,
        headline: arEntry.methodSteps.headline,
        steps: arEntry.methodSteps.steps.map((step, i) => ({
          number: padIndex(i + 1),
          title: step.title,
          description: step.description,
        })),
      },
      whyInsource: {
        indexLabel: ui.detail.whyIndexLabel,
        headline: arEntry.whyInsource.headline,
        items: arEntry.whyInsource.items.map((item, i) => ({
          number: padIndex(i + 1),
          title: item.title,
          description: item.description,
        })),
      },
      ctaSection: {
        headline: arEntry.ctaSection.headline,
        description: arEntry.ctaSection.description,
        button: { text: arEntry.ctaSection.buttonText, href: contactHref },
      },
      relatedItems,
    };
  }

  const breadcrumb = `${category} / ${indexNumber}`;
  const name = page.title.split('|')[0]?.trim() || slug;

  const solutionSubtitle = solParas[0] || '';
  const solutionItems = solH3s.map((h, i) => ({
    number: padIndex(i + 1),
    title: h.text,
    description: solParas[i + 1] || '',
    image:
      i === 0
        ? heroImageSrc
        : SOLUTION_CARD_FALLBACK_IMAGES[i % SOLUTION_CARD_FALLBACK_IMAGES.length] || heroImageSrc,
  }));

  const methodSteps = methodH3s.map((h, i) => ({
    number: padIndex(i + 1),
    title: h.text,
    description: methodParas[i] || '',
  }));

  const whyItems = whyH3s.map((h, i) => ({
    number: padIndex(i + 1),
    title: h.text,
    description: whyParas[i] || '',
  }));

  return {
    routeKey,
    slug,
    category,
    categoryLabel,
    categoryHref,
    indexNumber,
    breadcrumb,
    name,
    title: page.title,
    hero: {
      headline: heroSec?.headings[0]?.text || name.toUpperCase(),
      description: heroSec?.paragraphs[0] || '',
      cta: heroSec?.buttons[0] || { text: 'TALK TO AN OPERATIONS EXPERT', href: '/contact' },
      image: {
        src: heroImageSrc,
        alt: heroSec?.images[0]?.alt || `${name} operations`,
      },
    },
    frictionPoint: {
      indexLabel: ui.detail.frictionIndexLabel,
      headline: frictionSec?.headings[0]?.text || '',
      description: frictionSec?.paragraphs[0] || '',
    },
    solutionsGrid: {
      indexLabel: ui.detail.solutionIndexLabel,
      headline: solutionSec?.headings[0]?.text || 'HOW INSOURCE SOLVES IT',
      subtitle: solutionSubtitle,
      items: solutionItems,
    },
    methodSteps: {
      indexLabel: ui.detail.methodIndexLabel,
      headline: methodSec?.headings[0]?.text || 'HOW WE DO IT',
      steps: methodSteps,
    },
    whyInsource: {
      indexLabel: ui.detail.whyIndexLabel,
      headline: whySec?.headings[0]?.text || 'BUILT TO PERFORM.\nREADY TO SCALE.',
      items: whyItems,
    },
    ctaSection: {
      headline: ctaSec?.headings[0]?.text || 'READY TO SCALE YOUR OPERATIONS?',
      description:
        ctaSec?.paragraphs[0] || 'Talk to Insource about a tailored operating plan for your market.',
      button: ctaSec?.buttons[0] || { text: 'BOOK A STRATEGY SESSION', href: '/contact' },
    },
    relatedItems,
  };
}

export function getContactPageData(locale: Locale = 'en'): ContactPageData {
  const ui = getEffectiveUi(locale);
  const services = getServicesHubData(locale).services.map((s) => ({
    title: s.title,
    href: s.href,
  }));
  const industries = getIndustriesHubData(locale).industries.map((ind) => ({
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
  if (routeKey.startsWith('/industries/')) {
    const slug = routeKey.replace('/industries/', '');
    return `/images/og/industries-${slug}-${kind}.png`;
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
  const arDetailEntry = locale === 'ar' ? AR_DETAILS[normalizedRoute] : undefined;

  let pageTitle =
    override?.title ||
    arSeoEntry?.title ||
    arDetailEntry?.title ||
    scraped?.title ||
    extractedPages[normalizedRoute]?.title ||
    (locale === 'ar'
      ? 'إنسورس | عمليات تجربة العملاء والمبيعات والنمو للشركات'
      : 'Insource | Customer Experience, Sales & Growth Operations');

  let description =
    override?.description ||
    arSeoEntry?.description ||
    arDetailEntry?.hero.description ||
    scraped?.description ||
    (locale === 'ar'
      ? 'تبني إنسورس وتدير فرق تجربة العملاء، والدعم الفني، والمبيعات الخارجية، والتقنية عبر مصر ودول الخليج.'
      : 'Insource builds and runs customer care, digital CX, sales, lead-generation, and technology operations across Egypt and the GCC.');

  if (normalizedRoute === '/blog' && !override?.title && locale === 'en') {
    pageTitle = 'Operations & Growth Dispatches | Insource Blog';
    description =
      'Practical playbooks, SLA benchmarks, and operational checklists from our Cairo and GCC delivery teams.';
  } else if (normalizedRoute === '/about' && !override?.title) {
    pageTitle =
      locale === 'ar'
        ? 'من نحن وشركاء النجاح | إنسورس'
        : 'About Us & Success Partners | Insource';
    description =
      locale === 'ar'
        ? 'تعرّف على إنسورس، ما يميزنا في حلول المبيعات وتوليد الفرص B2B، وشركاء النجاح في الشرق الأوسط والسوق الأمريكي، ونهجنا في العمل.'
        : 'Meet Insource—your B2B sales and lead generation partner across MENA and the U.S. Explore what sets us apart, our success partners, and our 5-step methodology.';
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

  const heroPreloadImage = scraped?.heroImg ? cleanImageUrl(scraped.heroImg) : null;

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
          'Cairo Contact Center',
          pageTitle.replace(/\s*\|\s*Insource/i, ''),
        ].join(', ');

  const cleanArTitle = pageTitle
    .replace(/\s*\|\s*إنسورس\s*$/i, '')
    .replace(/^إنسورس\s*\|\s*/i, '')
    .trim();
  const localizedLeafName =
    override?.title || arDetailEntry?.name || arSeoEntry?.ogTitle || cleanArTitle || pageTitle;

  const arBreadcrumbMap: Record<string, { name: string; item: string }> = {
    'https://insource-eg.com/': { name: 'الرئيسية', item: 'https://insource-eg.com/ar' },
    'https://insource-eg.com/services': { name: 'الخدمات', item: 'https://insource-eg.com/ar/services' },
    'https://insource-eg.com/industries': { name: 'القطاعات', item: 'https://insource-eg.com/ar/industries' },
    'https://insource-eg.com/pricing': { name: 'الباقات', item: 'https://insource-eg.com/ar/pricing' },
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
          ? 'باقات إنسورس الشهرية لتوليد الفرص البيعية'
          : 'Insource Subscription-Based Outbound & CX Plans',
      url: canonical,
      itemListElement: pricing.tiers.map((tier, idx) => ({
        '@type': 'Offer',
        position: idx + 1,
        name: locale === 'ar' ? `باقة ${tier.name}` : `${tier.name} Plan`,
        description: `${tier.quota} — ${tier.features.join(', ')}`,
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
  } else if (normalizedRoute === '/industries') {
    const industries = getIndustriesHubData(locale).industries;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#itemlist`,
      name:
        locale === 'ar'
          ? 'أطر التشغيل المتخصصة للقطاعات'
          : 'Insource Industry-Specific Operational Frameworks',
      itemListElement: industries.map((ind, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: ind.title,
        description: ind.description,
        url: `https://insource-eg.com${ind.href}`,
      })),
    });
  }

  if (override?.extraJsonLd) {
    for (const item of override.extraJsonLd) {
      schemas.push(item);
    }
  }

  const ogTitle = override?.title || arSeoEntry?.ogTitle || arDetailEntry?.title || scraped?.ogTitle || pageTitle;
  const ogDescription =
    override?.description ||
    arSeoEntry?.ogDescription ||
    arDetailEntry?.hero.description ||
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
