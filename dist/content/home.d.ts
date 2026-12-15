/**
 * ============================================================================
 * HOMEPAGE CONTENT (`/` and `/ar`)
 * ============================================================================
 * Sections are ordered top-to-bottom exactly as they appear on the Home page:
 *   01. HOME_HERO                — Full-screen hero banner & CTAs
 *   02. HOME_METRICS             — 4 staircase trust numbers (8+, 200+, 4, 100%)
 *   03. HOME_PILLARS             — The 4 interactive pillars after the hero
 *   04. HOME_INDUSTRIES          — 12 scrolling industry framework cards
 *   05. HOME_LEAD_GEN            — 7-stage Lead Gen Engine workflow
 *   06. HOME_QUALIFICATION_SLA   — Qualification Charter (Not a Lead vs. Qualified)
 *   07. HOME_ROADMAP             — 4-phase Implementation Roadmap
 *   08. HOME_ABOUT_TEASER        — Egypt-based operators About teaser above footer
 * ============================================================================
 */
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
export interface HomeAboutTeaserContent {
    headlinePrefix: string;
    headlineItalic: string;
    headlineSuffix: string;
    headlineAr: string;
    body: string;
    ctaText: string;
    profileDownloadText: string;
    profileDownloadHref: string;
    imageSrc: string;
    imageAlt: string;
    photoCaption: string;
}
export interface HomeCaseStudyItem {
    tag: string;
    title: string;
    challengeLabel: string;
    challenge: string;
    whatWeDidLabel: string;
    whatWeDid: string;
    metricValue: string;
    metricLabel: string;
}
export interface HomeCaseStudiesContent {
    eyebrow: string;
    headline: string;
    description: string;
    items: HomeCaseStudyItem[];
    verticalsLabel: string;
    verticals: string[];
}
export interface HomePartnerGroup {
    title: string;
    logos: Array<{
        name: string;
        logo: string;
    }>;
}
export interface HomePartnersGroupedContent {
    eyebrow: string;
    headline: string;
    description: string;
    ariaLabel: string;
    groups: HomePartnerGroup[];
    alsoServedLabel: string;
    alsoServed: string[];
}
export declare const HOME_HERO: Record<Locale, UiDictionary['hero']>;
export declare const HOME_METRICS: Record<Locale, UiDictionary['metrics']>;
export declare const HOME_PILLARS: Record<Locale, UiDictionary['pillars']>;
export declare const HOME_INDUSTRIES: Record<Locale, UiDictionary['industries']>;
export declare const HOME_LEAD_GEN: Record<Locale, UiDictionary['leadGen']>;
export declare const HOME_QUALIFICATION_SLA: Record<Locale, UiDictionary['sla']>;
export declare const HOME_ROADMAP: Record<Locale, UiDictionary['roadmap']>;
export declare const HOME_CASE_STUDIES: Record<Locale, HomeCaseStudiesContent>;
export declare const HOME_PARTNERS_GROUPED: Record<Locale, HomePartnersGroupedContent>;
export declare const HOME_ABOUT_TEASER: Record<Locale, HomeAboutTeaserContent>;
export declare const HOME_COMPANY_META: Record<Locale, UiDictionary['company']>;
//# sourceMappingURL=home.d.ts.map