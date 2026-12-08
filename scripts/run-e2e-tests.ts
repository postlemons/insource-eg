import { execSync, spawn, ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { HeadlessBrowser, CDPPage } from '../tests/e2e/cdp';
import { runTier1Tests } from '../tests/e2e/tier1-routes';
import { runTier2Tests } from '../tests/e2e/tier2-pillars';
import { runTier3Tests } from '../tests/e2e/tier3-industries';
import { runTier4Tests } from '../tests/e2e/tier4-overflow-reduced-motion';
import { runTier5LeadGenWorkflowTests } from '../tests/e2e/tier5-lead-gen-workflow';
import { runTier6Tests } from '../tests/e2e/tier6-blog';
import { runTier7Tests } from '../tests/e2e/tier7-bilingual-rtl';
import { runTier8Tests } from '../tests/e2e/tier8-motion-graphics';
import { runTier9Tests } from '../tests/e2e/tier9-admin-cms';
import { runTier10Tests } from '../tests/e2e/tier10-contact-webhook';
import { runTier11Tests } from '../tests/e2e/tier11-analytics';
import { SuiteContext, SuiteResult, TierResult, TestCaseResult } from '../tests/e2e/types';
import { extractedPages } from '../src/utils/dataParser';

const ALL_TIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

function pingEndpoint(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.setTimeout(2500, () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

function allocateFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (!addr || typeof addr === 'string') {
        srv.close();
        reject(new Error('Failed to allocate free loopback port'));
        return;
      }
      const port = addr.port;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

class ManagedServerController {
  public readonly port: number;
  public readonly baseUrl: string;
  public readonly adminUser: string;
  public readonly adminPass: string;
  public readonly mongoDbName: string;
  private mongoUri = '';
  private memoryServer: MongoMemoryServer | null = null;
  private usesExternalTestUri = false;
  private readonly sessionSecret: string;
  private child: ChildProcess | null = null;

  constructor(port: number, adminUser: string, adminPass: string) {
    this.port = port;
    this.baseUrl = `http://127.0.0.1:${port}`;
    this.adminUser = adminUser;
    this.adminPass = adminPass;
    this.mongoDbName = `insource_e2e_${crypto.randomBytes(4).toString('hex')}`;
    this.sessionSecret = crypto.randomBytes(32).toString('hex');
  }

  public async initMongo(): Promise<void> {
    if (this.mongoUri) return;
    const explicitTestUri = process.env.MONGODB_TEST_URI?.trim();
    if (explicitTestUri) {
      this.mongoUri = explicitTestUri;
      this.usesExternalTestUri = true;
      console.log(`[MONGO] Using isolated test database "${this.mongoDbName}" on MONGODB_TEST_URI`);
      return;
    }

    console.log('[MONGO] Starting isolated in-memory MongoDB server (MongoMemoryServer)...');
    this.memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: this.mongoDbName,
      },
    });
    this.mongoUri = this.memoryServer.getUri();
    console.log(`[MONGO] In-memory MongoDB ready (db="${this.mongoDbName}")`);
  }

  public async start(): Promise<void> {
    await this.initMongo();

    let outputLog = '';
    let earlyExitCode: number | null = null;

    const childEnv: NodeJS.ProcessEnv = {
      ...process.env,
      SKIP_DOTENV: '1',
      PORT: String(this.port),
      HOST: '127.0.0.1',
      MONGODB_URI: this.mongoUri,
      MONGODB_DB_NAME: this.mongoDbName,
      ADMIN_USERNAME: this.adminUser,
      ADMIN_PASSWORD: this.adminPass,
      SESSION_SECRET: this.sessionSecret,
    };

    const proc = spawn(process.execPath, [path.resolve(process.cwd(), 'dist/server.js')], {
      cwd: process.cwd(),
      env: childEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    proc.stdout?.on('data', (c: Buffer) => {
      outputLog += c.toString('utf8');
    });
    proc.stderr?.on('data', (c: Buffer) => {
      outputLog += c.toString('utf8');
    });
    proc.once('exit', (code) => {
      earlyExitCode = code ?? -1;
    });

    this.child = proc;

    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      if (earlyExitCode !== null) {
        throw new Error(`Managed server exited prematurely (code=${earlyExitCode}):\n${outputLog}`);
      }
      const healthy = await pingEndpoint(`${this.baseUrl}/health`);
      if (healthy) return;
      await new Promise((r) => setTimeout(r, 120));
    }
    throw new Error(`Timed out waiting for managed server at ${this.baseUrl}/health:\n${outputLog}`);
  }

  public async stop(): Promise<void> {
    const proc = this.child;
    if (!proc) return;
    this.child = null;

    if (proc.exitCode !== null || proc.killed) {
      return;
    }

    await new Promise<void>((resolve) => {
      const killTimer = setTimeout(() => {
        try {
          proc.kill('SIGKILL');
        } catch {}
      }, 3000);

      proc.once('exit', () => {
        clearTimeout(killTimer);
        resolve();
      });

      try {
        proc.kill('SIGTERM');
      } catch {
        clearTimeout(killTimer);
        resolve();
      }
    });
  }

  public async restartServer(): Promise<void> {
    await this.stop();
    await this.start();
  }

  private async dropTestDatabase(): Promise<void> {
    if (!this.mongoUri) return;
    const client = new MongoClient(this.mongoUri, { serverSelectionTimeoutMS: 3000 });
    try {
      await client.connect();
      await client.db(this.mongoDbName).dropDatabase();
    } catch {
      // Best-effort cleanup
    } finally {
      try {
        await client.close();
      } catch {}
    }
  }

  public async resetData(): Promise<void> {
    await this.stop();
    await this.dropTestDatabase();
    await this.start();
  }

  public async cleanup(): Promise<void> {
    await this.stop();
    if (this.usesExternalTestUri) {
      await this.dropTestDatabase();
    }
    if (this.memoryServer) {
      try {
        await this.memoryServer.stop();
      } catch {}
      this.memoryServer = null;
    }
  }
}

function parseCliArgs(): { selectedTiers: number[]; verbose: boolean; externalFlag: boolean } {
  const args = process.argv.slice(2);
  let selectedTiers: number[] = [...ALL_TIERS];
  let verbose = false;
  let externalFlag = false;

  for (const arg of args) {
    if (arg.startsWith('--tier=')) {
      const parts = arg
        .replace('--tier=', '')
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !isNaN(n));
      if (parts.length > 0) selectedTiers = parts;
    } else if (arg === '--verbose' || arg === '-v') {
      verbose = true;
    } else if (arg === '--external') {
      externalFlag = true;
    }
  }

  return { selectedTiers, verbose, externalFlag };
}

function printTierHeader(tierResult: TierResult): void {
  console.log(`\n================================================================================`);
  console.log(`  [TIER ${tierResult.tier}] ${tierResult.name.toUpperCase()}`);
  console.log(`================================================================================`);
}

function printTestResult(test: TestCaseResult, verbose: boolean): void {
  const symbol = test.passed ? '✓ PASS' : '✗ FAIL';
  const duration = `(${test.durationMs}ms)`.padStart(9);
  console.log(`  ${symbol.padEnd(8)} ${test.name.padEnd(65)} ${duration}`);
  if (test.passed && verbose && test.details) {
    console.log(`         INFO: ${test.details}`);
  }
  if (!test.passed && test.error) {
    console.log(`         ERROR: ${test.error}`);
  }
}

async function main(): Promise<void> {
  const suiteStart = Date.now();
  const { selectedTiers, verbose, externalFlag } = parseCliArgs();

  const explicitBaseUrl = process.env.BASE_URL?.trim();
  const isManaged = !externalFlag && !explicitBaseUrl;
  const adminUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD?.trim() || 'insource-admin-2026';

  if (!isManaged && selectedTiers.some((t) => t === 6 || t === 9)) {
    console.error(
      '\n[FATAL] Tiers 6 and 9 require managed server mode (omit --external and unset BASE_URL) to test server restart persistence.'
    );
    process.exit(1);
  }

  let managedServer: ManagedServerController | null = null;
  let browser: HeadlessBrowser | null = null;
  let page: CDPPage | null = null;
  const tierResults: TierResult[] = [];

  try {
    let baseUrl = explicitBaseUrl || 'http://localhost:3000';

    if (isManaged) {
      console.log('[PREFLIGHT] Building CSS and TypeScript (`npm run build`) before launching isolated E2E server...');
      execSync('npm run build', { stdio: 'inherit' });

      const port = await allocateFreePort();
      managedServer = new ManagedServerController(port, adminUser, adminPass);
      await managedServer.start();
      baseUrl = managedServer.baseUrl;
      process.env.BASE_URL = baseUrl;
    }

    console.log(`\n================================================================================`);
    console.log(`  INSOURCE MARKETING SITE — E2E TEST SUITE RUNNER`);
    console.log(`  Mode: ${isManaged ? 'Managed Isolated MongoDB Server' : 'External Server'} | Target: ${baseUrl}`);
    console.log(`  Tiers: [${selectedTiers.join(', ')}] | Timestamp: ${new Date().toISOString()}`);
    console.log(`================================================================================`);

    if (!isManaged) {
      const ok = (await pingEndpoint(`${baseUrl}/health`)) || (await pingEndpoint(baseUrl));
      if (!ok) {
        console.error(`\n[FATAL] External server is not reachable at ${baseUrl}. Please start the server first.`);
        process.exit(1);
      }
    }
    console.log(`[CONNECTED] Target server verified responsive at ${baseUrl}`);

    const ctx: SuiteContext = {
      baseUrl,
      isManaged,
      restartServer: managedServer ? () => managedServer!.restartServer() : undefined,
      resetData: managedServer ? () => managedServer!.resetData() : undefined,
      adminUser,
      adminPass,
    };

    const runAndRecord = async (label: string, fn: () => Promise<TierResult>): Promise<void> => {
      console.log(`\n${label}`);
      const result = await fn();
      tierResults.push(result);
      printTierHeader(result);
      for (const t of result.tests) {
        printTestResult(t, verbose);
      }
    };

    // Tier 1: Infrastructure & Routes (HTTP client + child_process)
    if (selectedTiers.includes(1)) {
      await runAndRecord(
        `Executing Tier 1 tests (Build, ${Object.keys(extractedPages).length} Extracted Routes, SEO & Assets)...`,
        () => runTier1Tests(ctx.baseUrl)
      );
    }

    // Tiers 2..11 require HeadlessBrowser
    const requiresBrowser = selectedTiers.some((t) => t >= 2 && t <= 11);
    if (requiresBrowser) {
      console.log('\nLaunching headless Chromium for browser tiers...');
      browser = new HeadlessBrowser();
      page = await browser.start();
      console.log('[BROWSER] Headless Chromium launched & connected via CDP');

      if (selectedTiers.includes(2) && page) {
        await runAndRecord('Executing Tier 2 tests (Four Pillars Showcase)...', () =>
          runTier2Tests(page!, ctx.baseUrl)
        );
      }

      if (selectedTiers.includes(3) && page) {
        await runAndRecord('Executing Tier 3 tests (Industries Section & SVGs)...', () =>
          runTier3Tests(page!, ctx.baseUrl)
        );
      }

      if (selectedTiers.includes(4) && page) {
        await runAndRecord('Executing Tier 4 tests (Overflow, Reduced Motion & Themes)...', () =>
          runTier4Tests(page!, ctx.baseUrl)
        );
      }

      if (selectedTiers.includes(5) && page) {
        await runAndRecord('Executing Tier 5 tests (7-Stage Lead Gen Engine Scroll-Stacking & Accessibility)...', () =>
          runTier5LeadGenWorkflowTests(page!, ctx.baseUrl)
        );
      }

      if (selectedTiers.includes(6) && page) {
        await runAndRecord('Executing Tier 6 tests (Bilingual Blog, Publishing & MongoDB Restart Persistence)...', () =>
          runTier6Tests(page!, ctx)
        );
      }

      if (selectedTiers.includes(7) && page) {
        await runAndRecord('Executing Tier 7 tests (Bilingual EN/AR RTL Routing, SEO & 16-State Overflow Matrix)...', () =>
          runTier7Tests(page!, ctx)
        );
      }

      if (selectedTiers.includes(8) && page) {
        await runAndRecord('Executing Tier 8 tests (Peak Mobile-Friendly GPU Motion Graphics & Reduced Motion)...', () =>
          runTier8Tests(page!, ctx)
        );
      }

      if (selectedTiers.includes(9) && page) {
        await runAndRecord('Executing Tier 9 tests (Protected /analytics/manage, Stateless CMS & MongoDB Persistence)...', () =>
          runTier9Tests(page!, ctx)
        );
      }

      if (selectedTiers.includes(10) && page) {
        await runAndRecord('Executing Tier 10 tests (Contact Inbox, CSV Export & Local Mock HTTP Webhook Sync)...', () =>
          runTier10Tests(page!, ctx)
        );
      }

      if (selectedTiers.includes(11) && page) {
        await runAndRecord('Executing Tier 11 tests (MongoDB Analytics, Fingerprints, Bot Detection & Tag Injection)...', () =>
          runTier11Tests(page!, ctx)
        );
      }
    }
  } finally {
    if (browser) {
      await browser.close();
      console.log('\n[BROWSER] Headless Chromium closed cleanly');
    }
    if (managedServer) {
      await managedServer.cleanup();
      console.log('[SERVER] Managed isolated server & MongoDB test instance stopped cleanly');
    }
  }

  // Suite Summary Calculation
  const allTests = tierResults.flatMap((tr) => tr.tests);
  const totalTests = allTests.length;
  const passedTests = allTests.filter((t) => t.passed).length;
  const failedTests = allTests.filter((t) => !t.passed).length;
  const totalDuration = Date.now() - suiteStart;

  const _suiteResult: SuiteResult = {
    tiers: tierResults,
    totalTests,
    passedTests,
    failedTests,
    durationMs: totalDuration,
    timestamp: new Date().toISOString(),
  };

  console.log(`\n================================================================================`);
  console.log(`  E2E TEST SUITE EXECUTION SUMMARY`);
  console.log(`================================================================================`);
  for (const tr of tierResults) {
    const pCount = tr.tests.filter((t) => t.passed).length;
    const fCount = tr.tests.filter((t) => !t.passed).length;
    const status = fCount === 0 ? '✓ ALL PASSED' : `✗ ${fCount} FAILED`;
    console.log(
      `  Tier ${String(tr.tier).padEnd(2)} [${tr.name.slice(0, 52).padEnd(52)}]: ${status} (${pCount}/${tr.tests.length}) in ${(tr.durationMs / 1000).toFixed(2)}s`
    );
  }
  console.log(`--------------------------------------------------------------------------------`);
  console.log(`  Total Tests: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  console.log(`  Total Duration: ${(totalDuration / 1000).toFixed(2)}s`);
  console.log(`================================================================================\n`);

  if (failedTests > 0) {
    console.error(`[SUITE FAILURE] ${failedTests} test(s) failed.`);
    process.exit(1);
  } else {
    console.log(`[SUITE SUCCESS] All ${passedTests} test(s) passed successfully!`);
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('\n[FATAL ERROR IN RUNNER]:', err);
  process.exit(1);
});
