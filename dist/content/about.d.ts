/**
 * ============================================================================
 * ABOUT US PAGE CONTENT (`/about` and `/ar/about`)
 * ============================================================================
 * Edit hero copy, 1-2-3 differentiators, 12 partner logos, U.S. verticals,
 * and the 5-step pinned approach right here — zero HTML hunting!
 * ============================================================================
 */
import type { Locale } from '../types/cms';
export interface AboutDifferentiator {
    num: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    iconPath: string;
}
export interface AboutApproachStep {
    num: string;
    title: string;
    description: string;
    output: string;
}
export interface AboutVertical {
    title: string;
    description: string;
}
export interface PartnerLogo {
    name: string;
    logo: string;
}
export interface AboutPageContent {
    pageTitle: string;
    hero: {
        headlineHtml: string;
        description: string;
        ctaText: string;
        imageSrc: string;
        imageAlt: string;
        pillStart: string;
        pillEnd: string;
    };
    apartHeadingHtml: string;
    apartAriaLabel: string;
    differentiators: AboutDifferentiator[];
    partnersHeading: string;
    partnersSubtitle: string;
    partnersAriaLabel: string;
    usHeading: string;
    usSubtitle: string;
    usVerticals: AboutVertical[];
    approachHeading: string;
    approachSubtitle: string;
    approachStageLabel: string;
    approachSteps: AboutApproachStep[];
}
export declare const SUCCESS_PARTNERS: readonly PartnerLogo[];
export declare const ABOUT_PAGE: Record<Locale, AboutPageContent>;
//# sourceMappingURL=about.d.ts.map