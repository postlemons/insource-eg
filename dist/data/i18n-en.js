"use strict";
/**
 * English UI Dictionary Assembler
 * To edit copy, images, metrics, pillars, or FAQs, edit the modular files in `src/content/`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EN_UI = void 0;
const blog_1 = require("../content/blog");
const contact_1 = require("../content/contact");
const home_1 = require("../content/home");
const pricing_1 = require("../content/pricing");
const services_1 = require("../content/services");
const site_1 = require("../content/site");
exports.EN_UI = {
    head: site_1.SITE_HEAD.en,
    navbar: site_1.SITE_NAVBAR.en,
    megaMenu: site_1.SITE_MEGA_MENU.en,
    hero: home_1.HOME_HERO.en,
    metrics: home_1.HOME_METRICS.en,
    pillars: home_1.HOME_PILLARS.en,
    industries: home_1.HOME_INDUSTRIES.en,
    sla: home_1.HOME_QUALIFICATION_SLA.en,
    leadGen: home_1.HOME_LEAD_GEN.en,
    roadmap: home_1.HOME_ROADMAP.en,
    company: home_1.HOME_COMPANY_META.en,
    services: services_1.SERVICES_HUB_UI.en,
    pricing: pricing_1.PRICING_UI.en,
    contact: contact_1.CONTACT_CONTENT.en,
    blog: blog_1.BLOG_UI.en,
    detail: site_1.SITE_DETAIL_UI.en,
    error404: site_1.SITE_ERROR_404.en,
    error503: site_1.SITE_ERROR_503.en,
    footer: site_1.SITE_FOOTER.en,
};
//# sourceMappingURL=i18n-en.js.map