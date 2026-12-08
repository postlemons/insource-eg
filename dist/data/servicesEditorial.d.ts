import type { Locale } from '../types/cms';
export type ServiceLayoutVariant = 'channel-matrix' | 'contrast-scenarios' | 'cadence-anatomy' | 'diagnostic-table' | 'tiered-governance';
export interface ServiceEditorialCapability {
    title: string;
    description: string;
    deliverable?: string;
}
export interface ServiceEditorialStep {
    num: string;
    title: string;
    description: string;
    image?: string;
    imageAlt?: string;
    iconPath?: string;
}
export interface ServiceEditorialSpec {
    label: string;
    value: string;
}
export interface ServiceMatrixRow {
    col1: string;
    col2: string;
    col3: string;
}
export interface ServiceContrastColumn {
    heading: string;
    subtitle: string;
    points: string[];
}
export interface ServiceDeepDiveItem {
    num: string;
    title: string;
    description: string;
    output: string;
}
export interface ServiceCadenceStage {
    num: string;
    title: string;
    description: string;
    artifact: string;
}
export interface ServicePillarBlock {
    tag: string;
    title: string;
    description: string;
    bulletPoints: string[];
}
export interface ServiceFaqItem {
    question: string;
    answer: string;
}
export interface ServiceEditorialEntry {
    slug: string;
    number: string;
    layoutVariant: ServiceLayoutVariant;
    name: string;
    seoTitle: string;
    seoDescription: string;
    hubSummary: string;
    heroHeadline: string;
    heroDescription: string;
    heroCtaText: string;
    heroImage: string;
    heroImageAlt: string;
    secondaryImage?: string;
    secondaryImageAlt?: string;
    ctaBackdropImage: string;
    matrixSection?: {
        heading: string;
        intro: string;
        headers: [string, string, string];
        rows: ServiceMatrixRow[];
    };
    contrastSection?: {
        heading: string;
        intro: string;
        left: ServiceContrastColumn;
        right: ServiceContrastColumn;
    };
    cadenceSection?: {
        heading: string;
        intro: string;
        stages: ServiceCadenceStage[];
    };
    tierSection?: {
        heading: string;
        intro: string;
        pillars: ServicePillarBlock[];
    };
    deepDiveSection?: {
        heading: string;
        intro: string;
        items: ServiceDeepDiveItem[];
    };
    capabilitiesHeading: string;
    capabilities: ServiceEditorialCapability[];
    processHeading: string;
    processSteps: ServiceEditorialStep[];
    scopeHeading: string;
    scopeSpecs: ServiceEditorialSpec[];
    faqsHeading: string;
    faqs: ServiceFaqItem[];
    closingHeadline: string;
    closingSubtitle: string;
    closingCtaText: string;
}
export declare function getAllServiceEditorialEntries(locale?: Locale): ServiceEditorialEntry[];
export declare function getServiceEditorialBySlug(slug: string, locale?: Locale): ServiceEditorialEntry | null;
export declare function getAllServiceSlugs(): string[];
//# sourceMappingURL=servicesEditorial.d.ts.map