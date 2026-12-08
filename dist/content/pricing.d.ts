/**
 * ============================================================================
 * PRICING PAGE CONTENT (`/pricing` and `/ar/pricing`)
 * ============================================================================
 * Edit custom pricing headline, selling points, scope markers, inquiry form
 * options, and pricing FAQs cleanly in one place.
 * ============================================================================
 */
import type { Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
export interface PricingPageContent {
    eyebrow: string;
    headlineHtml: string;
    description: string;
    sellingPoints: string[];
    markers: [
        {
            value: string;
            label: string;
        },
        {
            value: string;
            label: string;
        }
    ];
    formTitle: string;
    formSubtitle: string;
    inquiryType: string;
    focusLabel: string;
    focusOptions: Array<{
        value: string;
        label: string;
    }>;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    submittingLabel: string;
    faqEyebrow: string;
    faqHeading: string;
    faqEmailPrompt: string;
    faqs: Array<{
        q: string;
        a: string;
    }>;
}
export declare const PRICING_PAGE: Record<Locale, PricingPageContent>;
export declare const PRICING_UI: Record<Locale, UiDictionary['pricing']>;
//# sourceMappingURL=pricing.d.ts.map