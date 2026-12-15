export interface SectorFeatureConfig {
    bgGrad: string;
    lightGrad: string;
    darkGlow: string;
    darkAccent: string;
    darkBorder: string;
    badge: string;
    nodeLabel: string;
    iconSvg: string;
    illustrationHtml: string;
}
export declare const sectorFeatureMap: Record<string, SectorFeatureConfig>;
export declare function getSectorFeature(slug: string, fallbackIndex?: number): SectorFeatureConfig;
export declare const getSectorFeatureConfig: typeof getSectorFeature;
//# sourceMappingURL=industryCards.d.ts.map