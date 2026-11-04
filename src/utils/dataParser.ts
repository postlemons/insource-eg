import fs from 'fs';
import path from 'path';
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
  feature?: SectorFeatureConfig;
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
  categoryHref: '/services' | '/industries';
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
}

const dataPath = path.resolve(process.cwd(), 'src/data/extracted-pages.json');
const rawJson = fs.readFileSync(dataPath, 'utf-8');
export const extractedPages: ExtractedPagesMap = JSON.parse(rawJson) as ExtractedPagesMap;

/**
 * Converts Next.js image URLs like `/_next/image?url=%2Fbrand-hero.webp&w=3840&q=75`
 * into local `/images/brand-hero.webp`.
 */
export function cleanImageUrl(rawSrc: string | undefined): string {
  if (!rawSrc) {
    return '/images/brand-hero.webp';
  }
  if (rawSrc.startsWith('/images/')) {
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

export function getNavigationLinks(): NavLink[] {
  const home = extractedPages['/'];
  const navSection = home?.sections[0];
  if (!navSection || !navSection.buttons.length) {
    return [
      { text: 'Home', href: '/' },
      { text: 'Services', href: '/services' },
      { text: 'Industries', href: '/industries' },
      { text: 'Our Lead Gen Engine', href: '/lead-gen' },
      { text: 'Pricing', href: '/pricing' },
      { text: 'Implementation', href: '/implementation' },
      { text: 'Contact Us', href: '/contact' },
    ];
  }
  return navSection.buttons;
}

export function getFooterData(): FooterData {
  const home = extractedPages['/'];
  const footerSec = home?.sections[11];
  const ctaHeadline = footerSec?.headings[0]?.text || 'READY TO BUILD\nAN UNSTOPPABLE PIPELINE?';
  const ctaDescription =
    footerSec?.paragraphs[0] ||
    'Get in touch with Insource today and deploy operations that deliver compound growth.';
  const reachLabel = footerSec?.paragraphs[1] || 'HOW TO REACH US';
  const address =
    footerSec?.paragraphs[2] || '4 Emad El Din Kamel, Awel Abbas, Nasr City, Cairo, Egypt';
  const copyright = footerSec?.paragraphs[3] || '© 2026 INSOURCE. ALL RIGHTS RESERVED.';
  const tagline =
    footerSec?.paragraphs[4] ||
    'TRANSFORMING OPERATIONS INTO HIGH-MARGIN GROWTH ENGINES ACROSS THE GCC AND EGYPT.';

  const ctaButton = footerSec?.buttons[0] || {
    text: 'BOOK A STRATEGY SESSION NOW',
    href: '/contact',
  };
  const emailBtn = footerSec?.buttons[1] || {
    text: 'Bassant.Mohamed@insource-eg.com',
    href: 'mailto:Bassant.Mohamed@insource-eg.com',
  };
  const phoneBtn = footerSec?.buttons[2] || {
    text: '+20 1029644933',
    href: 'tel:+201029644933',
  };
  const rawImg = footerSec?.images[0];

  return {
    ctaHeadline,
    ctaDescription,
    ctaButton,
    ctaImage: {
      src: cleanImageUrl(rawImg?.src || '/_next/image?url=%2Fpartnership-cta.webp&w=3840&q=75'),
      alt: rawImg?.alt || 'Partnership operations team',
    },
    reachLabel,
    address,
    email: emailBtn.text,
    emailHref: emailBtn.href,
    phone: phoneBtn.text,
    phoneHref: phoneBtn.href,
    copyright,
    tagline,
  };
}

export function getServicesHubData(): ServicesHubData {
  const page = extractedPages['/services'];
  const heroSec = page?.sections[1];
  const gridSec = page?.sections[2];

  const h3Headings = (gridSec?.headings || []).filter((h) => h.tag === 'H3');
  const paragraphs = gridSec?.paragraphs || [];
  const buttons = gridSec?.buttons || [];
  const images = gridSec?.images || [];

  const services: ServiceCardItem[] = h3Headings.map((h, idx) => {
    const btn = buttons[idx];
    const img = images[idx];
    const href = btn?.href || '/services/digital-cx';
    const slug = href.replace('/services/', '');
    return {
      number: padIndex(idx + 1),
      slug,
      title: h.text,
      description: paragraphs[idx] || '',
      href,
      image: cleanImageUrl(img?.src),
      imageAlt: img?.alt || h.text,
      ctaText: 'EXPLORE ↗',
      wide: idx === 0 || idx === 5,
    };
  });

  return {
    title: page?.title || 'Customer Experience & Growth Services | Insource',
    hero: {
      eyebrow: 'SERVICES',
      headline: heroSec?.headings[0]?.text || 'UNIFIED CUSTOMER EXPERIENCE & GROWTH',
      description:
        heroSec?.paragraphs[0] ||
        'From customer care and digital sales to technical support and analytics, every operation is designed to perform and scale.',
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Digital CX operations',
      },
    },
    introIndex: 'EXPLORE',
    introHeading: gridSec?.headings[0]?.text || 'CHOOSE WHERE YOU WANT TO GROW',
    services,
  };
}

const INDUSTRY_SUBTITLE_TAGS: Record<string, string> = {
  '/industries/healthcare-medical-aesthetics': 'Patient booking & retention',
  '/industries/medtech-digital-health': '24/7 patient technology support',
  '/industries/telecom-contact-centers': 'Scalable customer communications',
  '/industries/b2b-tech-software': 'Qualified enterprise pipeline',
  '/industries/saas': 'SaaS revenue acceleration',
  '/industries/erp-systems': 'Enterprise buyer acquisition',
  '/industries/ai-cloud-services': 'Enterprise AI & cloud adoption',
  '/industries/cybersecurity-agencies': 'CISO & security leader access',
  '/industries/it-consulting': 'Digital transformation advisory',
  '/industries/fintech': 'Compliant financial acquisition',
  '/industries/logistics-technology': 'Supply chain & fleet operations',
  '/industries/software-development': 'Outsourced engineering pipeline',
};

export function getIndustriesHubData(): IndustriesHubData {
  const page = extractedPages['/industries'];
  const home = extractedPages['/'];
  const homeIndButtons = home?.sections[4]?.buttons || [];

  // Extract exact subtitle tags from home page buttons for the first 6 industries
  for (const btn of homeIndButtons) {
    if (btn.href.startsWith('/industries/') && btn.text.includes('\n')) {
      const parts = btn.text.split('\n');
      if (parts[1]) {
        INDUSTRY_SUBTITLE_TAGS[btn.href] = parts[1].trim();
      }
    }
  }

  const heroSec = page?.sections[1];
  const gridSec = page?.sections[2];

  const h3Headings = (gridSec?.headings || []).filter((h) => h.tag === 'H3');
  const paragraphs = gridSec?.paragraphs || [];
  const buttons = gridSec?.buttons || [];
  const images = gridSec?.images || [];

  const industries: IndustryCardItem[] = h3Headings.map((h, idx) => {
    const btn = buttons[idx];
    const img = images[idx];
    const href = btn?.href || '/industries/healthcare-medical-aesthetics';
    const slug = href.replace('/industries/', '');
    return {
      number: padIndex(idx + 1),
      slug,
      title: h.text,
      subtitleTag: INDUSTRY_SUBTITLE_TAGS[href] || 'Specialized sector operations',
      description: paragraphs[idx] || '',
      href,
      image: cleanImageUrl(img?.src),
      imageAlt: img?.alt || h.text,
      ctaText: 'EXPLORE ↗',
      wide: idx === 0 || idx === 5 || idx === 10,
      feature: getSectorFeature(slug, idx),
    };
  });

  return {
    title: page?.title || 'Industry-Specific Operations | Insource',
    hero: {
      eyebrow: 'INDUSTRIES',
      headline: heroSec?.headings[0]?.text || 'DEEP EXPERTISE ACROSS HIGH-GROWTH SECTORS',
      description:
        heroSec?.paragraphs[0] ||
        'Operational frameworks, customer journeys, and growth systems shaped around the realities of your market.',
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Healthcare & Medical Aesthetics operations',
      },
    },
    introIndex: 'EXPLORE',
    introHeading: gridSec?.headings[0]?.text || 'CHOOSE WHERE YOU WANT TO GROW',
    industries,
  };
}

const LEAD_GEN_STAGE_DESCRIPTIONS: Record<number, string> = {
  0: 'Deep total addressable market (TAM) mapping, buying-intent signal tracking, and sector benchmarking before outreach begins.',
  1: 'Firmographic, technographic, and revenue-tier filtering to lock in a verified, high-propensity target account list.',
  2: 'Multi-threaded stakeholder discovery across C-suite, VP, and budget-holding buyers with verified direct contact paths.',
  3: 'Contextual, pain-led messaging engineered around each prospect’s operational triggers—zero generic blast sequences.',
  4: 'Synchronized touchpoints across executive email, LinkedIn, and direct voice outreach to convert cold prospects into active conversations.',
  5: 'Rigorous live discovery auditing Budget, Authority, Need, and Timeline so unvetted inquiries are filtered out.',
  6: 'Warm calendar handoff complete with a pre-call intelligence brief, stakeholder notes, and confirmed decision-maker attendance.',
};

export function getLeadGenData(): LeadGenPageData {
  const page = extractedPages['/lead-gen'];
  const heroSec = page?.sections[1];
  const stagesSec = page?.sections[2];
  const ctaSec = page?.sections[3];

  const headings = stagesSec?.headings || [];
  const paragraphs = stagesSec?.paragraphs || [];
  const images = stagesSec?.images || [];

  const genericFallback = 'A measured stage in our integrated outreach and qualification engine.';

  const stages: LeadGenStageItem[] = headings.map((h, idx) => {
    const img = images[idx];
    const rawDesc = paragraphs[idx];
    const description =
      rawDesc && rawDesc !== genericFallback
        ? rawDesc
        : LEAD_GEN_STAGE_DESCRIPTIONS[idx] || genericFallback;
    return {
      number: padIndex(idx + 1),
      title: h.text,
      description,
      image: cleanImageUrl(img?.src),
      imageAlt: img?.alt || h.text,
    };
  });

  const homeQuality = getQualitySlaData();

  return {
    title: page?.title || 'B2B Lead Generation Engine | Insource',
    hero: {
      eyebrow: 'OUR LEAD GEN ENGINE',
      headline: heroSec?.headings[0]?.text || 'A REPEATABLE PATH FROM PROSPECT TO PARTNERSHIP',
      description:
        heroSec?.paragraphs[0] ||
        'A structured seven-stage revenue model built to create predictable pipeline.',
      cta: heroSec?.buttons[0] || { text: 'BUILD YOUR PIPELINE', href: '/contact' },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Lead Gen Engine at Insource',
      },
    },
    stages,
    qualitySla: homeQuality,
    bottomCta: {
      headline: ctaSec?.headings[0]?.text || 'BUILD AN OPERATION THAT PERFORMS FROM DAY ONE.',
      button: ctaSec?.buttons[0] || { text: 'BUILD YOUR PIPELINE', href: '/contact' },
    },
  };
}

const TIER_PRICES = ['$800', '$1,600', '$3,000'] as const;

export function getPricingData(): PricingPageData {
  const page = extractedPages['/pricing'];
  const heroSec = page?.sections[1];
  const tiersSec = page?.sections[2];
  const ctaSec = page?.sections[3];

  const headings = tiersSec?.headings || [];
  const paragraphs = tiersSec?.paragraphs || [];
  const lists = tiersSec?.lists || [];
  const images = tiersSec?.images || [];

  const tiers: PricingTierItem[] = headings.map((h, idx) => {
    const img = images[idx];
    const tierFeatures = lists.slice(idx * 3, idx * 3 + 3).map((item) => item.replace(/^✓\s*/, ''));
    return {
      number: padIndex(idx + 1),
      name: h.text,
      price: TIER_PRICES[idx] || '$800',
      period: '/ month',
      quota: paragraphs[idx] || '',
      features: tierFeatures,
      image: cleanImageUrl(img?.src),
      imageAlt: img?.alt || h.text,
      recommended: idx === 1,
      ctaText: 'DISCUSS YOUR PLAN',
      ctaHref: '/contact',
    };
  });

  return {
    title: page?.title || 'Pricing & Engagement Models | Insource',
    hero: {
      eyebrow: 'FLEXIBLE REVENUE MODELS',
      headline: heroSec?.headings[0]?.text || 'PREDICTABLE, SUBSCRIPTION-BASED PRICING',
      description:
        heroSec?.paragraphs[0] ||
        'Scale your pipeline without recruitment friction or hidden SDR costs.',
      cta: heroSec?.buttons[0] || { text: 'DISCUSS YOUR PLAN', href: '/contact' },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Pricing at Insource',
      },
    },
    tiers,
    qualitySla: getQualitySlaData(),
    bottomCta: {
      headline: ctaSec?.headings[0]?.text || 'BUILD AN OPERATION THAT PERFORMS FROM DAY ONE.',
      button: ctaSec?.buttons[0] || { text: 'DISCUSS YOUR PLAN', href: '/contact' },
    },
  };
}

export function getImplementationData(): ImplementationPageData {
  const page = extractedPages['/implementation'];
  const heroSec = page?.sections[1];
  const phasesSec = page?.sections[2];
  const ctaSec = page?.sections[3];

  const headings = phasesSec?.headings || [];
  const paragraphs = phasesSec?.paragraphs || [];
  const images = phasesSec?.images || [];

  const phases: ImplementationPhaseItem[] = headings.map((h, idx) => {
    const num = padIndex(idx + 1);
    const img = images[idx];
    return {
      number: num,
      phaseLabel: `PHASE ${num}`,
      title: h.text,
      description: paragraphs[idx] || '',
      image: cleanImageUrl(img?.src),
      imageAlt: img?.alt || h.text,
    };
  });

  return {
    title: page?.title || 'Implementation Roadmap | Insource',
    hero: {
      eyebrow: 'IMPLEMENTATION ROADMAP',
      headline: heroSec?.headings[0]?.text || 'FROM CONCEPT TO LAUNCH',
      description:
        heroSec?.paragraphs[0] ||
        'A disciplined, phased approach to validate, test, and scale cleanly.',
      cta: heroSec?.buttons[0] || { text: 'PLAN YOUR LAUNCH', href: '/contact' },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Implementation Roadmap at Insource',
      },
    },
    phases,
    bottomCta: {
      headline: ctaSec?.headings[0]?.text || 'BUILD AN OPERATION THAT PERFORMS FROM DAY ONE.',
      button: ctaSec?.buttons[0] || { text: 'PLAN YOUR LAUNCH', href: '/contact' },
    },
  };
}

function getQualitySlaData(): HomePageData['qualitySla'] {
  const home = extractedPages['/'];
  const slaSec = home?.sections[5];
  const paragraphs = slaSec?.paragraphs || [];
  return {
    eyebrow: 'QUALITY PROMISE',
    headline: slaSec?.headings[0]?.text || 'THE INSOURCE QUALITY SLA',
    description:
      paragraphs[0] || 'We do not waste your internal sales team’s time with empty meetings.',
    negativeTitle: slaSec?.headings[1]?.text || 'WHAT IS NOT A LEAD TO US',
    negativeItems: paragraphs
      .filter((p) => p.trim().startsWith('×'))
      .map((p) => p.replace(/^×\s*/, '').trim()),
    positiveTitle: slaSec?.headings[2]?.text || 'WHAT AN INSOURCE OPPORTUNITY LOOKS LIKE',
    positiveItems: paragraphs
      .filter((p) => p.trim().startsWith('✓'))
      .map((p) => p.replace(/^✓\s*/, '').trim()),
  };
}

export function getHomePageData(): HomePageData {
  const home = extractedPages['/'];
  const heroSec = home?.sections[1];
  const indSec = home?.sections[4];
  const leadGenSec = home?.sections[6];
  const pricingSec = home?.sections[7];
  const roadmapSec = home?.sections[8];
  const whoSec = home?.sections[9];
  const whySec = home?.sections[10];

  const allServices = getServicesHubData().services;
  const allIndustries = getIndustriesHubData().industries;
  const leadGenFull = getLeadGenData();
  const pricingFull = getPricingData();
  const implementationFull = getImplementationData();

  return {
    title: home?.title || 'Insource | Customer Experience, Sales & Growth Operations',
    hero: {
      eyebrow: 'From World-Class Customer Care to High-Margin Sales Pipelines.',
      headline: heroSec?.headings[0]?.text || 'WE BUILD THE OPERATIONS THAT FUEL YOUR SCALE.',
      description:
        heroSec?.paragraphs[0] ||
        'Insource integrates Digital CX, Customer Care, Sales & Growth, and Strategy & Tech into a single, cohesive engine.',
      primaryCta: heroSec?.buttons[0] || {
        text: 'TALK TO AN OPERATIONS EXPERT',
        href: '/contact',
      },
      secondaryCta: heroSec?.buttons[1] || {
        text: 'See Our Pricing Tiers →',
        href: '/pricing',
      },
      image: {
        src: cleanImageUrl(heroSec?.images[0]?.src),
        alt: heroSec?.images[0]?.alt || 'Insource operations team',
      },
    },
    metrics: [
      {
        value: 8,
        suffix: '+',
        rawValue: '8+',
        label: 'Years of CX & outbound leadership',
        indexTag: '01 / TENURE',
      },
      {
        value: 200,
        suffix: '+',
        rawValue: '200+',
        label: 'Agents, SDRs & tech strategists',
        indexTag: '02 / WORKFORCE',
      },
      {
        value: 4,
        suffix: '',
        rawValue: '4',
        label: 'Operational sites across Egypt & GCC',
        indexTag: '03 / FOOTPRINT',
      },
      {
        value: 100,
        suffix: '%',
        rawValue: '100%',
        label: 'Enterprise security standards',
        indexTag: '04 / SLA COMPLIANCE',
      },
    ],
    coreServices: allServices.slice(0, 4),
    featuredIndustries: {
      eyebrow: 'INDUSTRIES',
      headline: indSec?.headings[0]?.text || 'TAILORED FRAMEWORKS FOR HIGH-GROWTH SECTORS',
      description:
        indSec?.paragraphs[0] ||
        'Operational flows, outreach models, and customer journeys built around the realities of your vertical.',
      items: allIndustries,
      cta: indSec?.buttons[6] || { text: 'EXPLORE ALL INDUSTRIES', href: '/industries' },
    },
    qualitySla: getQualitySlaData(),
    leadGenPreview: {
      eyebrow: 'OUR LEAD GEN ENGINE',
      headline:
        leadGenSec?.headings[0]?.text || 'A REPEATABLE PATH FROM PROSPECT TO PARTNERSHIP',
      description:
        leadGenSec?.paragraphs[0] ||
        'A structured seven-stage revenue model built to create predictable pipeline.',
      backgroundImage: cleanImageUrl(leadGenSec?.images[0]?.src),
      stages: leadGenFull.stages,
      cta: leadGenSec?.buttons[0] || { text: 'EXPLORE THE FULL WORKFLOW', href: '/lead-gen' },
    },
    pricingPreview: {
      eyebrow: 'FLEXIBLE REVENUE MODELS',
      headline: pricingSec?.headings[0]?.text || 'PREDICTABLE, SUBSCRIPTION-BASED PRICING',
      description:
        pricingSec?.paragraphs[0] ||
        'Scale your pipeline without recruitment friction or hidden SDR costs.',
      tiers: pricingFull.tiers,
      cta: pricingSec?.buttons[0] || { text: 'SEE PRICING DETAILS', href: '/pricing' },
    },
    roadmapPreview: {
      eyebrow: 'IMPLEMENTATION ROADMAP',
      headline: roadmapSec?.headings[0]?.text || 'FROM CONCEPT TO LAUNCH',
      description:
        roadmapSec?.paragraphs[0] ||
        'A disciplined, phased approach to validate, test, and scale cleanly.',
      phases: implementationFull.phases,
      cta: roadmapSec?.buttons[0] || {
        text: 'VIEW THE LAUNCH ROADMAP',
        href: '/implementation',
      },
    },
    whoIsInsource: {
      badge: 'ABOUT US',
      headline: whoSec?.headings[0]?.text || 'WHO IS\nINSOURCE',
      description:
        whoSec?.paragraphs[0] ||
        "We bring talent, systems, and expertise directly into our clients' operational core. Integration, not delegation. People-first, performance-driven.",
      stats: [
        { value: '200+', label: 'Professionals & Experts' },
        { value: '8+', label: 'Years In The Industry' },
      ],
      images: (whoSec?.images || []).map((img) => ({
        src: cleanImageUrl(img.src),
        alt: img.alt || 'Insource operations',
      })),
    },
    whyChooseUs: {
      badge: 'WHY INSOURCE',
      headline: whySec?.headings[0]?.text || 'WHY CHOOSE\nUS',
      description:
        whySec?.paragraphs[0] ||
        'We invest in our people because better teams deliver better outcomes. AI, automation, and analytics enhance performance without replacing accountability.',
      stats: [
        { value: '4+', label: 'Operational Sites' },
        { value: '24/7', label: 'Omnichannel Support' },
      ],
      images: (whySec?.images || []).map((img) => ({
        src: cleanImageUrl(img.src),
        alt: img.alt || 'Insource operations',
      })),
    },
  };
}

const SOLUTION_CARD_FALLBACK_IMAGES = [
  '/images/service-digital-cx.webp',
  '/images/service-customer-care.webp',
  '/images/service-sales-growth.webp',
  '/images/service-strategy-tech.webp',
];

export function getDetailPageData(routeKey: string): DetailPageData | null {
  const page = extractedPages[routeKey];
  if (!page) {
    return null;
  }

  const isService = routeKey.startsWith('/services/');
  const category: 'SERVICES' | 'INDUSTRIES' = isService ? 'SERVICES' : 'INDUSTRIES';
  const categoryHref: '/services' | '/industries' = isService ? '/services' : '/industries';
  const slug = routeKey.replace(/^\/(services|industries)\//, '');

  const servicesHub = getServicesHubData().services;
  const industriesHub = getIndustriesHubData().industries;

  let indexNumber = '01';
  if (isService) {
    const found = servicesHub.find((s) => s.href === routeKey);
    if (found) indexNumber = found.number;
  } else {
    const found = industriesHub.find((ind) => ind.href === routeKey);
    if (found) indexNumber = found.number;
  }

  const breadcrumb = `${category} / ${indexNumber}`;
  const name = page.title.split('|')[0]?.trim() || slug;

  const heroSec = page.sections[1];
  const frictionSec = page.sections[2];
  const solutionSec = page.sections[3];
  const methodSec = page.sections[4];
  const whySec = page.sections[5];
  const ctaSec = page.sections[6];

  const heroImageSrc = cleanImageUrl(heroSec?.images[0]?.src);

  const solH3s = (solutionSec?.headings || []).filter((h) => h.tag === 'H3');
  const solParas = solutionSec?.paragraphs || [];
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

  const methodH3s = (methodSec?.headings || []).filter((h) => h.tag === 'H3');
  const methodParas = methodSec?.paragraphs || [];
  const methodSteps = methodH3s.map((h, i) => ({
    number: padIndex(i + 1),
    title: h.text,
    description: methodParas[i] || '',
  }));

  const whyH3s = (whySec?.headings || []).filter((h) => h.tag === 'H3');
  const whyParas = whySec?.paragraphs || [];
  const whyItems = whyH3s.map((h, i) => ({
    number: padIndex(i + 1),
    title: h.text,
    description: whyParas[i] || '',
  }));

  const pool = isService ? servicesHub : industriesHub;
  const currentIdx = pool.findIndex((item) => item.href === routeKey);
  const relatedItems: DetailPageData['relatedItems'] = [];
  for (let offset = 1; offset <= 3; offset++) {
    const candidate = pool[(Math.max(0, currentIdx) + offset) % pool.length];
    if (candidate && candidate.href !== routeKey) {
      relatedItems.push({
        number: candidate.number,
        title: candidate.title,
        description: candidate.description,
        href: candidate.href,
        image: candidate.image,
      });
    }
  }

  return {
    routeKey,
    slug,
    category,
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
      indexLabel: '01 / THE FRICTION POINT',
      headline: frictionSec?.headings[0]?.text || '',
      description: frictionSec?.paragraphs[0] || '',
    },
    solutionsGrid: {
      indexLabel: '02 / THE SOLUTION',
      headline: solutionSec?.headings[0]?.text || 'HOW INSOURCE SOLVES IT',
      subtitle: solutionSubtitle,
      items: solutionItems,
    },
    methodSteps: {
      indexLabel: '03 / THE METHOD',
      headline: methodSec?.headings[0]?.text || 'HOW WE DO IT',
      steps: methodSteps,
    },
    whyInsource: {
      indexLabel: '04 / WHY INSOURCE',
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

export function getContactPageData(): ContactPageData {
  const page = extractedPages['/contact'];
  const mainSec = page?.sections[1];
  const footer = getFooterData();
  const services = getServicesHubData().services.map((s) => ({
    title: s.title,
    href: s.href,
  }));
  const industries = getIndustriesHubData().industries.map((ind) => ({
    title: ind.title,
    href: ind.href,
  }));

  const emailBtn = mainSec?.buttons[0] || {
    text: footer.email,
    href: footer.emailHref,
  };
  const phoneBtn = mainSec?.buttons[1] || {
    text: footer.phone,
    href: footer.phoneHref,
  };
  const backBtn = mainSec?.buttons[2] || {
    text: '← Back to Insource',
    href: '/',
  };

  return {
    title: page?.title || 'Contact | Insource',
    headline: mainSec?.headings[0]?.text || 'TELL US WHAT YOU’RE READY TO SCALE.',
    description:
      mainSec?.paragraphs[0] ||
      'Customer care, digital CX, technical support, or a qualified outbound pipeline—our operations team will map the right model.',
    email: emailBtn.text,
    emailHref: emailBtn.href,
    phone: phoneBtn.text,
    phoneHref: phoneBtn.href,
    address: footer.address,
    backLink: backBtn,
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

const BASE_WEBSITE_SCHEMA: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://insource-eg.com/#website',
  name: 'Insource',
  url: 'https://insource-eg.com',
  description:
    'Customer experience, sales, and digital operations powered by people, technology, and AI across Egypt and the GCC.',
  publisher: { '@id': 'https://insource-eg.com/#organization' },
  inLanguage: 'en',
};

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

export function getSeoMetadata(routeKey: string): SeoPageMetadata {
  const normalizedRoute = routeKey === '' ? '/' : routeKey;
  const scraped = rawSeoMap[normalizedRoute] || rawSeoMap['/'];
  const pageTitle =
    scraped?.title ||
    extractedPages[normalizedRoute]?.title ||
    'Insource | Customer Experience, Sales & Growth Operations';
  const description =
    scraped?.description ||
    'Insource builds and runs customer care, digital CX, sales, lead-generation, and technology operations across Egypt and the GCC.';
  const canonical =
    scraped?.canonical ||
    `https://insource-eg.com${normalizedRoute === '/' ? '' : normalizedRoute}`;

  const ogImageRemote = scraped?.ogImage || 'https://insource-eg.com/opengraph-image';
  const twitterImageRemote = scraped?.twitterImage || ogImageRemote;
  const ogImageLocal = resolveLocalOgImage(normalizedRoute, ogImageRemote, 'og');
  const twitterImageLocal = resolveLocalOgImage(normalizedRoute, twitterImageRemote, 'twitter');
  const isWebpOg = ogImageLocal.endsWith('.webp');

  const heroPreloadImage = scraped?.heroImg ? cleanImageUrl(scraped.heroImg) : null;

  const routeKeywords = [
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

  const schemas: Array<Record<string, unknown>> = [];
  const rawSchemas = scraped?.jsonLd || [];
  const hasOrg = rawSchemas.some((s) => s['@type'] === 'Organization');
  const hasSite = rawSchemas.some((s) => s['@type'] === 'WebSite');

  if (!hasOrg) schemas.push(BASE_ORGANIZATION_SCHEMA);
  if (!hasSite) schemas.push(BASE_WEBSITE_SCHEMA);
  for (const s of rawSchemas) {
    if (s['@type'] === 'Organization') {
      schemas.push(BASE_ORGANIZATION_SCHEMA);
    } else {
      schemas.push(s);
    }
  }

  if (normalizedRoute === '/pricing') {
    const pricing = getPricingData();
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      '@id': 'https://insource-eg.com/pricing#offers',
      name: 'Insource Subscription-Based Outbound & CX Plans',
      url: 'https://insource-eg.com/pricing',
      itemListElement: pricing.tiers.map((tier, idx) => ({
        '@type': 'Offer',
        position: idx + 1,
        name: `${tier.name} Plan`,
        description: `${tier.quota} — ${tier.features.join(', ')}`,
        price: tier.price.replace(/[^0-9.]/g, ''),
        priceCurrency: 'USD',
        url: 'https://insource-eg.com/contact',
        seller: { '@id': 'https://insource-eg.com/#organization' },
      })),
    });
  } else if (normalizedRoute === '/services') {
    const services = getServicesHubData().services;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': 'https://insource-eg.com/services#itemlist',
      name: 'Insource Customer Experience & Growth Services',
      itemListElement: services.map((s, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: s.title,
        description: s.description,
        url: `https://insource-eg.com${s.href}`,
      })),
    });
  } else if (normalizedRoute === '/industries') {
    const industries = getIndustriesHubData().industries;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': 'https://insource-eg.com/industries#itemlist',
      name: 'Insource Industry-Specific Operational Frameworks',
      itemListElement: industries.map((ind, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: ind.title,
        description: ind.description,
        url: `https://insource-eg.com${ind.href}`,
      })),
    });
  }

  return {
    title: pageTitle,
    description,
    keywords: routeKeywords,
    canonical,
    ogTitle: scraped?.ogTitle || pageTitle,
    ogDescription: scraped?.ogDescription || description,
    ogType: scraped?.ogType || 'website',
    ogImage: ogImageRemote,
    ogImageLocal,
    ogImageAlt:
      scraped?.ogImageAlt || `${pageTitle} — Insource customer experience, sales, and technology operations`,
    ogImageType: isWebpOg ? 'image/webp' : 'image/png',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    twitterCard: scraped?.twitterCard || 'summary_large_image',
    twitterTitle: scraped?.twitterTitle || scraped?.ogTitle || pageTitle,
    twitterDescription: scraped?.twitterDescription || description,
    twitterImage: twitterImageRemote,
    twitterImageLocal,
    twitterImageAlt:
      scraped?.twitterImageAlt ||
      scraped?.ogImageAlt ||
      `${pageTitle} — Insource customer experience, sales, and technology operations`,
    heroPreloadImage,
    jsonLd: schemas,
  };
}

