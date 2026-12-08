/**
 * Arabic UI Dictionary Assembler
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
  SITE_AR_SEO,
  SITE_DETAIL_UI,
  SITE_ERROR_404,
  SITE_ERROR_503,
  SITE_FOOTER,
  SITE_HEAD,
  SITE_MEGA_MENU,
  SITE_NAVBAR,
} from '../content/site';
import type { LocalizedSeoEntry, UiDictionary } from '../types/i18n';

export const AR_UI: UiDictionary = {
  head: SITE_HEAD.ar,
  navbar: SITE_NAVBAR.ar,
  megaMenu: SITE_MEGA_MENU.ar,
  hero: HOME_HERO.ar,
  metrics: HOME_METRICS.ar,
  pillars: HOME_PILLARS.ar,
  industries: HOME_INDUSTRIES.ar,
  sla: HOME_QUALIFICATION_SLA.ar,
  leadGen: HOME_LEAD_GEN.ar,
  roadmap: HOME_ROADMAP.ar,
  company: HOME_COMPANY_META.ar,
  services: SERVICES_HUB_UI.ar,
  pricing: PRICING_UI.ar,
  contact: CONTACT_CONTENT.ar,
  blog: BLOG_UI.ar,
  detail: SITE_DETAIL_UI.ar,
  error404: SITE_ERROR_404.ar,
  error503: SITE_ERROR_503.ar,
  footer: SITE_FOOTER.ar,
};

export const AR_SEO: Record<string, LocalizedSeoEntry> = SITE_AR_SEO;
