/**
 * Crisp inline SVG micro-visuals for the Insource Admin Dashboard:
 * - Country flags (renders cleanly on Windows, macOS, Linux & mobile)
 * - Platform & referrer brand icons
 * - Browser, OS & device icons
 * - Route category icons
 * - 5-segment risk micro-meters
 */
export declare function renderCountryFlagSvg(rawCode: string, countryName?: string): string;
export declare function renderPlatformIconSvg(rawName: string): string;
export declare function renderBrowserIconSvg(rawName: string): string;
export declare function renderOsIconSvg(rawName: string): string;
export declare function renderDeviceIconSvg(rawDevice: string): string;
export declare function renderRouteIconSvg(rawPath: string): string;
export declare function renderRiskMeterHtml(scoreRaw: number): string;
//# sourceMappingURL=adminVisuals.d.ts.map