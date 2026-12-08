/**
 * English UI Dictionary Assembler
 * To edit copy, images, metrics, pillars, or FAQs, edit the modular files in `src/content/`.
 */

import { BLOG_UI } from '../content/blog';
import { CONTACT_CONTENT } from '../content/contact';
import {
  HOME_COMPANY_META,
  HOME_HERO,
  HOME_INDUSTRIES,
  HOME_LEAD_GEN,
  HOME_METRICS,
  HOME_PILLARS,
  HOME_QUALIFICATION_SLA,
  HOME_ROADMAP,
} from '../content/home';
import { PRICING_UI } from '../content/pricing';
import { SERVICES_HUB_UI } from '../content/services';
import {
  SITE_DETAIL_UI,
  SITE_ERROR_404,
  SITE_ERROR_503,
  SITE_FOOTER,
  SITE_HEAD,
  SITE_MEGA_MENU,
  SITE_NAVBAR,
} from '../content/site';
import type { UiDictionary } from '../types/i18n';

export const EN_UI: UiDictionary = {
  head: SITE_HEAD.en,
  navbar: SITE_NAVBAR.en,
  megaMenu: SITE_MEGA_MENU.en,
  hero: HOME_HERO.en,
  metrics: HOME_METRICS.en,
  pillars: HOME_PILLARS.en,
  industries: HOME_INDUSTRIES.en,
  sla: HOME_QUALIFICATION_SLA.en,
  leadGen: HOME_LEAD_GEN.en,
  roadmap: HOME_ROADMAP.en,
  company: HOME_COMPANY_META.en,
  services: SERVICES_HUB_UI.en,
  pricing: PRICING_UI.en,
  contact: CONTACT_CONTENT.en,
  blog: BLOG_UI.en,
  detail: SITE_DETAIL_UI.en,
  error404: SITE_ERROR_404.en,
  error503: SITE_ERROR_503.en,
  footer: SITE_FOOTER.en,
};
