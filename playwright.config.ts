import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for TanStack Start Application
 *
 * Environment Variables:
 * - BASE_URL: Application base URL (default: http://localhost:3000)
 * - API_URL: API base URL (default: http://localhost:3000/api/trpc)
 * - CI: Set to 'true' in CI environment
 *
 * Knowledge Base References:
 * - playwright-config.md: Environment switching, timeout standards
 * - network-first.md: Network interception patterns
 * - ci-burn-in.md: CI optimization strategies
 */
export default defineConfig({
  // Test directory configuration
  testDir: './tests/e2e',

  // Parallel execution - maximizes speed
  fullyParallel: true,

  // CI-specific configuration
  forbidOnly: !!process.env.CI, // Prevent .only() in CI
  retries: process.env.CI ? 2 : 0, // Retry flaky tests in CI
  workers: process.env.CI ? 1 : undefined, // Serial in CI, parallel locally

  // Timeout configuration (aligned with TEA standards)
  timeout: 60 * 1000, // Test timeout: 60s (maximum test execution)
  expect: {
    timeout: 15 * 1000, // Assertion timeout: 15s (per assertion)
  },

  // Global test configuration
  use: {
    // Base URL for navigation
    baseURL: process.env.BASE_URL || 'http://localhost:3000',

    // Failure artifacts - capture only on failure
    trace: 'retain-on-failure', // Trace viewer for debugging
    screenshot: 'only-on-failure', // Screenshots for test reports
    video: 'retain-on-failure', // Video for complex failures

    // Action and navigation timeouts
    actionTimeout: 15 * 1000, // Action timeout: 15s (click, fill, etc.)
    navigationTimeout: 30 * 1000, // Navigation timeout: 30s (page load)

    // Additional options
    ignoreHTTPSErrors: true, // Allow self-signed certs in dev

    // Locale and timezone
    locale: 'en-US',
    timezoneId: 'America/New_York',
  },

  // Test reporters - multiple formats for different needs
  reporter: [
    ['html', { outputFolder: 'test-results/html', open: 'never' }], // HTML report for debugging
    ['junit', { outputFile: 'test-results/junit.xml' }], // JUnit for CI integration
    ['list'], // Console output during execution
    ...(process.env.CI ? [['github' as const]] : []), // GitHub Actions annotations
  ],

  // Browser projects - test across multiple browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile viewports - uncomment when ready for mobile testing
    // {
    //   name: 'mobile-chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'mobile-safari',
    //   use: { ...devices['iPhone 12'] },
    // },
  ],

  // Web server configuration - auto-start dev server
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI, // Reuse local server, start fresh in CI
    timeout: 120 * 1000, // Allow 2 minutes for server startup
    stdout: 'pipe', // Capture server logs
    stderr: 'pipe',
  },
});
