import { spawn, ChildProcess } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { CapturedBrowserError } from './types';

export interface ViewportOptions {
  width: number;
  height: number;
  deviceScaleFactor?: number;
  mobile?: boolean;
}

export class CDPPage {
  private ws: WebSocket;
  private id = 1;
  private initialized = false;
  private baseOrigin: string | null = null;
  private errors: CapturedBrowserError[] = [];
  private requestMap = new Map<string, { url: string; resourceType: string }>();
  private messageHandlers = new Map<number, { resolve: (val: any) => void; reject: (err: any) => void }>();
  private eventWaiters = new Map<
    string,
    Array<{ resolve: (params: any) => void; reject: (err: Error) => void; timer: NodeJS.Timeout }>
  >();

  constructor(ws: WebSocket) {
    this.ws = ws;
    this.ws.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data.toString());
        if (msg.id && this.messageHandlers.has(msg.id)) {
          const handler = this.messageHandlers.get(msg.id)!;
          this.messageHandlers.delete(msg.id);
          if (msg.error) {
            handler.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          } else {
            handler.resolve(msg.result);
          }
          return;
        }

        if (!msg.id && msg.method) {
          this.handleCdpEvent(msg.method, msg.params || {});
        }
      } catch (err) {
        console.error('CDP message parsing error:', err);
      }
    });
  }

  private handleCdpEvent(method: string, params: Record<string, any>): void {
    const waiters = this.eventWaiters.get(method);
    if (waiters && waiters.length > 0) {
      this.eventWaiters.delete(method);
      for (const w of waiters) {
        clearTimeout(w.timer);
        w.resolve(params);
      }
    }

    const nowIso = new Date().toISOString();

    if (method === 'Network.requestWillBeSent') {
      if (this.requestMap.size > 2000) {
        this.requestMap.clear();
      }
      if (params.requestId) {
        this.requestMap.set(params.requestId, {
          url: params.request?.url ?? '',
          resourceType: params.type ?? 'Other',
        });
      }
      return;
    }

    if (method === 'Runtime.exceptionThrown') {
      const details = params.exceptionDetails;
      const exc = details?.exception;
      let msgText = exc?.description || details?.text || 'Uncaught runtime exception';
      if (msgText === 'Object' && Array.isArray(exc?.preview?.properties)) {
        msgText =
          'Object{' +
          exc.preview.properties
            .map((p: any) => `${p.name}:${p.value ?? p.type}`)
            .join(', ') +
          '}';
      }
      if (details?.stackTrace?.callFrames?.[0]) {
        const f = details.stackTrace.callFrames[0];
        msgText += ` (${f.url || ''}:${f.lineNumber})`;
      }
      this.errors.push({
        source: 'runtime.exception',
        message: msgText,
        url: details?.url,
        timestamp: nowIso,
      });
      return;
    }

    if (method === 'Runtime.consoleAPICalled') {
      if (params.type === 'error') {
        const args = Array.isArray(params.args) ? params.args : [];
        const text = args
          .map((a: any) => {
            if (a?.value !== undefined) return String(a.value);
            if (a?.description === 'Object' && Array.isArray(a?.preview?.properties)) {
              return (
                'Object{' +
                a.preview.properties
                  .map((p: any) => `${p.name}:${p.value ?? p.type}`)
                  .join(', ') +
                '}'
              );
            }
            return a?.description || a?.type || '';
          })
          .filter(Boolean)
          .join(' ');
        this.errors.push({
          source: 'console.error',
          message: text || 'console.error()',
          timestamp: nowIso,
        });
      }
      return;
    }

    if (method === 'Log.entryAdded') {
      const entry = params.entry;
      if (entry?.level === 'error' && entry?.source !== 'network') {
        this.errors.push({
          source: 'log.entry',
          message: entry.text || 'Browser log error',
          url: entry.url,
          timestamp: nowIso,
        });
      }
      return;
    }

    if (method === 'Network.loadingFailed') {
      if (params.canceled === true) return;
      const req = params.requestId ? this.requestMap.get(params.requestId) : undefined;
      this.errors.push({
        source: 'network.failed',
        message: params.errorText || 'Network loading failed',
        url: req?.url,
        timestamp: nowIso,
      });
      return;
    }

    if (method === 'Network.responseReceived') {
      const status: number = params.response?.status ?? 0;
      const url: string = params.response?.url ?? '';
      const resourceType: string = params.type ?? 'Other';

      let isSameOrigin = false;
      try {
        const respOrigin = new URL(url).origin;
        isSameOrigin = this.baseOrigin
          ? respOrigin === this.baseOrigin
          : url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost');
      } catch {}

      if (status >= 500 || (status === 404 && isSameOrigin && resourceType !== 'Document')) {
        this.errors.push({
          source: 'network.http',
          status,
          url,
          message: `HTTP ${status} (${resourceType}) at ${url}`,
          timestamp: nowIso,
        });
      }
    }
  }

  public send<T = any>(method: string, params: Record<string, any> = {}): Promise<T> {
    return new Promise((resolve, reject) => {
      const msgId = this.id++;
      this.messageHandlers.set(msgId, { resolve, reject });
      this.ws.send(JSON.stringify({ id: msgId, method, params }));
      setTimeout(() => {
        if (this.messageHandlers.has(msgId)) {
          this.messageHandlers.delete(msgId);
          reject(new Error(`CDP command timed out: ${method}`));
        }
      }, 10000);
    });
  }

  public async init(): Promise<void> {
    if (this.initialized) return;
    await Promise.all([
      this.send('Runtime.enable'),
      this.send('Log.enable'),
      this.send('Page.enable'),
      this.send('Network.enable'),
      this.send('DOM.enable'),
    ]);
    this.initialized = true;
  }

  public clearErrors(): void {
    this.errors = [];
    this.requestMap.clear();
  }

  public getErrors(): CapturedBrowserError[] {
    return [...this.errors];
  }

  public waitForEvent<T = any>(method: string, timeoutMs = 10000): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const entry = {
        resolve,
        reject,
        timer: setTimeout(() => {
          const list = this.eventWaiters.get(method);
          if (list) {
            const idx = list.indexOf(entry);
            if (idx >= 0) list.splice(idx, 1);
            if (list.length === 0) this.eventWaiters.delete(method);
          }
          reject(new Error(`Timed out waiting for CDP event ${method} after ${timeoutMs}ms`));
        }, timeoutMs),
      };
      const existing = this.eventWaiters.get(method) || [];
      existing.push(entry);
      this.eventWaiters.set(method, existing);
    });
  }

  public async waitForLoad(timeoutMs = 10000): Promise<void> {
    await this.waitForEvent('Page.loadEventFired', timeoutMs);
  }

  public async navigate(url: string, waitMs = 500): Promise<void> {
    await this.init();
    try {
      this.baseOrigin = new URL(url).origin;
    } catch {}

    let cancelWaiter = () => {};
    const loadPromise = new Promise<void>((resolve, reject) => {
      const entry = {
        resolve: () => resolve(),
        reject,
        timer: setTimeout(() => {
          const list = this.eventWaiters.get('Page.loadEventFired');
          if (list) {
            const idx = list.indexOf(entry);
            if (idx >= 0) list.splice(idx, 1);
            if (list.length === 0) this.eventWaiters.delete('Page.loadEventFired');
          }
          reject(new Error(`Navigation load event timed out (${url})`));
        }, 10000),
      };
      cancelWaiter = () => {
        clearTimeout(entry.timer);
        const list = this.eventWaiters.get('Page.loadEventFired');
        if (list) {
          const idx = list.indexOf(entry);
          if (idx >= 0) list.splice(idx, 1);
          if (list.length === 0) this.eventWaiters.delete('Page.loadEventFired');
        }
        resolve();
      };
      const existing = this.eventWaiters.get('Page.loadEventFired') || [];
      existing.push(entry);
      this.eventWaiters.set('Page.loadEventFired', existing);
    });

    const navRes = await this.send<{ frameId?: string; loaderId?: string; errorText?: string }>('Page.navigate', {
      url,
    });
    if (navRes?.errorText) {
      cancelWaiter();
      throw new Error(`Navigation failed (${url}): ${navRes.errorText}`);
    }

    if (navRes?.loaderId) {
      await loadPromise;
    } else {
      cancelWaiter();
    }

    if (waitMs > 0) {
      await this.sleep(waitMs);
    }
  }

  public async setViewport(width: number, height: number, mobile = width < 768): Promise<void> {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
    await this.sleep(100);
  }

  public async setReducedMotion(reduce: boolean): Promise<void> {
    await this.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'normal' }],
    });
    await this.sleep(100);
  }

  public async evaluate<T = any>(expression: string): Promise<T> {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text ||
          'JavaScript evaluation failed'
      );
    }
    return res.result?.value as T;
  }

  public async waitForSelector(selector: string, timeoutMs = 5000): Promise<void> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const found = await this.evaluate<boolean>(
        `Boolean(document.querySelector(${JSON.stringify(selector)}))`
      );
      if (found) return;
      await this.sleep(50);
    }
    throw new Error(`Timeout waiting for selector "${selector}" after ${timeoutMs}ms`);
  }

  public async fill(selector: string, value: string): Promise<void> {
    await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error("Element not found for fill: " + ${JSON.stringify(selector)});
        if (el instanceof HTMLElement) el.focus();
        const proto = el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : el instanceof HTMLInputElement
            ? HTMLInputElement.prototype
            : null;
        const setter = proto ? Object.getOwnPropertyDescriptor(proto, 'value')?.set : undefined;
        if (setter) {
          setter.call(el, ${JSON.stringify(value)});
        } else {
          el.value = ${JSON.stringify(value)};
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await this.sleep(50);
  }

  public async select(selector: string, value: string): Promise<void> {
    await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!(el instanceof HTMLSelectElement)) {
          throw new Error("Select element not found: " + ${JSON.stringify(selector)});
        }
        const hasOption = Array.from(el.options).some((opt) => opt.value === ${JSON.stringify(value)});
        if (!hasOption) {
          throw new Error("Option value not found in select " + ${JSON.stringify(selector)} + ": " + ${JSON.stringify(value)});
        }
        el.value = ${JSON.stringify(value)};
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await this.sleep(50);
  }

  public async uploadFile(selector: string, filePath: string): Promise<void> {
    const absPath = path.resolve(filePath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`File does not exist for uploadFile: ${absPath}`);
    }
    await this.send('DOM.enable');
    const doc = await this.send<{ root: { nodeId: number } }>('DOM.getDocument', { depth: 0 });
    const q = await this.send<{ nodeId: number }>('DOM.querySelector', {
      nodeId: doc.root.nodeId,
      selector,
    });
    if (!q.nodeId) {
      throw new Error(`Element not found for uploadFile: ${selector}`);
    }
    await this.send('DOM.setFileInputFiles', { nodeId: q.nodeId, files: [absPath] });
    await this.sleep(100);
  }

  public async clearSession(): Promise<void> {
    await this.send('Network.clearBrowserCookies');
    await this.evaluate(`
      (() => {
        try {
          if (location.origin !== 'null') {
            localStorage.clear();
            sessionStorage.clear();
          }
        } catch {}
      })()
    `);
  }

  public async click(selector: string): Promise<void> {
    await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error("Element not found for click: " + ${JSON.stringify(selector)});
        el.click();
      })()
    `);
    await this.sleep(100);
  }

  public async hover(selector: string): Promise<void> {
    await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error("Element not found for hover: " + ${JSON.stringify(selector)});
        el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, cancelable: true }));
        el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, cancelable: true }));
      })()
    `);
    await this.sleep(100);
  }

  public async unhover(selector: string): Promise<void> {
    await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) throw new Error("Element not found for unhover: " + ${JSON.stringify(selector)});
        el.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true, cancelable: true }));
        el.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, cancelable: true }));
      })()
    `);
    await this.sleep(100);
  }

  public sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  public async screenshot(options: { clip?: { x: number; y: number; width: number; height: number; scale?: number } } = {}): Promise<Buffer> {
    const params: Record<string, any> = { format: 'png', captureBeyondViewport: true };
    if (options.clip) {
      params.clip = { ...options.clip, scale: options.clip.scale || 1 };
    }
    const res = await this.send<{ data: string }>('Page.captureScreenshot', params);
    return Buffer.from(res.data, 'base64');
  }

  public close(): void {
    for (const waiters of this.eventWaiters.values()) {
      for (const w of waiters) {
        clearTimeout(w.timer);
      }
    }
    this.eventWaiters.clear();
    try {
      this.ws.close();
    } catch {}
  }
}

export class HeadlessBrowser {
  private proc: ChildProcess | null = null;
  private tmpDir: string | null = null;
  private browserWs: WebSocket | null = null;
  private activePage: CDPPage | null = null;

  public static getChromeBinaryPath(): string {
    const knownPaths = [
      '/home/postlemons/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    ];

    for (const p of knownPaths) {
      if (fs.existsSync(p)) return p;
    }
    throw new Error('Could not find Chromium or Chrome binary');
  }

  public async start(): Promise<CDPPage> {
    const binary = HeadlessBrowser.getChromeBinaryPath();
    this.tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-chrome-'));

    this.proc = spawn(binary, [
      '--headless=new',
      '--remote-debugging-port=0',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      `--user-data-dir=${this.tmpDir}`,
    ]);

    const browserWsUrl = await new Promise<string>((resolve, reject) => {
      let stderr = '';
      const onData = (chunk: Buffer) => {
        stderr += chunk.toString();
        const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match && match[1]) {
          this.proc?.stderr?.off('data', onData);
          resolve(match[1]);
        }
      };
      this.proc?.stderr?.on('data', onData);
      this.proc?.on('error', reject);
      setTimeout(() => reject(new Error('Timeout waiting for Chrome DevTools websocket: ' + stderr)), 8000);
    });

    this.browserWs = new WebSocket(browserWsUrl);
    await new Promise((r) => (this.browserWs!.onopen = r));

    // Create target
    const targetRes = await this.sendBrowserCommand<{ targetId: string }>('Target.createTarget', {
      url: 'about:blank',
    });

    const pageWsUrl = browserWsUrl.replace(
      /\/devtools\/browser\/[a-f0-9-]+/,
      `/devtools/page/${targetRes.targetId}`
    );

    const pageWs = new WebSocket(pageWsUrl);
    await new Promise((r) => (pageWs.onopen = r));

    this.activePage = new CDPPage(pageWs);
    await this.activePage.init();
    return this.activePage;
  }

  private sendBrowserCommand<T>(method: string, params: Record<string, any>): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!this.browserWs) return reject(new Error('Browser WS not connected'));
      const id = Math.floor(Math.random() * 1000000);
      const onMsg = (event: MessageEvent) => {
        try {
          const msg = JSON.parse(event.data.toString());
          if (msg.id === id) {
            this.browserWs?.removeEventListener('message', onMsg as any);
            if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
            else resolve(msg.result as T);
          }
        } catch (e) {
          reject(e);
        }
      };
      this.browserWs.addEventListener('message', onMsg as any);
      this.browserWs.send(JSON.stringify({ id, method, params }));
    });
  }

  public async close(): Promise<void> {
    if (this.activePage) {
      this.activePage.close();
      this.activePage = null;
    }
    if (this.browserWs) {
      try {
        this.browserWs.close();
      } catch {}
      this.browserWs = null;
    }
    if (this.proc) {
      this.proc.kill('SIGKILL');
      this.proc = null;
    }
    if (this.tmpDir && fs.existsSync(this.tmpDir)) {
      try {
        fs.rmSync(this.tmpDir, { recursive: true, force: true });
      } catch {}
      this.tmpDir = null;
    }
  }
}
