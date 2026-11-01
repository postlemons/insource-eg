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
