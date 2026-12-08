import type { CmsOverrideRecord, CmsSectionDto, CmsSectionKey, Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
export declare function isValidSectionKey(key: string): key is CmsSectionKey;
export declare function getAllOverrides(): Promise<CmsOverrideRecord[]>;
export declare function getEditableSections(): Promise<CmsSectionDto[]>;
export declare function saveSectionOverride(sectionKey: string, enRaw: unknown, arRaw: unknown): Promise<CmsSectionDto>;
export declare function resetSectionOverride(sectionKey: string): Promise<CmsSectionDto>;
export declare function getEffectiveUi(locale: Locale): Promise<UiDictionary>;
//# sourceMappingURL=cmsService.d.ts.map