"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEAD_SHEET_HEADERS = exports.DEFAULT_GOOGLE_SHEET_TAB = void 0;
exports.encryptServiceAccountKey = encryptServiceAccountKey;
exports.decryptServiceAccountKey = decryptServiceAccountKey;
exports.parseGoogleSheetUrl = parseGoogleSheetUrl;
exports.validateAndExtractServiceAccountJson = validateAndExtractServiceAccountJson;
exports.resolveEnvServiceAccount = resolveEnvServiceAccount;
exports.resolveGoogleCredentials = resolveGoogleCredentials;
exports.isGoogleSheetSyncReady = isGoogleSheetSyncReady;
exports.clearGoogleSheetsCaches = clearGoogleSheetsCaches;
exports.testAndInitializeGoogleSheet = testAndInitializeGoogleSheet;
exports.syncLeadToGoogleSheet = syncLeadToGoogleSheet;
const node_crypto_1 = __importDefault(require("node:crypto"));
const database_1 = require("../db/database");
const cms_1 = require("../types/cms");
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const DEFAULT_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const DEFAULT_SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const SHEETS_TIMEOUT_MS = 8000;
exports.DEFAULT_GOOGLE_SHEET_TAB = 'Insource Leads';
exports.LEAD_SHEET_HEADERS = [
    'Reference ID',
    'Submitted At',
    'Status',
    'Locale',
    'Full Name',
    'Email',
    'Company',
    'Phone',
    'Focus Area',
    'Context / Volume',
    'Source Page',
    'Message',
    'Admin Notes',
    'Lead ID',
];
const LEAD_COLUMN_WIDTHS = [
    165, // A: Reference ID
    160, // B: Submitted At
    95, // C: Status
    70, // D: Locale
    165, // E: Full Name
    215, // F: Email
    175, // G: Company
    150, // H: Phone
    165, // I: Focus Area
    175, // J: Context / Volume
    140, // K: Source Page
    320, // L: Message
    240, // M: Admin Notes
    260, // N: Lead ID
];
function getOAuthTokenUrl() {
    return process.env.GOOGLE_OAUTH_TOKEN_URL?.trim() || DEFAULT_OAUTH_TOKEN_URL;
}
function getSheetsApiBase() {
    return (process.env.GOOGLE_SHEETS_API_BASE?.trim() || DEFAULT_SHEETS_API_BASE).replace(/\/+$/, '');
}
function deriveEncryptionKey() {
    return node_crypto_1.default
        .createHash('sha256')
        .update(`${(0, database_1.getPersistedSessionSecret)()}:google-sa-v1`, 'utf8')
        .digest();
}
function encryptServiceAccountKey(privateKeyPem) {
    const iv = node_crypto_1.default.randomBytes(12);
    const cipher = node_crypto_1.default.createCipheriv('aes-256-gcm', deriveEncryptionKey(), iv);
    const ciphertext = Buffer.concat([cipher.update(privateKeyPem, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `v1:${iv.toString('hex')}:${authTag.toString('hex')}:${ciphertext.toString('hex')}`;
}
function decryptServiceAccountKey(encoded) {
    if (!encoded || !encoded.startsWith('v1:')) {
        return null;
    }
    const parts = encoded.split(':');
    if (parts.length !== 4) {
        return null;
    }
    try {
        const iv = Buffer.from(parts[1], 'hex');
        const authTag = Buffer.from(parts[2], 'hex');
        const ciphertext = Buffer.from(parts[3], 'hex');
        const decipher = node_crypto_1.default.createDecipheriv('aes-256-gcm', deriveEncryptionKey(), iv);
        decipher.setAuthTag(authTag);
        const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
        return plaintext.toString('utf8');
    }
    catch {
        return null;
    }
}
function parseGoogleSheetUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) {
        return { spreadsheetId: '', gid: null, canonicalUrl: '' };
    }
    // Raw spreadsheet ID directly pasted
    if (/^[a-zA-Z0-9-_]{20,120}$/.test(trimmed)) {
        return {
            spreadsheetId: trimmed,
            gid: null,
            canonicalUrl: `https://docs.google.com/spreadsheets/d/${trimmed}/edit`,
        };
    }
    let parsed;
    try {
        parsed = new URL(trimmed);
    }
    catch {
        throw new cms_1.AppError(400, 'Paste a valid Google Sheets link (e.g. https://docs.google.com/spreadsheets/d/.../edit) or Spreadsheet ID.', 'INVALID_GOOGLE_SHEET_URL');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new cms_1.AppError(400, 'Google Sheet link must use https://.', 'INVALID_GOOGLE_SHEET_URL');
    }
    const host = parsed.hostname.toLowerCase();
    if (host !== 'docs.google.com' && !host.endsWith('.google.com')) {
        throw new cms_1.AppError(400, 'Link does not appear to be a Google Sheets URL (expected docs.google.com/spreadsheets/d/...).', 'INVALID_GOOGLE_SHEET_URL');
    }
    const idMatch = parsed.pathname.match(/\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9-_]{15,120})/);
    if (!idMatch?.[1]) {
        throw new cms_1.AppError(400, 'Could not find a Google Spreadsheet ID in that link. Copy the URL directly from your browser address bar while viewing the Sheet.', 'INVALID_GOOGLE_SHEET_URL');
    }
    const spreadsheetId = idMatch[1];
    let gid = null;
    const hashGid = parsed.hash.match(/gid=(\d+)/);
    const queryGid = parsed.searchParams.get('gid');
    const rawGid = hashGid?.[1] ?? queryGid;
    if (rawGid && /^\d+$/.test(rawGid)) {
        const num = Number(rawGid);
        if (Number.isSafeInteger(num) && num >= 0) {
            gid = num;
        }
    }
    const canonicalUrl = gid !== null
        ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit#gid=${gid}`
        : `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
    return { spreadsheetId, gid, canonicalUrl };
}
function validateAndExtractServiceAccountJson(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
        throw new cms_1.AppError(400, 'Service Account JSON cannot be empty.', 'INVALID_SERVICE_ACCOUNT');
    }
    let jsonText = trimmed;
    if (!jsonText.startsWith('{')) {
        try {
            const decoded = Buffer.from(trimmed, 'base64').toString('utf8').trim();
            if (decoded.startsWith('{')) {
                jsonText = decoded;
            }
        }
        catch {
            // Keep original text and fail JSON parse below
        }
    }
    let parsed;
    try {
        parsed = JSON.parse(jsonText);
    }
    catch {
        throw new cms_1.AppError(400, 'Invalid Service Account JSON. Download the JSON key file from Google Cloud Console and load or paste the full JSON.', 'INVALID_SERVICE_ACCOUNT');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new cms_1.AppError(400, 'Service Account JSON must be a JSON object.', 'INVALID_SERVICE_ACCOUNT');
    }
    const obj = parsed;
    const clientEmail = typeof obj.client_email === 'string' ? obj.client_email.trim() : '';
    const rawPrivateKey = typeof obj.private_key === 'string' ? obj.private_key : '';
    const privateKey = rawPrivateKey.replace(/\\n/g, '\n').trim();
    if (!clientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
        throw new cms_1.AppError(400, 'Service Account JSON is missing a valid "client_email" field.', 'INVALID_SERVICE_ACCOUNT');
    }
    if (!privateKey || !privateKey.includes('PRIVATE KEY')) {
        throw new cms_1.AppError(400, 'Service Account JSON is missing a valid PEM "private_key" field.', 'INVALID_SERVICE_ACCOUNT');
    }
    // Verify the PEM private key is cryptographically parseable before saving
    try {
        node_crypto_1.default.createPrivateKey(privateKey);
    }
    catch {
        throw new cms_1.AppError(400, 'The "private_key" inside the Service Account JSON could not be parsed. Ensure the entire key was copied intact.', 'INVALID_SERVICE_ACCOUNT');
    }
    return { clientEmail, privateKey };
}
function resolveEnvServiceAccount() {
    const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
    if (rawJson) {
        try {
            const extracted = validateAndExtractServiceAccountJson(rawJson);
            return { ...extracted, source: 'env' };
        }
        catch (err) {
            console.error('[google-sheets] Ignoring invalid GOOGLE_SERVICE_ACCOUNT_JSON env var:', err);
        }
    }
    const envEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
    const envKeyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
    if (envEmail && envKeyRaw) {
        const privateKey = envKeyRaw.replace(/\\n/g, '\n').trim();
        try {
            node_crypto_1.default.createPrivateKey(privateKey);
            return { clientEmail: envEmail, privateKey, source: 'env' };
        }
        catch (err) {
            console.error('[google-sheets] Ignoring invalid GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY env var:', err);
        }
    }
    return null;
}
function resolveGoogleCredentials(settings) {
    const envCreds = resolveEnvServiceAccount();
    if (envCreds) {
        return envCreds;
    }
    const dbEmail = settings.googleSaEmail?.trim() || '';
    const dbKey = settings.googleSaPrivateKeyEnc
        ? decryptServiceAccountKey(settings.googleSaPrivateKeyEnc)
        : null;
    if (dbEmail && dbKey) {
        return { clientEmail: dbEmail, privateKey: dbKey, source: 'db' };
    }
    return null;
}
function isGoogleSheetSyncReady(settings) {
    return Boolean(settings.googleSheetId?.trim() && resolveGoogleCredentials(settings));
}
// In-memory OAuth2 token cache & header-checked cache
let cachedAccessToken = null;
const initializedHeaderTabs = new Set();
function clearGoogleSheetsCaches() {
    cachedAccessToken = null;
    initializedHeaderTabs.clear();
}
function base64UrlEncode(input) {
    return Buffer.from(input).toString('base64url');
}
function createSignedServiceAccountJwt(creds, tokenUrl) {
    const nowSec = Math.floor(Date.now() / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64UrlEncode(JSON.stringify({
        iss: creds.clientEmail,
        scope: SHEETS_SCOPE,
        aud: tokenUrl,
        exp: nowSec + 3600,
        iat: nowSec,
    }));
    const signingInput = `${header}.${payload}`;
    const signer = node_crypto_1.default.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const signature = signer.sign(creds.privateKey, 'base64url');
    return `${signingInput}.${signature}`;
}
async function getGoogleAccessToken(creds) {
    const tokenUrl = getOAuthTokenUrl();
    const now = Date.now();
    if (cachedAccessToken &&
        cachedAccessToken.email === creds.clientEmail &&
        cachedAccessToken.tokenUrl === tokenUrl &&
        cachedAccessToken.expiresAtMs > now + 60_000) {
        return cachedAccessToken.token;
    }
    const assertion = createSignedServiceAccountJwt(creds, tokenUrl);
    const formBody = new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
    }).toString();
    const res = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!res.ok) {
        let errDetail = '';
        try {
            const errJson = (await res.json());
            errDetail = errJson.error_description || errJson.error || '';
        }
        catch {
            errDetail = (await res.text().catch(() => '')).slice(0, 140);
        }
        throw new cms_1.AppError(res.status >= 400 && res.status < 600 ? res.status : 502, `Google authentication failed (${res.status})${errDetail ? `: ${errDetail}` : ''}. Verify your Service Account key.`, 'GOOGLE_AUTH_FAILED');
    }
    const data = (await res.json());
    if (!data.access_token) {
        throw new cms_1.AppError(502, 'Google OAuth response did not include an access_token.', 'GOOGLE_AUTH_FAILED');
    }
    const ttlSec = Math.max(120, Number(data.expires_in || 3600) - 300);
    cachedAccessToken = {
        email: creds.clientEmail,
        tokenUrl,
        token: data.access_token,
        expiresAtMs: now + ttlSec * 1000,
    };
    return data.access_token;
}
function quoteTabName(tabName) {
    return `'${tabName.replace(/'/g, "''")}'`;
}
function formatGoogleApiError(status, bodyText, serviceAccountEmail) {
    let apiMessage = '';
    try {
        const parsed = JSON.parse(bodyText);
        apiMessage = parsed.error?.message || '';
    }
    catch {
        apiMessage = bodyText.replace(/\s+/g, ' ').trim().slice(0, 140);
    }
    if (status === 403) {
        return `Permission denied: Open your Google Sheet -> Share -> add ${serviceAccountEmail} as Editor.`;
    }
    if (status === 404) {
        return `Google Sheet not found: Verify the link and make sure it is shared with ${serviceAccountEmail}.`;
    }
    return `Google Sheets HTTP ${status}${apiMessage ? `: ${apiMessage}` : ''}`.slice(0, 240);
}
async function resolveSpreadsheetMeta(spreadsheetId, preferredTab, accessToken, serviceAccountEmail) {
    const apiBase = getSheetsApiBase();
    const metaUrl = `${apiBase}/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets(properties(sheetId,title))`;
    const res = await fetch(metaUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new cms_1.AppError(res.status, formatGoogleApiError(res.status, text, serviceAccountEmail), 'GOOGLE_SHEETS_ERROR');
    }
    const json = (await res.json());
    const title = json.properties?.title?.trim() || 'Google Sheet';
    const sheets = (json.sheets || [])
        .map((s) => ({
        sheetId: typeof s.properties?.sheetId === 'number' ? s.properties.sheetId : 0,
        title: s.properties?.title?.trim() || '',
    }))
        .filter((s) => s.title.length > 0);
    // Always stick strictly to the user-specified tab name or system default ('Insource Leads')
    const wantedTab = preferredTab.trim() || exports.DEFAULT_GOOGLE_SHEET_TAB;
    const exact = sheets.find((s) => s.title.toLowerCase() === wantedTab.toLowerCase());
    if (exact) {
        return { title, tabName: exact.title, sheetId: exact.sheetId };
    }
    // Auto-create the dedicated tab inside the spreadsheet
    const createRes = await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            requests: [{ addSheet: { properties: { title: wantedTab } } }],
        }),
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!createRes.ok) {
        const text = await createRes.text().catch(() => '');
        throw new cms_1.AppError(createRes.status, formatGoogleApiError(createRes.status, text, serviceAccountEmail), 'GOOGLE_SHEETS_ERROR');
    }
    const createJson = (await createRes.json().catch(() => ({})));
    const added = createJson.replies?.[0]?.addSheet?.properties;
    return {
        title,
        tabName: added?.title || wantedTab,
        sheetId: typeof added?.sheetId === 'number' ? added.sheetId : 0,
    };
}
function buildPlainDataCellFormat() {
    return {
        backgroundColor: { red: 1, green: 1, blue: 1 },
        verticalAlignment: 'MIDDLE',
        wrapStrategy: 'WRAP',
        textFormat: {
            bold: false,
            italic: false,
            fontSize: 10,
            foregroundColor: { red: 0.11, green: 0.15, blue: 0.125 },
        },
    };
}
async function applyHeaderAndSheetLayout(spreadsheetId, sheetId, accessToken) {
    const apiBase = getSheetsApiBase();
    const columnWidthRequests = LEAD_COLUMN_WIDTHS.map((pixelSize, colIdx) => ({
        updateDimensionProperties: {
            range: {
                sheetId,
                dimension: 'COLUMNS',
                startIndex: colIdx,
                endIndex: colIdx + 1,
            },
            properties: { pixelSize },
            fields: 'pixelSize',
        },
    }));
    try {
        await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                requests: [
                    // Freeze only row 1
                    {
                        updateSheetProperties: {
                            properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
                            fields: 'gridProperties.frozenRowCount',
                        },
                    },
                    // Comfortable header row height (36px)
                    {
                        updateDimensionProperties: {
                            range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
                            properties: { pixelSize: 36 },
                            fields: 'pixelSize',
                        },
                    },
                    // Header-only styling on row 1 (A1:N1)
                    {
                        repeatCell: {
                            range: {
                                sheetId,
                                startRowIndex: 0,
                                endRowIndex: 1,
                                startColumnIndex: 0,
                                endColumnIndex: exports.LEAD_SHEET_HEADERS.length,
                            },
                            cell: {
                                userEnteredFormat: {
                                    backgroundColor: { red: 0.137, green: 0.224, blue: 0.153 },
                                    verticalAlignment: 'MIDDLE',
                                    horizontalAlignment: 'LEFT',
                                    wrapStrategy: 'CLIP',
                                    textFormat: {
                                        bold: true,
                                        fontSize: 10,
                                        foregroundColor: { red: 1, green: 1, blue: 1 },
                                    },
                                },
                            },
                            fields: 'userEnteredFormat(backgroundColor,verticalAlignment,horizontalAlignment,wrapStrategy,textFormat)',
                        },
                    },
                    // Explicit plain white formatting on data rows (2..1000) so header style NEVER leaks down
                    {
                        repeatCell: {
                            range: {
                                sheetId,
                                startRowIndex: 1,
                                endRowIndex: 1000,
                                startColumnIndex: 0,
                                endColumnIndex: exports.LEAD_SHEET_HEADERS.length,
                            },
                            cell: {
                                userEnteredFormat: buildPlainDataCellFormat(),
                            },
                            fields: 'userEnteredFormat(backgroundColor,verticalAlignment,wrapStrategy,textFormat)',
                        },
                    },
                    ...columnWidthRequests,
                ],
            }),
            signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
        });
    }
    catch {
        // Non-critical styling failure — data is already written cleanly
    }
}
async function formatSingleDataRowPlain(spreadsheetId, sheetId, rowNumber1Indexed, accessToken) {
    if (rowNumber1Indexed < 2)
        return;
    const apiBase = getSheetsApiBase();
    try {
        await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                requests: [
                    {
                        repeatCell: {
                            range: {
                                sheetId,
                                startRowIndex: rowNumber1Indexed - 1,
                                endRowIndex: rowNumber1Indexed,
                                startColumnIndex: 0,
                                endColumnIndex: exports.LEAD_SHEET_HEADERS.length,
                            },
                            cell: {
                                userEnteredFormat: buildPlainDataCellFormat(),
                            },
                            fields: 'userEnteredFormat(backgroundColor,verticalAlignment,wrapStrategy,textFormat)',
                        },
                    },
                ],
            }),
            signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
        });
    }
    catch {
        // Best-effort plain data row styling
    }
}
async function ensureSheetHeaderRow(spreadsheetId, tabName, sheetId, accessToken, serviceAccountEmail, forceCheck = false) {
    const cacheKey = `${spreadsheetId}::${tabName}`;
    if (!forceCheck && initializedHeaderTabs.has(cacheKey)) {
        return false;
    }
    const apiBase = getSheetsApiBase();
    const headerRange = `${quoteTabName(tabName)}!A1:N1`;
    const readRes = await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!readRes.ok) {
        const text = await readRes.text().catch(() => '');
        throw new cms_1.AppError(readRes.status, formatGoogleApiError(readRes.status, text, serviceAccountEmail), 'GOOGLE_SHEETS_ERROR');
    }
    const readJson = (await readRes.json());
    const firstRow = readJson.values?.[0] ?? [];
    const headersMatchExactly = firstRow.length >= exports.LEAD_SHEET_HEADERS.length &&
        exports.LEAD_SHEET_HEADERS.every((h, idx) => String(firstRow[idx] ?? '').trim() === h);
    if (headersMatchExactly) {
        if (forceCheck) {
            await applyHeaderAndSheetLayout(spreadsheetId, sheetId, accessToken);
        }
        initializedHeaderTabs.add(cacheKey);
        return false;
    }
    const writeRes = await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [[...exports.LEAD_SHEET_HEADERS]] }),
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!writeRes.ok) {
        const text = await writeRes.text().catch(() => '');
        throw new cms_1.AppError(writeRes.status, formatGoogleApiError(writeRes.status, text, serviceAccountEmail), 'GOOGLE_SHEETS_ERROR');
    }
    await applyHeaderAndSheetLayout(spreadsheetId, sheetId, accessToken);
    initializedHeaderTabs.add(cacheKey);
    return true;
}
function formatReadableTimestamp(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
        return iso || '';
    }
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const min = String(d.getUTCMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min} UTC`;
}
function buildLeadSheetRow(lead) {
    return [
        lead.referenceId,
        formatReadableTimestamp(lead.createdAt),
        lead.status,
        lead.locale.toUpperCase(),
        lead.fullName,
        lead.email,
        lead.company,
        lead.phone,
        lead.focusArea,
        lead.monthlyVolume,
        lead.sourcePage,
        lead.message,
        lead.adminNotes,
        lead.id,
    ];
}
async function scanLeadColumnA(spreadsheetId, tabName, referenceId, accessToken, serviceAccountEmail) {
    const apiBase = getSheetsApiBase();
    const colRange = `${quoteTabName(tabName)}!A2:A`;
    const res = await fetch(`${apiBase}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(colRange)}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new cms_1.AppError(res.status, formatGoogleApiError(res.status, text, serviceAccountEmail), 'GOOGLE_SHEETS_ERROR');
    }
    const data = (await res.json());
    const rows = data.values ?? [];
    let existingRowNum = null;
    let lastNonEmptyIdx = -1;
    for (let i = 0; i < rows.length; i++) {
        const cell = String(rows[i]?.[0] ?? '').trim();
        if (cell.length > 0) {
            lastNonEmptyIdx = i;
            if (cell === referenceId) {
                existingRowNum = i + 2; // 1-indexed sheet row (row 1 is headers)
            }
        }
    }
    return {
        existingRowNum,
        nextEmptyRowNum: lastNonEmptyIdx + 3, // row 2 when empty (lastNonEmptyIdx = -1)
    };
}
async function testAndInitializeGoogleSheet(settings) {
    const started = Date.now();
    const creds = resolveGoogleCredentials(settings);
    if (!creds) {
        throw new cms_1.AppError(400, 'Google Service Account credentials are not configured yet. Load or paste your Service Account JSON key first (or set GOOGLE_SERVICE_ACCOUNT_JSON).', 'GOOGLE_SA_NOT_CONFIGURED');
    }
    if (!settings.googleSheetId?.trim()) {
        throw new cms_1.AppError(400, 'Paste and save your Google Sheet link first before testing.', 'GOOGLE_SHEET_NOT_CONFIGURED');
    }
    try {
        const token = await getGoogleAccessToken(creds);
        const meta = await resolveSpreadsheetMeta(settings.googleSheetId, settings.googleSheetTab, token, creds.clientEmail);
        const headersInitialized = await ensureSheetHeaderRow(settings.googleSheetId, meta.tabName, meta.sheetId, token, creds.clientEmail, true);
        return {
            ok: true,
            statusCode: 200,
            latencyMs: Date.now() - started,
            spreadsheetTitle: meta.title,
            tabName: meta.tabName,
            headersInitialized,
            error: null,
        };
    }
    catch (err) {
        const latencyMs = Date.now() - started;
        const statusCode = err instanceof cms_1.AppError ? err.statusCode : null;
        const message = err instanceof Error ? err.message : String(err);
        return {
            ok: false,
            statusCode,
            latencyMs,
            spreadsheetTitle: null,
            tabName: null,
            headersInitialized: false,
            error: message.slice(0, 240),
        };
    }
}
async function syncLeadToGoogleSheet(lead, settings, _options = {}) {
    const creds = resolveGoogleCredentials(settings);
    if (!creds || !settings.googleSheetId?.trim()) {
        return {
            ok: false,
            statusCode: null,
            action: 'failed',
            spreadsheetTitle: null,
            tabName: null,
            error: 'Google Sheet sync is not configured.',
        };
    }
    try {
        const token = await getGoogleAccessToken(creds);
        const meta = await resolveSpreadsheetMeta(settings.googleSheetId, settings.googleSheetTab, token, creds.clientEmail);
        await ensureSheetHeaderRow(settings.googleSheetId, meta.tabName, meta.sheetId, token, creds.clientEmail, false);
        const apiBase = getSheetsApiBase();
        const rowValues = buildLeadSheetRow(lead);
        // Always determine exact row from Column A so columns A:N NEVER shift right and duplicates never occur
        const { existingRowNum, nextEmptyRowNum } = await scanLeadColumnA(settings.googleSheetId, meta.tabName, lead.referenceId, token, creds.clientEmail);
        const targetRowNum = existingRowNum !== null ? existingRowNum : nextEmptyRowNum;
        const action = existingRowNum !== null ? 'updated' : 'appended';
        const targetRange = `${quoteTabName(meta.tabName)}!A${targetRowNum}:N${targetRowNum}`;
        const putRes = await fetch(`${apiBase}/${encodeURIComponent(settings.googleSheetId)}/values/${encodeURIComponent(targetRange)}?valueInputOption=RAW`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ values: [rowValues] }),
            signal: AbortSignal.timeout(SHEETS_TIMEOUT_MS),
        });
        if (putRes.ok) {
            await formatSingleDataRowPlain(settings.googleSheetId, meta.sheetId, targetRowNum, token);
            return {
                ok: true,
                statusCode: putRes.status,
                action,
                spreadsheetTitle: meta.title,
                tabName: meta.tabName,
                error: null,
            };
        }
        const errText = await putRes.text().catch(() => '');
        return {
            ok: false,
            statusCode: putRes.status,
            action: 'failed',
            spreadsheetTitle: meta.title,
            tabName: meta.tabName,
            error: formatGoogleApiError(putRes.status, errText, creds.clientEmail),
        };
    }
    catch (err) {
        const statusCode = err instanceof cms_1.AppError ? err.statusCode : null;
        const msg = err instanceof Error ? err.message : String(err);
        return {
            ok: false,
            statusCode,
            action: 'failed',
            spreadsheetTitle: null,
            tabName: null,
            error: msg.slice(0, 240) || 'Google Sheets sync failed',
        };
    }
}
//# sourceMappingURL=googleSheetsService.js.map