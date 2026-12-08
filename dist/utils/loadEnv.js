"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadDotEnv = loadDotEnv;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
/**
 * Lightweight, zero-dependency `.env` loader (read-only).
 * - Runs once at startup before reading `process.env`.
 * - Never overwrites variables already provided by the host environment
 *   (Heroku/Hostinger/Docker/E2E runners always take precedence).
 * - Skips cleanly when `.env` does not exist or when `SKIP_DOTENV=1`.
 */
function loadDotEnv(filePath = node_path_1.default.resolve(process.cwd(), '.env')) {
    if (process.env.SKIP_DOTENV === '1') {
        return;
    }
    let content;
    try {
        if (!node_fs_1.default.existsSync(filePath)) {
            return;
        }
        content = node_fs_1.default.readFileSync(filePath, 'utf8');
    }
    catch {
        return;
    }
    const lines = content.split(/\r?\n/);
    for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        if (!trimmed || trimmed.startsWith('#')) {
            continue;
        }
        const line = trimmed.startsWith('export ') ? trimmed.slice(7).trim() : trimmed;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) {
            continue;
        }
        const key = line.slice(0, eqIdx).trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
            continue;
        }
        if (process.env[key] !== undefined) {
            continue;
        }
        let value = line.slice(eqIdx + 1).trim();
        if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
            value = value
                .slice(1, -1)
                .replace(/\\n/g, '\n')
                .replace(/\\r/g, '\r')
                .replace(/\\t/g, '\t')
                .replace(/\\"/g, '"')
                .replace(/\\\\/g, '\\');
        }
        else if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
            value = value.slice(1, -1);
        }
        else {
            // Strip inline comment only when preceded by whitespace on unquoted values
            const commentIdx = value.search(/\s+#/);
            if (commentIdx !== -1) {
                value = value.slice(0, commentIdx).trim();
            }
        }
        process.env[key] = value;
    }
}
loadDotEnv();
//# sourceMappingURL=loadEnv.js.map