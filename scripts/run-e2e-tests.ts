import http from 'http';
import { HeadlessBrowser, CDPPage } from '../tests/e2e/cdp';
import { runTier1Tests } from '../tests/e2e/tier1-routes';
import { runTier2Tests } from '../tests/e2e/tier2-pillars';
import { runTier3Tests } from '../tests/e2e/tier3-industries';
import { runTier4Tests } from '../tests/e2e/tier4-overflow-reduced-motion';
import { SuiteResult, TierResult, TestCaseResult } from '../tests/e2e/types';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

function pingServer(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    http
      .get(url, (res) => {
        resolve(res.statusCode === 200);
      })
      .on('error', () => resolve(false));
  });
}

function parseCliArgs(): { selectedTiers: number[]; verbose: boolean } {
  const args = process.argv.slice(2);
  let selectedTiers: number[] = [1, 2, 3, 4];
  let verbose = false;

  for (const arg of args) {
    if (arg.startsWith('--tier=')) {
      const parts = arg.replace('--tier=', '').split(',').map((n) => parseInt(n.trim(), 10)).filter((n) => !isNaN(n));
      if (parts.length > 0) selectedTiers = parts;
    } else if (arg === '--verbose' || arg === '-v') {
      verbose = true;
    }
  }

  return { selectedTiers, verbose };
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
  const { selectedTiers, verbose } = parseCliArgs();

  console.log(`================================================================================`);
  console.log(`  INSOURCE MARKETING SITE — E2E TEST SUITE RUNNER`);
  console.log(`  Target: ${BASE_URL} | Tiers: [${selectedTiers.join(', ')}] | Timestamp: ${new Date().toISOString()}`);
  console.log(`================================================================================`);

  // Ensure dev server is reachable
  const isServerUp = await pingServer(BASE_URL);
  if (!isServerUp) {
    console.error(`\n[FATAL] Server is not reachable at ${BASE_URL}. Please start the server first.`);
    process.exit(1);
  }
  console.log(`[CONNECTED] Target server verified responsive at ${BASE_URL}`);

  const tierResults: TierResult[] = [];
  let browser: HeadlessBrowser | null = null;
  let page: CDPPage | null = null;

  try {
    // Tier 1: Infrastructure & Routes (HTTP client + child_process)
    if (selectedTiers.includes(1)) {
      console.log('\nExecuting Tier 1 tests (Build, 28 Routes, SEO & Assets)...');
      const t1Result = await runTier1Tests(BASE_URL);
      tierResults.push(t1Result);
      printTierHeader(t1Result);
      for (const t of t1Result.tests) {
        printTestResult(t, verbose);
      }
    }

    // Tiers 2, 3, 4 require HeadlessBrowser
    const requiresBrowser = selectedTiers.some((t) => [2, 3, 4].includes(t));
    if (requiresBrowser) {
      console.log('\nLaunching headless Chromium for browser tiers...');
      browser = new HeadlessBrowser();
      page = await browser.start();
      console.log('[BROWSER] Headless Chromium launched & connected via CDP');

      // Tier 2: Pillars Showcase
      if (selectedTiers.includes(2) && page) {
        console.log('\nExecuting Tier 2 tests (Four Pillars Showcase)...');
        const t2Result = await runTier2Tests(page, BASE_URL);
        tierResults.push(t2Result);
        printTierHeader(t2Result);
        for (const t of t2Result.tests) {
          printTestResult(t, verbose);
        }
      }

      // Tier 3: Industries Section
      if (selectedTiers.includes(3) && page) {
        console.log('\nExecuting Tier 3 tests (Industries Section & SVGs)...');
        const t3Result = await runTier3Tests(page, BASE_URL);
        tierResults.push(t3Result);
        printTierHeader(t3Result);
        for (const t of t3Result.tests) {
          printTestResult(t, verbose);
        }
      }

      // Tier 4: Cross-Cutting & Reduced Motion
      if (selectedTiers.includes(4) && page) {
        console.log('\nExecuting Tier 4 tests (Overflow, Reduced Motion & Themes)...');
        const t4Result = await runTier4Tests(page, BASE_URL);
        tierResults.push(t4Result);
        printTierHeader(t4Result);
        for (const t of t4Result.tests) {
          printTestResult(t, verbose);
        }
      }
    }
  } finally {
    if (browser) {
      await browser.close();
      console.log('\n[BROWSER] Headless Chromium closed cleanly');
    }
  }

  // Suite Summary Calculation
  const allTests = tierResults.flatMap((tr) => tr.tests);
  const totalTests = allTests.length;
  const passedTests = allTests.filter((t) => t.passed).length;
  const failedTests = allTests.filter((t) => !t.passed).length;
  const totalDuration = Date.now() - suiteStart;

  const suiteResult: SuiteResult = {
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
    console.log(`  Tier ${tr.tier} [${tr.name.padEnd(52)}]: ${status} (${pCount}/${tr.tests.length}) in ${(tr.durationMs / 1000).toFixed(2)}s`);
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
