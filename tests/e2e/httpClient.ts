import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';

export interface HttpResponse {
  status: number;
  headers: http.IncomingHttpHeaders;
  text: string;
  buffer: Buffer;
  json<T = any>(): T;
}

export interface HttpRequestOptions {
  headers?: Record<string, string>;
  body?: string | Buffer;
  timeoutMs?: number;
}

export interface MultipartFilePart {
  fieldName: string;
  filename: string;
  contentType: string;
  data: Buffer;
}

export class HttpClient {
  private baseUrl: string;
  private cookies = new Map<string, string>();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  public clearCookies(): void {
    this.cookies.clear();
  }

  public getCookie(name: string): string | undefined {
    return this.cookies.get(name);
  }

  public setCookie(name: string, value: string): void {
    this.cookies.set(name, value);
  }

  private storeCookiesFromHeaders(setCookieHeader: string[] | undefined): void {
    if (!setCookieHeader || !Array.isArray(setCookieHeader)) return;
    for (const raw of setCookieHeader) {
      const segments = raw.split(';').map((s) => s.trim());
      const first = segments[0];
      if (!first) continue;
      const eqIdx = first.indexOf('=');
      if (eqIdx <= 0) continue;
      const name = first.slice(0, eqIdx).trim();
      const value = first.slice(eqIdx + 1).trim();

      let shouldDelete = value === '';
      for (let i = 1; i < segments.length; i++) {
        const attr = segments[i]!.toLowerCase();
        if (attr === 'max-age=0' || attr.startsWith('max-age=-') || attr.includes('01 jan 1970')) {
          shouldDelete = true;
          break;
        }
      }
      if (shouldDelete) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }
  }

  private buildCookieHeader(): string {
    const pairs: string[] = [];
    for (const [k, v] of this.cookies.entries()) {
      pairs.push(`${k}=${v}`);
    }
    return pairs.join('; ');
  }

  public async request(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    pathOrUrl: string,
    options: HttpRequestOptions = {}
  ): Promise<HttpResponse> {
    const target =
      pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')
        ? new URL(pathOrUrl)
        : new URL(pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`, `${this.baseUrl}/`);

    const isHttps = target.protocol === 'https:';
    const transport = isHttps ? https : http;

    const headers: Record<string, string> = { ...(options.headers || {}) };
    const hasExplicitCookie = Object.keys(headers).some((k) => k.toLowerCase() === 'cookie');
    if (!hasExplicitCookie && this.cookies.size > 0) {
      headers['Cookie'] = this.buildCookieHeader();
    }

    let bodyBuf: Buffer | undefined;
    if (options.body !== undefined) {
      bodyBuf = Buffer.isBuffer(options.body) ? options.body : Buffer.from(options.body, 'utf8');
      const hasContentLength = Object.keys(headers).some((k) => k.toLowerCase() === 'content-length');
      if (!hasContentLength) {
        headers['Content-Length'] = String(bodyBuf.length);
      }
    }

    const timeoutMs = options.timeoutMs ?? 15000;

    return new Promise<HttpResponse>((resolve, reject) => {
      const req = transport.request(
        {
          protocol: target.protocol,
          hostname: target.hostname,
          port: target.port || (isHttps ? 443 : 80),
          path: `${target.pathname}${target.search}`,
          method,
          headers,
        },
        (res) => {
          this.storeCookiesFromHeaders(res.headers['set-cookie']);
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => {
            const buffer = Buffer.concat(chunks);
            const text = buffer.toString('utf8');
            resolve({
              status: res.statusCode ?? 0,
              headers: res.headers,
              text,
              buffer,
              json<T = any>(): T {
                try {
                  return JSON.parse(text) as T;
                } catch (err: any) {
                  throw new Error(
                    `Failed to parse JSON from ${method} ${target.pathname} (HTTP ${res.statusCode}): ${text.slice(0, 240)}`
                  );
                }
              },
            });
          });
        }
      );

      req.setTimeout(timeoutMs, () => {
        req.destroy(new Error(`HTTP request timed out after ${timeoutMs}ms: ${method} ${target.href}`));
      });
      req.on('error', reject);

      if (bodyBuf) {
        req.write(bodyBuf);
      }
      req.end();
    });
  }

  public get(pathOrUrl: string, headers?: Record<string, string>): Promise<HttpResponse> {
    return this.request('GET', pathOrUrl, { headers });
  }

  public delete(pathOrUrl: string, headers?: Record<string, string>): Promise<HttpResponse> {
    return this.request('DELETE', pathOrUrl, { headers });
  }

  public postJson(pathOrUrl: string, body: unknown, headers?: Record<string, string>): Promise<HttpResponse> {
    return this.request('POST', pathOrUrl, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        ...(headers || {}),
      },
      body: JSON.stringify(body),
    });
  }

  public putJson(pathOrUrl: string, body: unknown, headers?: Record<string, string>): Promise<HttpResponse> {
    return this.request('PUT', pathOrUrl, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        ...(headers || {}),
      },
      body: JSON.stringify(body),
    });
  }

  public patchJson(pathOrUrl: string, body: unknown, headers?: Record<string, string>): Promise<HttpResponse> {
    return this.request('PATCH', pathOrUrl, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        ...(headers || {}),
      },
      body: JSON.stringify(body),
    });
  }

  public postForm(
    pathOrUrl: string,
    fields: Record<string, string>,
    headers?: Record<string, string>
  ): Promise<HttpResponse> {
    const encoded = new URLSearchParams(fields).toString();
    return this.request('POST', pathOrUrl, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(headers || {}),
      },
      body: encoded,
    });
  }

  public postMultipart(
    pathOrUrl: string,
    payload: { fields?: Record<string, string>; files?: MultipartFilePart[] },
    headers?: Record<string, string>
  ): Promise<HttpResponse> {
    const boundary = `----InsourceE2E${crypto.randomBytes(12).toString('hex')}`;
    const parts: Buffer[] = [];

    for (const [key, val] of Object.entries(payload.fields || {})) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${val}\r\n`,
          'utf8'
        )
      );
    }

    for (const file of payload.files || []) {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${file.fieldName}"; filename="${file.filename}"\r\nContent-Type: ${file.contentType}\r\n\r\n`,
          'utf8'
        )
      );
      parts.push(file.data);
      parts.push(Buffer.from('\r\n', 'utf8'));
    }

    parts.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));
    const body = Buffer.concat(parts);

    return this.request('POST', pathOrUrl, {
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        ...(headers || {}),
      },
      body,
    });
  }
}
