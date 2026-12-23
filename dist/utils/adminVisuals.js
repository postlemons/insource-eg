"use strict";
/**
 * Crisp inline SVG micro-visuals for the Insource Admin Dashboard:
 * - Country flags (renders cleanly on Windows, macOS, Linux & mobile)
 * - Platform & referrer brand icons
 * - Browser, OS & device icons
 * - Route category icons
 * - 5-segment risk micro-meters
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderCountryFlagSvg = renderCountryFlagSvg;
exports.renderPlatformIconSvg = renderPlatformIconSvg;
exports.renderBrowserIconSvg = renderBrowserIconSvg;
exports.renderOsIconSvg = renderOsIconSvg;
exports.renderDeviceIconSvg = renderDeviceIconSvg;
exports.renderRouteIconSvg = renderRouteIconSvg;
exports.renderRiskMeterHtml = renderRiskMeterHtml;
function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function flagFrame(inner, label) {
    return `<svg class="w-5 h-3.5 rounded-[3px] shrink-0 ring-1 ring-base-content/15 shadow-2xs" viewBox="0 0 24 16" role="img" aria-label="${escapeAttr(label)}">${inner}</svg>`;
}
function renderCountryFlagSvg(rawCode, countryName) {
    const code = String(rawCode || '').trim().toUpperCase();
    const label = countryName || code || 'Region';
    switch (code) {
        case 'EG':
            return flagFrame('<rect width="24" height="5.34" fill="#CE1126"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><path d="M12 6.2l1.1 1.4-.4 2.1h-1.4l-.4-2.1L12 6.2z" fill="#C09300"/>', label);
        case 'SA':
            return flagFrame('<rect width="24" height="16" fill="#006C35"/><rect x="5" y="5.5" width="14" height="2.2" rx="1" fill="#FFFFFF"/><rect x="6" y="9.8" width="12" height="1.2" rx="0.6" fill="#FFFFFF"/>', label);
        case 'AE':
            return flagFrame('<rect width="24" height="5.34" fill="#00732F"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><rect width="6.5" height="16" fill="#FF0000"/>', label);
        case 'KW':
            return flagFrame('<rect width="24" height="5.34" fill="#007A3D"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#CE1126"/><polygon points="0,0 7,5.33 7,10.67 0,16" fill="#111111"/>', label);
        case 'QA':
            return flagFrame('<rect width="24" height="16" fill="#8A1538"/><polygon points="0,0 7,0 9,2 7,4 9,6 7,8 9,10 7,12 9,14 7,16 0,16" fill="#FFFFFF"/>', label);
        case 'BH':
            return flagFrame('<rect width="24" height="16" fill="#CE1126"/><polygon points="0,0 7,0 9.5,2 7,4 9.5,6 7,8 9.5,10 7,12 9.5,14 7,16 0,16" fill="#FFFFFF"/>', label);
        case 'OM':
            return flagFrame('<rect width="24" height="5.34" fill="#FFFFFF"/><rect y="5.33" width="24" height="5.34" fill="#DB161B"/><rect y="10.66" width="24" height="5.34" fill="#008000"/><rect width="7" height="16" fill="#DB161B"/>', label);
        case 'JO':
            return flagFrame('<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#007A3D"/><polygon points="0,0 10.5,8 0,16" fill="#CE1126"/><circle cx="3.6" cy="8" r="1.1" fill="#FFFFFF"/>', label);
        case 'PS':
            return flagFrame('<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#007A3D"/><polygon points="0,0 10.5,8 0,16" fill="#CE1126"/>', label);
        case 'LB':
            return flagFrame('<rect width="24" height="16" fill="#ED1C24"/><rect y="4" width="24" height="8" fill="#FFFFFF"/><polygon points="12,5 9.2,11 14.8,11" fill="#00A651"/>', label);
        case 'MA':
            return flagFrame('<rect width="24" height="16" fill="#C1272D"/><polygon points="12,4.5 13.4,8.6 10,6.2 14,6.2 10.6,8.6" fill="none" stroke="#006233" stroke-width="1.2"/>', label);
        case 'TN':
            return flagFrame('<rect width="24" height="16" fill="#E70013"/><circle cx="12" cy="8" r="4" fill="#FFFFFF"/><circle cx="12.3" cy="8" r="2.7" fill="#E70013"/><circle cx="13.2" cy="8" r="2.2" fill="#FFFFFF"/>', label);
        case 'DZ':
            return flagFrame('<rect width="12" height="16" fill="#006233"/><rect x="12" width="12" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="3.4" fill="#D21034"/><circle cx="13" cy="8" r="2.6" fill="#FFFFFF"/>', label);
        case 'IQ':
            return flagFrame('<rect width="24" height="5.34" fill="#CE1126"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#111111"/><rect x="8" y="7" width="8" height="2" rx="0.8" fill="#007A3D"/>', label);
        case 'US':
            return flagFrame('<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2" fill="#B22234"/><rect y="4" width="24" height="2" fill="#B22234"/><rect y="8" width="24" height="2" fill="#B22234"/><rect y="12" width="24" height="2" fill="#B22234"/><rect y="14.5" width="24" height="1.5" fill="#B22234"/><rect width="10.5" height="9" fill="#3C3B6E"/><circle cx="3" cy="2.5" r="0.7" fill="#FFF"/><circle cx="6" cy="2.5" r="0.7" fill="#FFF"/><circle cx="8.5" cy="2.5" r="0.7" fill="#FFF"/><circle cx="4.5" cy="5" r="0.7" fill="#FFF"/><circle cx="7.5" cy="5" r="0.7" fill="#FFF"/><circle cx="3" cy="7.2" r="0.7" fill="#FFF"/><circle cx="6" cy="7.2" r="0.7" fill="#FFF"/><circle cx="8.5" cy="7.2" r="0.7" fill="#FFF"/>', label);
        case 'GB':
            return flagFrame('<rect width="24" height="16" fill="#012169"/><path d="M0 0l24 16M24 0L0 16" stroke="#FFFFFF" stroke-width="3"/><path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.3"/><path d="M12 0v16M0 8h24" stroke="#FFFFFF" stroke-width="4.5"/><path d="M12 0v16M0 8h24" stroke="#C8102E" stroke-width="2.5"/>', label);
        case 'CA':
            return flagFrame('<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#D80621"/><rect x="18" width="6" height="16" fill="#D80621"/><polygon points="12,4 13.4,7 15.5,6.5 14,9.5 14.8,11 12.6,10.5 12.6,12.5 11.4,12.5 11.4,10.5 9.2,11 10,9.5 8.5,6.5 10.6,7" fill="#D80621"/>', label);
        case 'DE':
            return flagFrame('<rect width="24" height="5.34" fill="#111111"/><rect y="5.33" width="24" height="5.34" fill="#DD0000"/><rect y="10.66" width="24" height="5.34" fill="#FFCE00"/>', label);
        case 'FR':
            return flagFrame('<rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#ED2939"/>', label);
        case 'NL':
            return flagFrame('<rect width="24" height="5.34" fill="#AE1C28"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#21468B"/>', label);
        case 'BE':
            return flagFrame('<rect width="8" height="16" fill="#111111"/><rect x="8" width="8" height="16" fill="#FAE042"/><rect x="16" width="8" height="16" fill="#ED2939"/>', label);
        case 'ES':
            return flagFrame('<rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/>', label);
        case 'IT':
            return flagFrame('<rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#CE2B37"/>', label);
        case 'CH':
            return flagFrame('<rect width="24" height="16" fill="#D52B1E"/><rect x="10.3" y="3.5" width="3.4" height="9" fill="#FFFFFF"/><rect x="7.5" y="6.3" width="9" height="3.4" fill="#FFFFFF"/>', label);
        case 'SE':
            return flagFrame('<rect width="24" height="16" fill="#006AA7"/><rect x="7" width="3" height="16" fill="#FECC00"/><rect y="6.5" width="24" height="3" fill="#FECC00"/>', label);
        case 'PL':
            return flagFrame('<rect width="24" height="8" fill="#FFFFFF"/><rect y="8" width="24" height="8" fill="#DC143C"/>', label);
        case 'IE':
            return flagFrame('<rect width="8" height="16" fill="#169B62"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#FF883E"/>', label);
        case 'TR':
            return flagFrame('<rect width="24" height="16" fill="#E30A17"/><circle cx="10.2" cy="8" r="3.8" fill="#FFFFFF"/><circle cx="11.3" cy="8" r="3" fill="#E30A17"/><polygon points="15.2,6.4 15.8,8 17.4,8 16.1,8.9 16.6,10.4 15.2,9.5 13.8,10.4 14.3,8.9 13,8 14.6,8" fill="#FFFFFF"/>', label);
        case 'IN':
            return flagFrame('<rect width="24" height="5.34" fill="#FF9933"/><rect y="5.33" width="24" height="5.34" fill="#FFFFFF"/><rect y="10.66" width="24" height="5.34" fill="#138808"/><circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" stroke-width="0.9"/>', label);
        case 'PK':
            return flagFrame('<rect width="24" height="16" fill="#01411C"/><rect width="6.5" height="16" fill="#FFFFFF"/><circle cx="15" cy="8" r="3.4" fill="#FFFFFF"/><circle cx="16.1" cy="7.5" r="2.8" fill="#01411C"/>', label);
        case 'SG':
            return flagFrame('<rect width="24" height="8" fill="#EF3340"/><rect y="8" width="24" height="8" fill="#FFFFFF"/><circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF"/><circle cx="6.5" cy="4" r="1.8" fill="#EF3340"/>', label);
        case 'JP':
            return flagFrame('<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.2" fill="#BC002D"/>', label);
        case 'CN':
            return flagFrame('<rect width="24" height="16" fill="#DE2910"/><circle cx="5.2" cy="5.2" r="2" fill="#FFDE00"/>', label);
        case 'AU':
            return flagFrame('<rect width="24" height="16" fill="#012169"/><rect width="10" height="7" fill="#012169"/><path d="M5 0v7M0 3.5h10" stroke="#FFF" stroke-width="1.8"/><path d="M5 0v7M0 3.5h10" stroke="#C8102E" stroke-width="1"/><circle cx="17.5" cy="5" r="1" fill="#FFF"/><circle cx="19" cy="11" r="1" fill="#FFF"/><circle cx="15" cy="12" r="1" fill="#FFF"/>', label);
        case 'BR':
            return flagFrame('<rect width="24" height="16" fill="#009C3B"/><polygon points="12,2 21,8 12,14 3,8" fill="#FFDF00"/><circle cx="12" cy="8" r="3" fill="#002776"/>', label);
        case 'ZA':
            return flagFrame('<rect width="24" height="8" fill="#E03C31"/><rect y="8" width="24" height="8" fill="#001489"/><path d="M0 0l10 8-10 8" fill="#111111"/><path d="M0 2l8 6-8 6M8 8h16" stroke="#007749" stroke-width="3" fill="none"/>', label);
        case 'NG':
            return flagFrame('<rect width="8" height="16" fill="#008751"/><rect x="8" width="8" height="16" fill="#FFFFFF"/><rect x="16" width="8" height="16" fill="#008751"/>', label);
        default:
            return `<span class="inline-flex items-center justify-center w-6 h-4 rounded-[3px] bg-base-200 ring-1 ring-base-content/15 font-mono text-[9px] font-bold text-base-content/75 shrink-0">${escapeAttr(code.slice(0, 2) || '??')}</span>`;
    }
}
function renderPlatformIconSvg(rawName) {
    const n = String(rawName || '').toLowerCase();
    if (n.includes('google')) {
        return '<span class="dash-mini-icon bg-[#4285F4]/12 text-[#2563eb] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.2 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C17 3.5 14.8 2.5 12.2 2.5 6.9 2.5 2.7 6.8 2.7 12s4.2 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6h-8.9z"/></svg></span>';
    }
    if (n.includes('linkedin')) {
        return '<span class="dash-mini-icon bg-[#0A66C2]/12 text-[#0A66C2] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2 2 0 1 0 5.25 7.5A2 2 0 1 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.37 8.22 13.48 9.25 13.02 9.97V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.43 11.09 17.07 12.12 17.07 13.63V19.5H20.44V13.02Z"/></svg></span>';
    }
    if (n.includes('facebook') || n.includes('meta')) {
        return '<span class="dash-mini-icon bg-[#1877F2]/12 text-[#1877F2] dark:text-[#60a5fa]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg></span>';
    }
    if (n.includes('instagram')) {
        return '<span class="dash-mini-icon bg-[#E1306C]/12 text-[#db2777] dark:text-[#f472b6]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></span>';
    }
    if (n.includes('whatsapp')) {
        return '<span class="dash-mini-icon bg-[#25D366]/15 text-[#15803d] dark:text-[#4ade80]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg></span>';
    }
    if (n.includes('youtube')) {
        return '<span class="dash-mini-icon bg-[#FF0000]/12 text-[#dc2626] dark:text-[#f87171]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.3 3.2-5.3 3.2z"/></svg></span>';
    }
    if (n === 'x' || n.includes('twitter') || n.includes('x /')) {
        return '<span class="dash-mini-icon bg-base-content/10 text-base-content" aria-hidden="true"><svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>';
    }
    if (n.includes('bing') || n.includes('duckduckgo') || n.includes('search')) {
        return '<span class="dash-mini-icon bg-[#0f766e]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>';
    }
    if (n.includes('direct')) {
        return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 0 0 18 14 14 0 0 0 0-18M3 12h18"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span>';
}
function renderBrowserIconSvg(rawName) {
    const n = String(rawName || '').toLowerCase();
    if (n.includes('chrome') || n.includes('chromium')) {
        return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M21 12h-9M6.7 6.2l4.4 7.6M11.1 20.8l4.4-7.6"/></svg></span>';
    }
    if (n.includes('safari')) {
        return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/></svg></span>';
    }
    if (n.includes('firefox')) {
        return '<span class="dash-mini-icon bg-[#ea580c]/12 text-[#c2410c] dark:text-[#fb923c]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 0 5 5c0-1.5-.8-2.8-2-3.5"/></svg></span>';
    }
    if (n.includes('edge')) {
        return '<span class="dash-mini-icon bg-[#0d9488]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><path d="M20.5 14a8.5 8.5 0 1 1-4.8-10.2A5 5 0 0 1 17 13H9.5"/></svg></span>';
    }
    if (n.includes('bot') || n.includes('curl') || n.includes('python') || n.includes('crawler')) {
        return '<span class="dash-mini-icon bg-error/12 text-error" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9 17h6"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 4 5.8 4 9s-1.5 6.3-4 9c-2.5-2.7-4-5.8-4-9s1.5-6.3 4-9z"/></svg></span>';
}
function renderOsIconSvg(rawName) {
    const n = String(rawName || '').toLowerCase();
    if (n.includes('windows')) {
        return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5l7.5-1v7H3v-6zm8.5-1.1L21 3v8.5h-9.5V4.4zM3 12.5h7.5v7L3 18.5v-6zm8.5 0H21V21l-9.5-1.4v-7.1z"/></svg></span>';
    }
    if (n.includes('mac') || n.includes('ios') || n.includes('apple')) {
        return '<span class="dash-mini-icon bg-base-content/10 text-base-content" aria-hidden="true"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.7-3.1-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4-.1 0-2.4-.9-2.4-3.4zM14.4 6.1c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z"/></svg></span>';
    }
    if (n.includes('android')) {
        return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round"><path d="M6 10a6 6 0 0 1 12 0v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6z"/><path d="M8.5 5L7 3M15.5 5L17 3M9.5 10h.01M14.5 10h.01"/></svg></span>';
    }
    if (n.includes('linux') || n.includes('ubuntu') || n.includes('server')) {
        return '<span class="dash-mini-icon bg-warning/15 text-warning" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg></span>';
}
function renderDeviceIconSvg(rawDevice) {
    const d = String(rawDevice || '').toLowerCase();
    if (d === 'mobile') {
        return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg></span>';
    }
    if (d === 'tablet') {
        return '<span class="dash-mini-icon bg-[#0d9488]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 17h.01"/></svg></span>';
    }
    if (d === 'bot') {
        return '<span class="dash-mini-icon bg-error/12 text-error" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9 17h6"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-[#233927]/12 text-[#233927] dark:bg-[#95eb4b]/15 dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg></span>';
}
function renderRouteIconSvg(rawPath) {
    const p = String(rawPath || '/').toLowerCase().replace(/^\/ar(?=\/|$)/, '') || '/';
    if (p === '/') {
        return '<span class="dash-mini-icon bg-[#95eb4b]/18 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v11a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg></span>';
    }
    if (p.startsWith('/services')) {
        return '<span class="dash-mini-icon bg-[#0f766e]/12 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>';
    }
    if (p.startsWith('/pricing')) {
        return '<span class="dash-mini-icon bg-warning/15 text-warning" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg></span>';
    }
    if (p.startsWith('/blog')) {
        return '<span class="dash-mini-icon bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg></span>';
    }
    if (p.startsWith('/contact')) {
        return '<span class="dash-mini-icon bg-[#95eb4b]/25 text-[#233927] dark:text-[#95eb4b]" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>';
    }
    return '<span class="dash-mini-icon bg-base-content/8 text-base-content/75" aria-hidden="true"><svg class="w-3.5 h-3.5 stroke-current fill-none" viewBox="0 0 24 24" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>';
}
function renderRiskMeterHtml(scoreRaw) {
    const score = Math.max(0, Math.min(100, Math.round(Number(scoreRaw || 0))));
    const filled = score === 0 ? 0 : Math.max(1, Math.min(5, Math.ceil(score / 20)));
    const segColor = score >= 65
        ? 'bg-error'
        : score >= 35
            ? 'bg-warning'
            : 'bg-[#233927] dark:bg-[#95eb4b]';
    let bars = '';
    for (let i = 1; i <= 5; i++) {
        bars += `<span class="w-1.5 h-2.5 rounded-[2px] ${i <= filled ? segColor : 'bg-base-content/12'}"></span>`;
    }
    return `<span class="inline-flex items-center gap-1.5" title="Risk score: ${score}/100"><span class="inline-flex items-center gap-0.5" aria-hidden="true">${bars}</span><span class="font-mono text-[11px] tabular-nums text-base-content/75">${score}</span></span>`;
}
//# sourceMappingURL=adminVisuals.js.map