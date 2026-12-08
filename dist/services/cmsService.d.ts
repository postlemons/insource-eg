import type { CmsOverrideRecord, CmsSectionDto, CmsSectionKey, Locale } from '../types/cms';
import type { UiDictionary } from '../types/i18n';
export declare function isValidSectionKey(key: string): key is CmsSectionKey;
export declare function getAllOverrides(): CmsOverrideRecord[];
export declare function getEditableSections(): CmsSectionDto[];
export declare function saveSectionOverride(sectionKey: string, enRaw: unknown, arRaw: unknown): CmsSectionDto;
export declare function resetSectionOverride(sectionKey: string): CmsSectionDto;
export declare function getEffectiveUi(locale: Locale): UiDictionary;
//# sourceMappingURL=cmsService.d.ts.map