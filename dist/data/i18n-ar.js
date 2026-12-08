"use strict";
/**
 * Arabic UI Dictionary Assembler
 * To edit copy, images, metrics, pillars, or FAQs, edit the modular files in `src/content/`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AR_SEO = exports.AR_UI = void 0;
const blog_1 = require("../content/blog");
const contact_1 = require("../content/contact");
const home_1 = require("../content/home");
const pricing_1 = require("../content/pricing");
const services_1 = require("../content/services");
const site_1 = require("../content/site");
exports.AR_UI = {
    head: site_1.SITE_HEAD.ar,
    navbar: site_1.SITE_NAVBAR.ar,
    megaMenu: site_1.SITE_MEGA_MENU.ar,
    hero: home_1.HOME_HERO.ar,
    metrics: home_1.HOME_METRICS.ar,
    pillars: home_1.HOME_PILLARS.ar,
    industries: home_1.HOME_INDUSTRIES.ar,
    sla: home_1.HOME_QUALIFICATION_SLA.ar,
    leadGen: home_1.HOME_LEAD_GEN.ar,
    roadmap: home_1.HOME_ROADMAP.ar,
    company: home_1.HOME_COMPANY_META.ar,
    services: services_1.SERVICES_HUB_UI.ar,
    pricing: pricing_1.PRICING_UI.ar,
    contact: contact_1.CONTACT_CONTENT.ar,
    blog: blog_1.BLOG_UI.ar,
    detail: site_1.SITE_DETAIL_UI.ar,
    error404: site_1.SITE_ERROR_404.ar,
    error503: site_1.SITE_ERROR_503.ar,
    footer: site_1.SITE_FOOTER.ar,
};
exports.AR_SEO = site_1.SITE_AR_SEO;
//# sourceMappingURL=i18n-ar.js.map