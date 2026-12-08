import { DatabaseSync } from 'node:sqlite';
import type { DatabaseRow } from '../types/cms';
export declare function getDataDir(): string;
export declare function getUploadsDir(): string;
export declare function getDbPath(): string;
export declare function getDb(): DatabaseSync;
export declare function initDatabase(): DatabaseSync;
export declare function verifyDbHealthy(): boolean;
export declare function closeDb(): void;
export declare function resetDbForTesting(): void;
export declare function readString(row: DatabaseRow, key: string, fallback?: string): string;
export declare function readNullableString(row: DatabaseRow, key: string): string | null;
export declare function readNumber(row: DatabaseRow, key: string, fallback?: number): number;
export declare function readNullableNumber(row: DatabaseRow, key: string): number | null;
export declare function readEnum<T extends string>(row: DatabaseRow, key: string, allowed: readonly T[], fallback: T): T;
//# sourceMappingURL=database.d.ts.map