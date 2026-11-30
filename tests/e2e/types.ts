export interface TestCaseResult {
  name: string;
  passed: boolean;
  durationMs: number;
  error?: string;
  details?: string;
}

export interface TierResult {
  tier: number;
  name: string;
  tests: TestCaseResult[];
  durationMs: number;
}

export interface SuiteResult {
  tiers: TierResult[];
  totalTests: number;
  passedTests: number;
  failedTests: number;
  durationMs: number;
  timestamp: string;
}

export interface TestRunnerOptions {
  baseUrl: string;
  selectedTiers?: number[];
  verbose?: boolean;
}

export interface SuiteContext {
  baseUrl: string;
  isManaged: boolean;
  restartServer?: () => Promise<void>;
  resetData?: () => Promise<void>;
  adminUser: string;
  adminPass: string;
}

export type TestContext = SuiteContext;

export interface CapturedBrowserError {
  source:
    | 'runtime.exception'
    | 'console.error'
    | 'log.entry'
    | 'network.failed'
    | 'network.http';
  message: string;
  url?: string;
  status?: number;
  timestamp: string;
}
