"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidSectionKey = isValidSectionKey;
exports.getAllOverrides = getAllOverrides;
exports.getEditableSections = getEditableSections;
exports.saveSectionOverride = saveSectionOverride;
exports.resetSectionOverride = resetSectionOverride;
exports.getEffectiveUi = getEffectiveUi;
const database_1 = require("../db/database");
const i18n_ar_1 = require("../data/i18n-ar");
const i18n_en_1 = require("../data/i18n-en");
const cms_1 = require("../types/cms");
const builtinImages_1 = require("../utils/builtinImages");
function isPlainRecord(val) {
    return typeof val === 'object' && val !== null && !Array.isArray(val);
}
function readOptStr(obj, key) {
    const v = obj[key];
    return typeof v === 'string' ? v : undefined;
}
function validateSafeImageRef(raw, fieldName) {
    try {
        return (0, builtinImages_1.validateStaticOrExternalImageUrl)(raw, fieldName);
    }
    catch (err) {
        throw new cms_1.AppError(400, err instanceof Error ? err.message : `Invalid image path for ${fieldName}.`, 'INVALID_IMAGE_PATH');
    }
}
function cloneUi(base) {
    return JSON.parse(JSON.stringify(base));
}
const SECTION_REGISTRY = {
    'home.hero': {
        label: 'Homepage Hero',
        description: 'Main hero eyebrow, headline, subcopy, CTA labels, and hero backdrop image.',
        fields: [
            { key: 'eyebrow', label: 'Eyebrow Line', type: 'text' },
            { key: 'headline', label: 'Hero Headline', type: 'textarea' },
            { key: 'description', label: 'Hero Description', type: 'textarea' },
            { key: 'primaryCtaText', label: 'Primary Button Label', type: 'text' },
            { key: 'secondaryCtaText', label: 'Secondary Link Label', type: 'text' },
            { key: 'imageSrc', label: 'Hero Background Image', type: 'image' },
            { key: 'imageAlt', label: 'Hero Image Alt Text', type: 'text' },
        ],
        extractBase: (ui) => ({
            eyebrow: ui.hero.eyebrow,
            headline: ui.hero.headline,
            description: ui.hero.description,
            primaryCtaText: ui.hero.primaryCtaText,
            secondaryCtaText: ui.hero.secondaryCtaText,
            imageSrc: ui.hero.imageSrc,
            imageAlt: ui.hero.imageAlt,
        }),
        applyToUi: (ui, ov) => {
            const eyebrow = readOptStr(ov, 'eyebrow');
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const primaryCtaText = readOptStr(ov, 'primaryCtaText');
            const secondaryCtaText = readOptStr(ov, 'secondaryCtaText');
            const imageSrc = readOptStr(ov, 'imageSrc');
            const imageAlt = readOptStr(ov, 'imageAlt');
            if (eyebrow !== undefined && eyebrow.trim())
                ui.hero.eyebrow = eyebrow.trim();
            if (headline !== undefined && headline.trim())
                ui.hero.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.hero.description = description.trim();
            if (primaryCtaText !== undefined && primaryCtaText.trim())
                ui.hero.primaryCtaText = primaryCtaText.trim();
            if (secondaryCtaText !== undefined && secondaryCtaText.trim())
                ui.hero.secondaryCtaText = secondaryCtaText.trim();
            if (imageSrc !== undefined && imageSrc.trim())
                ui.hero.imageSrc = validateSafeImageRef(imageSrc, 'home.hero.imageSrc');
            if (imageAlt !== undefined && imageAlt.trim())
                ui.hero.imageAlt = imageAlt.trim();
        },
    },
    'home.metrics': {
        label: 'Trust Metrics Staircase',
        description: 'Four trust counters and labels beneath the hero section.',
        fields: [
            { key: 'm0Value', label: 'Metric 1 Value', type: 'text' },
            { key: 'm0Label', label: 'Metric 1 Label', type: 'text' },
            { key: 'm1Value', label: 'Metric 2 Value', type: 'text' },
            { key: 'm1Label', label: 'Metric 2 Label', type: 'text' },
            { key: 'm2Value', label: 'Metric 3 Value', type: 'text' },
            { key: 'm2Label', label: 'Metric 3 Label', type: 'text' },
            { key: 'm3Value', label: 'Metric 4 Value', type: 'text' },
            { key: 'm3Label', label: 'Metric 4 Label', type: 'text' },
        ],
        extractBase: (ui) => ({
            m0Value: ui.metrics.items[0]?.rawValue ?? '8+',
            m0Label: ui.metrics.items[0]?.label ?? '',
            m1Value: ui.metrics.items[1]?.rawValue ?? '200+',
            m1Label: ui.metrics.items[1]?.label ?? '',
            m2Value: ui.metrics.items[2]?.rawValue ?? '4',
            m2Label: ui.metrics.items[2]?.label ?? '',
            m3Value: ui.metrics.items[3]?.rawValue ?? '100%',
            m3Label: ui.metrics.items[3]?.label ?? '',
        }),
        applyToUi: (ui, ov) => {
            for (let i = 0; i < 4; i++) {
                const target = ui.metrics.items[i];
                if (!target)
                    continue;
                const val = readOptStr(ov, `m${i}Value`);
                const lbl = readOptStr(ov, `m${i}Label`);
                if (val !== undefined && val.trim()) {
                    target.rawValue = val.trim();
                    const numMatch = val.trim().match(/^(\d+)(.*)$/);
                    if (numMatch && numMatch[1]) {
                        target.value = Number(numMatch[1]);
                        target.suffix = numMatch[2] ?? '';
                    }
                }
                if (lbl !== undefined && lbl.trim())
                    target.label = lbl.trim();
            }
        },
    },
    'home.pillars': {
        label: 'Four Pillars Showcase',
        description: 'Section heading, subcopy, and button text for the operational pillars carousel.',
        fields: [
            { key: 'eyebrow', label: 'Section Eyebrow', type: 'text' },
            { key: 'headline', label: 'Section Headline', type: 'text' },
            { key: 'description', label: 'Section Description', type: 'textarea' },
            { key: 'ctaText', label: 'Explore Services CTA', type: 'text' },
        ],
        extractBase: (ui) => ({
            eyebrow: ui.pillars.eyebrow,
            headline: ui.pillars.headline,
            description: ui.pillars.description,
            ctaText: ui.pillars.ctaText,
        }),
        applyToUi: (ui, ov) => {
            const eyebrow = readOptStr(ov, 'eyebrow');
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const ctaText = readOptStr(ov, 'ctaText');
            if (eyebrow !== undefined && eyebrow.trim())
                ui.pillars.eyebrow = eyebrow.trim();
            if (headline !== undefined && headline.trim())
                ui.pillars.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.pillars.description = description.trim();
            if (ctaText !== undefined && ctaText.trim())
                ui.pillars.ctaText = ctaText.trim();
        },
    },
    'home.industries': {
        label: 'Industries Strip',
        description: 'Section heading and call-to-action for the 12-sector marquee.',
        fields: [
            { key: 'eyebrow', label: 'Section Eyebrow', type: 'text' },
            { key: 'headline', label: 'Section Headline', type: 'text' },
            { key: 'description', label: 'Section Description', type: 'textarea' },
            { key: 'allCtaText', label: 'All Industries Button', type: 'text' },
        ],
        extractBase: (ui) => ({
            eyebrow: ui.industries.eyebrow,
            headline: ui.industries.headline,
            description: ui.industries.description,
            allCtaText: ui.industries.allCtaText,
        }),
        applyToUi: (ui, ov) => {
            const eyebrow = readOptStr(ov, 'eyebrow');
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const allCtaText = readOptStr(ov, 'allCtaText');
            if (eyebrow !== undefined && eyebrow.trim())
                ui.industries.eyebrow = eyebrow.trim();
            if (headline !== undefined && headline.trim())
                ui.industries.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.industries.description = description.trim();
            if (allCtaText !== undefined && allCtaText.trim())
                ui.industries.allCtaText = allCtaText.trim();
        },
    },
    'home.sla': {
        label: 'Quality SLA Ledger',
        description: 'Quality SLA headings and lead qualification comparison titles.',
        fields: [
            { key: 'eyebrow', label: 'Section Eyebrow', type: 'text' },
            { key: 'headline', label: 'Section Headline', type: 'text' },
            { key: 'description', label: 'Section Description', type: 'textarea' },
            { key: 'negativeTitle', label: 'Left Card Title (Not A Lead)', type: 'text' },
            { key: 'positiveTitle', label: 'Right Card Title (Qualified)', type: 'text' },
        ],
        extractBase: (ui) => ({
            eyebrow: ui.sla.eyebrow,
            headline: ui.sla.headline,
            description: ui.sla.description,
            negativeTitle: ui.sla.negativeTitle,
            positiveTitle: ui.sla.positiveTitle,
        }),
        applyToUi: (ui, ov) => {
            const eyebrow = readOptStr(ov, 'eyebrow');
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const negativeTitle = readOptStr(ov, 'negativeTitle');
            const positiveTitle = readOptStr(ov, 'positiveTitle');
            if (eyebrow !== undefined && eyebrow.trim())
                ui.sla.eyebrow = eyebrow.trim();
            if (headline !== undefined && headline.trim())
                ui.sla.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.sla.description = description.trim();
            if (negativeTitle !== undefined && negativeTitle.trim())
                ui.sla.negativeTitle = negativeTitle.trim();
            if (positiveTitle !== undefined && positiveTitle.trim())
                ui.sla.positiveTitle = positiveTitle.trim();
        },
    },
    'home.leadgen': {
        label: '7-Stage Lead Gen Engine',
        description: 'Lead generation workflow section heading, summary, and CTA.',
        fields: [
            { key: 'headline', label: 'Workflow Headline', type: 'text' },
            { key: 'description', label: 'Workflow Description', type: 'textarea' },
            { key: 'ctaText', label: 'Pipeline CTA Label', type: 'text' },
            { key: 'bottomHeadline', label: 'Bottom CTA Headline', type: 'text' },
        ],
        extractBase: (ui) => ({
            headline: ui.leadGen.headline,
            description: ui.leadGen.description,
            ctaText: ui.leadGen.ctaText,
            bottomHeadline: ui.leadGen.bottomHeadline,
        }),
        applyToUi: (ui, ov) => {
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const ctaText = readOptStr(ov, 'ctaText');
            const bottomHeadline = readOptStr(ov, 'bottomHeadline');
            if (headline !== undefined && headline.trim())
                ui.leadGen.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.leadGen.description = description.trim();
            if (ctaText !== undefined && ctaText.trim())
                ui.leadGen.ctaText = ctaText.trim();
            if (bottomHeadline !== undefined && bottomHeadline.trim())
                ui.leadGen.bottomHeadline = bottomHeadline.trim();
        },
    },
    'home.pricing': {
        label: 'Pricing Section',
        description: 'Pricing headline, intro copy, popular badge, and tier action button text.',
        fields: [
            { key: 'sectionHeadline', label: 'Section Headline', type: 'text' },
            { key: 'sectionDescription', label: 'Section Description', type: 'textarea' },
            { key: 'popularBadge', label: 'Popular Badge Text', type: 'text' },
            { key: 'ctaText', label: 'Tier Button Label', type: 'text' },
        ],
        extractBase: (ui) => ({
            sectionHeadline: ui.pricing.sectionHeadline,
            sectionDescription: ui.pricing.sectionDescription,
            popularBadge: ui.pricing.popularBadge,
            ctaText: ui.pricing.ctaText,
        }),
        applyToUi: (ui, ov) => {
            const sectionHeadline = readOptStr(ov, 'sectionHeadline');
            const sectionDescription = readOptStr(ov, 'sectionDescription');
            const popularBadge = readOptStr(ov, 'popularBadge');
            const ctaText = readOptStr(ov, 'ctaText');
            if (sectionHeadline !== undefined && sectionHeadline.trim())
                ui.pricing.sectionHeadline = sectionHeadline.trim();
            if (sectionDescription !== undefined && sectionDescription.trim())
                ui.pricing.sectionDescription = sectionDescription.trim();
            if (popularBadge !== undefined && popularBadge.trim())
                ui.pricing.popularBadge = popularBadge.trim();
            if (ctaText !== undefined && ctaText.trim()) {
                ui.pricing.ctaText = ctaText.trim();
                for (const t of ui.pricing.tiers) {
                    t.ctaText = ctaText.trim();
                }
            }
        },
    },
    'home.roadmap': {
        label: 'Implementation Roadmap',
        description: '4-phase onboarding roadmap headline and subtitle.',
        fields: [
            { key: 'headline', label: 'Roadmap Headline', type: 'text' },
            { key: 'description', label: 'Roadmap Description', type: 'textarea' },
            { key: 'ctaText', label: 'Roadmap CTA Label', type: 'text' },
        ],
        extractBase: (ui) => ({
            headline: ui.roadmap.headline,
            description: ui.roadmap.description,
            ctaText: ui.roadmap.ctaText,
        }),
        applyToUi: (ui, ov) => {
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const ctaText = readOptStr(ov, 'ctaText');
            if (headline !== undefined && headline.trim())
                ui.roadmap.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.roadmap.description = description.trim();
            if (ctaText !== undefined && ctaText.trim())
                ui.roadmap.ctaText = ctaText.trim();
        },
    },
    'home.company': {
        label: 'Company Stacking Cards',
        description: 'Who Is Insource, Why Choose Us, and Operational Commitment cards.',
        fields: [
            { key: 'sectionHeadline', label: 'Section Headline', type: 'text' },
            { key: 'sectionDescription', label: 'Section Description', type: 'textarea' },
            { key: 'card1Headline', label: 'Card 1 Headline', type: 'text' },
            { key: 'card1Description', label: 'Card 1 Description', type: 'textarea' },
            { key: 'card2Headline', label: 'Card 2 Headline', type: 'text' },
            { key: 'card2Description', label: 'Card 2 Description', type: 'textarea' },
            { key: 'card3Headline', label: 'Card 3 Headline', type: 'text' },
            { key: 'card3Description', label: 'Card 3 Description', type: 'textarea' },
        ],
        extractBase: (ui) => ({
            sectionHeadline: ui.company.sectionHeadline,
            sectionDescription: ui.company.sectionDescription,
            card1Headline: ui.company.card1.headline,
            card1Description: ui.company.card1.description,
            card2Headline: ui.company.card2.headline,
            card2Description: ui.company.card2.description,
            card3Headline: ui.company.card3.headline,
            card3Description: ui.company.card3.description,
        }),
        applyToUi: (ui, ov) => {
            const sH = readOptStr(ov, 'sectionHeadline');
            const sD = readOptStr(ov, 'sectionDescription');
            const c1H = readOptStr(ov, 'card1Headline');
            const c1D = readOptStr(ov, 'card1Description');
            const c2H = readOptStr(ov, 'card2Headline');
            const c2D = readOptStr(ov, 'card2Description');
            const c3H = readOptStr(ov, 'card3Headline');
            const c3D = readOptStr(ov, 'card3Description');
            if (sH !== undefined && sH.trim())
                ui.company.sectionHeadline = sH.trim();
            if (sD !== undefined && sD.trim())
                ui.company.sectionDescription = sD.trim();
            if (c1H !== undefined && c1H.trim())
                ui.company.card1.headline = c1H.trim();
            if (c1D !== undefined && c1D.trim())
                ui.company.card1.description = c1D.trim();
            if (c2H !== undefined && c2H.trim())
                ui.company.card2.headline = c2H.trim();
            if (c2D !== undefined && c2D.trim())
                ui.company.card2.description = c2D.trim();
            if (c3H !== undefined && c3H.trim())
                ui.company.card3.headline = c3H.trim();
            if (c3D !== undefined && c3D.trim())
                ui.company.card3.description = c3D.trim();
        },
    },
    'contact.info': {
        label: 'Contact Page & Briefing',
        description: 'Contact page headline, direct email, phone, HQ address, and form header.',
        fields: [
            { key: 'headline', label: 'Contact Headline', type: 'text' },
            { key: 'description', label: 'Contact Description', type: 'textarea' },
            { key: 'email', label: 'Contact Email', type: 'text' },
            { key: 'phone', label: 'Contact Phone', type: 'text' },
            { key: 'address', label: 'HQ Address', type: 'text' },
            { key: 'formHeadline', label: 'Briefing Form Headline', type: 'text' },
        ],
        extractBase: (ui) => ({
            headline: ui.contact.headline,
            description: ui.contact.description,
            email: ui.contact.email,
            phone: ui.contact.phone,
            address: ui.contact.address,
            formHeadline: ui.contact.formHeadline,
        }),
        applyToUi: (ui, ov) => {
            const headline = readOptStr(ov, 'headline');
            const description = readOptStr(ov, 'description');
            const email = readOptStr(ov, 'email');
            const phone = readOptStr(ov, 'phone');
            const address = readOptStr(ov, 'address');
            const formHeadline = readOptStr(ov, 'formHeadline');
            if (headline !== undefined && headline.trim())
                ui.contact.headline = headline.trim();
            if (description !== undefined && description.trim())
                ui.contact.description = description.trim();
            if (email !== undefined && email.trim())
                ui.contact.email = email.trim();
            if (phone !== undefined && phone.trim())
                ui.contact.phone = phone.trim();
            if (address !== undefined && address.trim())
                ui.contact.address = address.trim();
            if (formHeadline !== undefined && formHeadline.trim())
                ui.contact.formHeadline = formHeadline.trim();
        },
    },
    'footer.global': {
        label: 'Global Footer & CTA Banner',
        description: 'Sitewide green CTA shelf, corporate contact info, copyright, and backdrop image.',
        fields: [
            { key: 'ctaHeadline', label: 'Footer CTA Headline', type: 'textarea' },
            { key: 'ctaDescription', label: 'Footer CTA Description', type: 'textarea' },
            { key: 'ctaButtonText', label: 'Footer CTA Button', type: 'text' },
            { key: 'address', label: 'HQ Address', type: 'text' },
            { key: 'email', label: 'Corporate Email', type: 'text' },
            { key: 'phone', label: 'Direct Phone', type: 'text' },
            { key: 'copyright', label: 'Copyright Line', type: 'text' },
            { key: 'ctaImageSrc', label: 'Footer Background Image', type: 'image' },
        ],
        extractBase: (ui) => ({
            ctaHeadline: ui.footer.ctaHeadline,
            ctaDescription: ui.footer.ctaDescription,
            ctaButtonText: ui.footer.ctaButtonText,
            address: ui.footer.address,
            email: ui.footer.email,
            phone: ui.footer.phone,
            copyright: ui.footer.copyright,
            ctaImageSrc: ui.footer.ctaImageSrc,
        }),
        applyToUi: (ui, ov) => {
            const ctaHeadline = readOptStr(ov, 'ctaHeadline');
            const ctaDescription = readOptStr(ov, 'ctaDescription');
            const ctaButtonText = readOptStr(ov, 'ctaButtonText');
            const address = readOptStr(ov, 'address');
            const email = readOptStr(ov, 'email');
            const phone = readOptStr(ov, 'phone');
            const copyright = readOptStr(ov, 'copyright');
            const ctaImageSrc = readOptStr(ov, 'ctaImageSrc');
            if (ctaHeadline !== undefined && ctaHeadline.trim())
                ui.footer.ctaHeadline = ctaHeadline.trim();
            if (ctaDescription !== undefined && ctaDescription.trim())
                ui.footer.ctaDescription = ctaDescription.trim();
            if (ctaButtonText !== undefined && ctaButtonText.trim())
                ui.footer.ctaButtonText = ctaButtonText.trim();
            if (address !== undefined && address.trim())
                ui.footer.address = address.trim();
            if (email !== undefined && email.trim())
                ui.footer.email = email.trim();
            if (phone !== undefined && phone.trim())
                ui.footer.phone = phone.trim();
            if (copyright !== undefined && copyright.trim())
                ui.footer.copyright = copyright.trim();
            if (ctaImageSrc !== undefined && ctaImageSrc.trim())
                ui.footer.ctaImageSrc = validateSafeImageRef(ctaImageSrc, 'footer.global.ctaImageSrc');
        },
    },
    'media.slots': {
        label: 'Sitewide Image Slots',
        description: 'Reference static /images/... site photography or external https:// image URLs.',
        fields: [
            { key: 'homeHeroImage', label: 'Homepage Hero Image', type: 'image' },
            { key: 'footerCtaImage', label: 'Footer Backdrop Image', type: 'image' },
            { key: 'servicesHeroImage', label: 'Services Hub Hero Image', type: 'image' },
            { key: 'industriesHeroImage', label: 'Industries Hub Hero Image', type: 'image' },
            { key: 'pillar0LeftImg', label: 'Pillar 1 (Digital CX) Left Image', type: 'image' },
            { key: 'pillar0RightImg', label: 'Pillar 1 (Digital CX) Right Image', type: 'image' },
            { key: 'pillar1LeftImg', label: 'Pillar 2 (Customer Care) Left Image', type: 'image' },
            { key: 'pillar1RightImg', label: 'Pillar 2 (Customer Care) Right Image', type: 'image' },
            { key: 'pillar2LeftImg', label: 'Pillar 3 (Sales & Growth) Left Image', type: 'image' },
            { key: 'pillar2RightImg', label: 'Pillar 3 (Sales & Growth) Right Image', type: 'image' },
            { key: 'pillar3LeftImg', label: 'Pillar 4 (Strategy & Tech) Left Image', type: 'image' },
            { key: 'pillar3RightImg', label: 'Pillar 4 (Strategy & Tech) Right Image', type: 'image' },
        ],
        extractBase: (ui) => ({
            homeHeroImage: ui.hero.imageSrc,
            footerCtaImage: ui.footer.ctaImageSrc,
            servicesHeroImage: ui.services.hubHeroImage,
            industriesHeroImage: ui.industries.hubHeroImage,
            pillar0LeftImg: ui.pillars.items[0]?.leftImg ?? '/images/showcase-digital-cx-left.webp',
            pillar0RightImg: ui.pillars.items[0]?.rightImg ?? '/images/showcase-digital-cx-right.webp',
            pillar1LeftImg: ui.pillars.items[1]?.leftImg ?? '/images/showcase-customer-care-left.webp',
            pillar1RightImg: ui.pillars.items[1]?.rightImg ?? '/images/showcase-customer-care-right.webp',
            pillar2LeftImg: ui.pillars.items[2]?.leftImg ?? '/images/showcase-sales-growth-left.webp',
            pillar2RightImg: ui.pillars.items[2]?.rightImg ?? '/images/showcase-sales-growth-right.webp',
            pillar3LeftImg: ui.pillars.items[3]?.leftImg ?? '/images/showcase-strategy-tech-left.webp',
            pillar3RightImg: ui.pillars.items[3]?.rightImg ?? '/images/showcase-strategy-tech-right.webp',
        }),
        applyToUi: (ui, ov) => {
            const heroImg = readOptStr(ov, 'homeHeroImage');
            const footerImg = readOptStr(ov, 'footerCtaImage');
            const srvImg = readOptStr(ov, 'servicesHeroImage');
            const indImg = readOptStr(ov, 'industriesHeroImage');
            if (heroImg !== undefined && heroImg.trim())
                ui.hero.imageSrc = validateSafeImageRef(heroImg, 'media.slots.homeHeroImage');
            if (footerImg !== undefined && footerImg.trim())
                ui.footer.ctaImageSrc = validateSafeImageRef(footerImg, 'media.slots.footerCtaImage');
            if (srvImg !== undefined && srvImg.trim())
                ui.services.hubHeroImage = validateSafeImageRef(srvImg, 'media.slots.servicesHeroImage');
            if (indImg !== undefined && indImg.trim())
                ui.industries.hubHeroImage = validateSafeImageRef(indImg, 'media.slots.industriesHeroImage');
            for (let i = 0; i < 4; i++) {
                const pillar = ui.pillars.items[i];
                if (!pillar)
                    continue;
                const left = readOptStr(ov, `pillar${i}LeftImg`);
                const right = readOptStr(ov, `pillar${i}RightImg`);
                if (left !== undefined && left.trim()) {
                    pillar.leftImg = validateSafeImageRef(left, `media.slots.pillar${i}LeftImg`);
                }
                if (right !== undefined && right.trim()) {
                    pillar.rightImg = validateSafeImageRef(right, `media.slots.pillar${i}RightImg`);
                }
            }
        },
    },
};
function isValidSectionKey(key) {
    return cms_1.CMS_SECTION_KEYS.includes(key);
}
async function getAllOverrides() {
    const { cmsOverrides } = (0, database_1.getCollections)();
    const docs = await cmsOverrides.find({}, { projection: { _id: 0 } }).toArray();
    const records = [];
    for (const doc of docs) {
        const locale = cms_1.LOCALES.includes(doc.locale) ? doc.locale : 'en';
        const content = isPlainRecord(doc.content) ? doc.content : {};
        records.push({
            locale,
            sectionKey: typeof doc.sectionKey === 'string' ? doc.sectionKey : '',
            content,
            updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : '',
        });
    }
    return records;
}
async function getEditableSections() {
    const all = await getAllOverrides();
    const byKeyLocale = new Map();
    for (const rec of all) {
        byKeyLocale.set(`${rec.locale}:${rec.sectionKey}`, rec);
    }
    return cms_1.CMS_SECTION_KEYS.map((sectionKey) => {
        const meta = SECTION_REGISTRY[sectionKey];
        const baseEn = meta.extractBase(i18n_en_1.EN_UI);
        const baseAr = meta.extractBase(i18n_ar_1.AR_UI);
        const ovEn = byKeyLocale.get(`en:${sectionKey}`);
        const ovAr = byKeyLocale.get(`ar:${sectionKey}`);
        const mergedEn = { ...baseEn, ...(ovEn?.content ?? {}) };
        const mergedAr = { ...baseAr, ...(ovAr?.content ?? {}) };
        let updatedAt = null;
        if (ovEn?.updatedAt && ovAr?.updatedAt) {
            updatedAt = ovEn.updatedAt >= ovAr.updatedAt ? ovEn.updatedAt : ovAr.updatedAt;
        }
        else {
            updatedAt = ovEn?.updatedAt ?? ovAr?.updatedAt ?? null;
        }
        return {
            sectionKey,
            label: meta.label,
            description: meta.description,
            fields: meta.fields,
            en: mergedEn,
            ar: mergedAr,
            baseEn,
            baseAr,
            hasOverrideEn: ovEn !== undefined,
            hasOverrideAr: ovAr !== undefined,
            updatedAt,
        };
    });
}
function sanitizeSectionContent(sectionKey, raw, locale) {
    if (!isPlainRecord(raw)) {
        throw new cms_1.AppError(400, `Content payload for ${sectionKey} (${locale}) must be a JSON object.`, 'INVALID_CMS_PAYLOAD');
    }
    const meta = SECTION_REGISTRY[sectionKey];
    const allowedKeys = new Set(meta.fields.map((f) => f.key));
    const imageKeys = new Set(meta.fields.filter((f) => f.type === 'image').map((f) => f.key));
    const cleaned = {};
    for (const [k, v] of Object.entries(raw)) {
        if (!allowedKeys.has(k)) {
            continue;
        }
        if (typeof v !== 'string') {
            throw new cms_1.AppError(400, `Field ${k} (${locale}) must be a string.`, 'INVALID_CMS_FIELD');
        }
        const trimmed = v.trim();
        if (imageKeys.has(k) && trimmed.length > 0) {
            cleaned[k] = validateSafeImageRef(trimmed, `${sectionKey}.${k}`);
        }
        else {
            cleaned[k] = trimmed;
        }
    }
    return cleaned;
}
async function saveSectionOverride(sectionKey, enRaw, arRaw) {
    if (!isValidSectionKey(sectionKey)) {
        throw new cms_1.AppError(404, `Unknown CMS section: ${sectionKey}`, 'UNKNOWN_CMS_SECTION');
    }
    const cleanEn = sanitizeSectionContent(sectionKey, enRaw, 'en');
    const cleanAr = sanitizeSectionContent(sectionKey, arRaw, 'ar');
    const nowIso = new Date().toISOString();
    const { cmsOverrides } = (0, database_1.getCollections)();
    await Promise.all([
        cmsOverrides.updateOne({ locale: 'en', sectionKey }, { $set: { locale: 'en', sectionKey, content: cleanEn, updatedAt: nowIso } }, { upsert: true }),
        cmsOverrides.updateOne({ locale: 'ar', sectionKey }, { $set: { locale: 'ar', sectionKey, content: cleanAr, updatedAt: nowIso } }, { upsert: true }),
    ]);
    const sections = await getEditableSections();
    const updated = sections.find((s) => s.sectionKey === sectionKey);
    if (!updated) {
        throw new cms_1.AppError(500, 'Failed to read updated CMS section.', 'DB_ERROR');
    }
    return updated;
}
async function resetSectionOverride(sectionKey) {
    if (!isValidSectionKey(sectionKey)) {
        throw new cms_1.AppError(404, `Unknown CMS section: ${sectionKey}`, 'UNKNOWN_CMS_SECTION');
    }
    const { cmsOverrides } = (0, database_1.getCollections)();
    await cmsOverrides.deleteMany({ sectionKey });
    const sections = await getEditableSections();
    const reset = sections.find((s) => s.sectionKey === sectionKey);
    if (!reset) {
        throw new cms_1.AppError(500, 'Failed to read CMS section after reset.', 'DB_ERROR');
    }
    return reset;
}
async function getEffectiveUi(locale) {
    const base = locale === 'ar' ? i18n_ar_1.AR_UI : i18n_en_1.EN_UI;
    const ui = cloneUi(base);
    let overrides = [];
    try {
        const { cmsOverrides } = (0, database_1.getCollections)();
        const docs = await cmsOverrides.find({ locale }, { projection: { _id: 0 } }).toArray();
        overrides = docs.map((doc) => ({
            locale,
            sectionKey: doc.sectionKey,
            content: isPlainRecord(doc.content) ? doc.content : {},
            updatedAt: doc.updatedAt,
        }));
    }
    catch {
        return ui;
    }
    const map = new Map();
    for (const ov of overrides) {
        map.set(ov.sectionKey, ov.content);
    }
    for (const sectionKey of cms_1.CMS_SECTION_KEYS) {
        const ov = map.get(sectionKey);
        if (!ov) {
            continue;
        }
        try {
            SECTION_REGISTRY[sectionKey].applyToUi(ui, ov);
        }
        catch (err) {
            console.error(`[cms] Failed to apply override ${locale}:${sectionKey}:`, err);
        }
    }
    return ui;
}
//# sourceMappingURL=cmsService.js.map