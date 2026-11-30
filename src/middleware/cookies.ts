import type { NextFunction, Request, Response } from 'express';

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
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
    } catch {
      result[rawName] = rawVal;
    }
  }

  return result;
}

export function cookieParserMiddleware(req: Request, _res: Response, next: NextFunction): void {
  req.cookies = parseCookies(req.headers.cookie);
  next();
}
