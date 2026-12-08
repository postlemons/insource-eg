/**
 * ============================================================================
 * SHARED SITE CHROME & NAVIGATION (`src/content/site.ts`)
 * ============================================================================
 * Edit site-wide elements used across every page:
 *   - Navbar links & mega-menus
 *   - Green Pre-Footer CTA banner ("READY TO BUILD AN UNSTOPPABLE PIPELINE?")
 *   - Footer contact bar & links
 *   - 404 Error page & Arabic SEO titles
 * ============================================================================
 */
import type { Locale } from '../types/cms';
import type { LocalizedSeoEntry, UiDictionary } from '../types/i18n';
export declare const SITE_HEAD: Record<Locale, UiDictionary['head']>;
export declare const SITE_NAVBAR: Record<Locale, UiDictionary['navbar']>;
export declare const SITE_MEGA_MENU: Record<Locale, UiDictionary['megaMenu']>;
export declare const SITE_FOOTER: Record<Locale, UiDictionary['footer']>;
export declare const SITE_DETAIL_UI: Record<Locale, UiDictionary['detail']>;
export declare const SITE_ERROR_404: Record<Locale, UiDictionary['error404']>;
export declare const SITE_ERROR_503: Record<Locale, UiDictionary['error503']>;
export declare const SITE_AR_SEO: Record<string, LocalizedSeoEntry>;
//# sourceMappingURL=site.d.ts.map