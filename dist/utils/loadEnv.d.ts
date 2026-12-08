/**
 * Lightweight, zero-dependency `.env` loader (read-only).
 * - Runs once at startup before reading `process.env`.
 * - Never overwrites variables already provided by the host environment
 *   (Heroku/Hostinger/Docker/E2E runners always take precedence).
 * - Skips cleanly when `.env` does not exist or when `SKIP_DOTENV=1`.
 */
export declare function loadDotEnv(filePath?: string): void;
//# sourceMappingURL=loadEnv.d.ts.map