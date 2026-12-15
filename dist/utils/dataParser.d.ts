import { type HomeAboutTeaserContent, type HomeCaseStudiesContent, type HomePartnersGroupedContent } from '../content/home';
import { type PricingPageContent } from '../content/pricing';
import { type ServiceEditorialEntry } from '../content/services';
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
import { SectorFeatureConfig } from './industryCards';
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
        stats: Array<{
            value: string;
            label: string;
        }>;
        images: ImageAsset[];
    };
    whyChooseUs: {
        badge: string;
        headline: string;
        description: string;
        stats: Array<{
            value: string;
            label: string;
        }>;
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
    servicesList: Array<{
        slug: string;
        title: string;
        href: string;
    }>;
    industriesList: Array<{
        title: string;
        href: string;
    }>;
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
export declare const extractedPages: Record<string, {
    title: string;
}>;
export declare function cleanImageUrl(rawSrc: string | undefined): string;
export declare function getUiDictionary(locale?: Locale): Promise<UiDictionary>;
export declare function getNavigationLinks(locale?: Locale, preloadedUi?: UiDictionary): Promise<NavLink[]>;
export declare function getFooterLinks(locale?: Locale, preloadedUi?: UiDictionary): Promise<NavLink[]>;
export declare function getFooterData(locale?: Locale, preloadedUi?: UiDictionary): Promise<FooterData>;
export declare function getServicesHubData(locale?: Locale, preloadedUi?: UiDictionary): Promise<ServicesHubData>;
export declare function getPricingData(locale?: Locale, preloadedUi?: UiDictionary): Promise<PricingPageData>;
export declare function getHomePageData(locale?: Locale, preloadedUi?: UiDictionary): Promise<HomePageData>;
export declare function getDetailPageData(routeKey: string, locale?: Locale, preloadedUi?: UiDictionary): Promise<DetailPageData | null>;
export declare function getContactPageData(locale?: Locale, preloadedUi?: UiDictionary): Promise<ContactPageData>;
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
export interface SeoOverrideInput {
    title?: string | undefined;
    description?: string | undefined;
    robots?: string | undefined;
    ogType?: string | undefined;
    ogImage?: string | undefined;
    ogImageAlt?: string | undefined;
    extraJsonLd?: Array<Record<string, unknown>> | undefined;
}
export declare function getSeoMetadata(routeKey: string, locale?: Locale, override?: SeoOverrideInput, preloadedUi?: UiDictionary): Promise<SeoPageMetadata>;
//# sourceMappingURL=dataParser.d.ts.map