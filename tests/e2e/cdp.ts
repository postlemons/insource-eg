import { spawn, ChildProcess } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

export interface ViewportOptions {
  width: number;
  height: number;
  deviceScaleFactor?: number;
  mobile?: boolean;
}

export class CDPPage {
  private ws: WebSocket;
  private id = 1;
  private messageHandlers = new Map<number, { resolve: (val: any) => void; reject: (err: any) => void }>();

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
        }
      } catch (err) {
        console.error('CDP message parsing error:', err);
      }
    });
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

  public async navigate(url: string, waitMs = 500): Promise<void> {
    await this.send('Page.enable');
    await this.send('Page.navigate', { url });
    await this.sleep(waitMs);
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
