"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseCookies = parseCookies;
exports.cookieParserMiddleware = cookieParserMiddleware;
function parseCookies(cookieHeader) {
    const result = {};
    if (!cookieHeader || cookieHeader.trim().length === 0) {
        return result;
    }
    const pairs = cookieHeader.split(';');
    for (const pair of pairs) {
        const eqIdx = pair.indexOf('=');
        if (eqIdx <= 0) {
            continue;
        }
        const rawName = pair.slice(0, eqIdx).trim();
        const rawVal = pair.slice(eqIdx + 1).trim();
        if (!rawName) {
            continue;
        }
        try {
            result[rawName] = decodeURIComponent(rawVal);
        }
        catch {
            result[rawName] = rawVal;
        }
    }
    return result;
}
function cookieParserMiddleware(req, _res, next) {
    req.cookies = parseCookies(req.headers.cookie);
    next();
}
//# sourceMappingURL=cookies.js.map