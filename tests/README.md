# Test Infrastructure - TanStack Landing Page

**Production-ready test architecture** with network-first testing, comprehensive fixtures, and parallel-safe execution patterns.

## 🏗️ **Architecture Overview**

This test suite follows **network-first testing principles** with a composable fixture architecture:

### Core Philosophy
- **Network-First**: Intercept before navigate → deterministic execution
- **API Setup**: Fast data seeding via APIs (10-50x faster than UI)
- **Fixture Composition**: Merge tests instead of inheritance
- **Parallel Safety**: Unique test data with automatic cleanup
- **Quality Gates**: Deterministic, isolated, and maintainable tests

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Architecture Overview](#architecture-overview)
3. [Running Tests](#running-tests)
4. [Writing Tests](#writing-tests)
5. [Fixture System](#fixture-system)
6. [Data Factories](#data-factories)
7. [Helper Functions](#helper-functions)
8. [Best Practices](#best-practices)
9. [CI/CD Integration](#cicd-integration)
10. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm (recommended)
- PostgreSQL database (local or Supabase)

### Installation

```bash
# Install Playwright and browsers
pnpm add -D @playwright/test
pnpx playwright install --with-deps

# Copy environment configuration
cp .env.test.example .env.test

# Fill in your test environment variables
# Edit .env.test with your test database and credentials
```

### Run Your First Tests

```bash
# Run all E2E tests (headless)
pnpm test:e2e

# Run with UI mode (recommended for development)
pnpm test:e2e:ui

# Run in headed mode (see the browser)
pnpm test:e2e:headed

# Debug mode (step through tests)
pnpm test:e2e:debug

# View last test report
pnpm test:e2e:report
```

---

## Architecture Overview

### Directory Structure

```
tests/
├── e2e/                          # End-to-end test files
│   ├── homepage.spec.ts          # Homepage tests
│   ├── authentication.spec.ts    # Auth flow tests
│   └── articles.spec.ts          # Article feature tests
├── support/                      # Test infrastructure
│   ├── fixtures/                 # Custom Playwright fixtures
│   │   ├── index.ts              # Main fixture exports
│   │   └── factories/            # Data factories
│   │       ├── user-factory.ts   # User creation with cleanup
│   │       └── article-factory.ts # Article creation with cleanup
│   ├── helpers/                  # Utility functions
│   │   ├── auth-helpers.ts       # Authentication utilities
│   │   └── wait-helpers.ts       # Deterministic wait strategies
│   └── page-objects/             # Page object models (optional)
└── README.md                     # This file
```

### Test Hierarchy

1. **Unit Tests** (Vitest) - `src/**/*.test.ts`
   - Component logic
   - Utility functions
   - Pure functions

2. **E2E Tests** (Playwright) - `tests/e2e/**/*.spec.ts`
   - User workflows
   - Integration scenarios
   - Cross-browser validation

3. **Component Tests** (Storybook) - `src/**/*.stories.tsx`
   - Visual component states
   - Interactive documentation

---

## Running Tests

### Local Development

```bash
# Run all tests
pnpm test:e2e

# Run specific test file
pnpm test:e2e tests/e2e/homepage.spec.ts

# Run tests matching pattern
pnpm test:e2e --grep "authentication"

# Run specific browser only
pnpm test:e2e --project=chromium

# Run with UI mode (best for debugging)
pnpm test:e2e:ui
```

### CI/CD Mode

```bash
# Run with CI settings (retries enabled, serial execution)
CI=true pnpm test:e2e

# Generate JUnit report for CI
pnpm test:e2e --reporter=junit
```

### Debug Mode

```bash
# Debug mode - pause on each step
pnpm test:e2e:debug

# Debug specific test
pnpm test:e2e:debug tests/e2e/authentication.spec.ts
```

---

## Writing Tests

### Basic Test Structure

```typescript
import { test, expect } from '../support/fixtures';

test.describe('Feature Name', () => {
  test('should do something specific', async ({ page }) => {
    // Arrange - Set up test data and navigate
    await page.goto('/');

    // Act - Perform user actions
    await page.click('[data-testid="button"]');

    // Assert - Verify expected outcomes
    await expect(page.locator('[data-testid="result"]')).toBeVisible();
  });
});
```

### Using Data Factories

```typescript
import { test, expect } from '../support/fixtures';

test('should create and display article', async ({ page, articleFactory, userFactory }) => {
  // Create test user (auto-cleanup after test)
  const author = await userFactory.createUser();

  // Create test article (auto-cleanup after test)
  const article = await articleFactory.createArticle({
    authorId: author.id,
    title: 'Custom Test Article',
  });

  // Test article display
  await page.goto(`/articles/${article.slug}`);
  await expect(page.locator('h1')).toHaveText(article.title);

  // No manual cleanup needed - fixtures handle it automatically
});
```

### Using Helper Functions

```typescript
import { test, expect } from '../support/fixtures';
import { loginViaUI } from '../support/helpers/auth-helpers';

test('should access dashboard when logged in', async ({ page, userFactory }) => {
  const user = await userFactory.createUser();

  // Use helper for login
  await loginViaUI(page, user.email, user.password!);

  // Navigate to protected route
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard/);
});
```

### Authenticated Page Fixture

```typescript
import { test, expect } from '../support/fixtures';

test('should see user profile', async ({ authenticatedPage }) => {
  // Page is already authenticated with a test user
  await authenticatedPage.goto('/profile');

  await expect(authenticatedPage.locator('[data-testid="profile-name"]')).toBeVisible();
});
```

---

## Fixture System

### What Are Fixtures?

Fixtures are reusable setup/teardown patterns in Playwright. They:
- Automatically set up test dependencies
- Provide clean test data
- Handle cleanup after tests
- Enable test isolation

### Available Fixtures

#### `userFactory`
Creates test users with automatic cleanup.

```typescript
test('example', async ({ userFactory }) => {
  const user = await userFactory.createUser();
  const admin = await userFactory.createAdmin();
  const users = await userFactory.createMultiple(5);
  // Cleanup automatic after test
});
```

#### `articleFactory`
Creates test articles with automatic cleanup.

```typescript
test('example', async ({ articleFactory }) => {
  const article = await articleFactory.createArticle();
  const featured = await articleFactory.createFeatured();
  const articles = await articleFactory.createMultiple(10);
  // Cleanup automatic after test
});
```

#### `authenticatedPage`
Provides a page with user already logged in.

```typescript
test('example', async ({ authenticatedPage }) => {
  await authenticatedPage.goto('/dashboard');
  // User is already authenticated
});
```

### Creating Custom Fixtures

Add to `tests/support/fixtures/index.ts`:

```typescript
export const test = base.extend<TestFixtures>({
  myCustomFixture: async ({ page }, use) => {
    // Setup
    const data = await setupSomething();

    // Provide to test
    await use(data);

    // Cleanup
    await cleanup();
  },
});
```

---

## Data Factories

### User Factory

**Location**: `tests/support/fixtures/factories/user-factory.ts`

```typescript
// Basic user
const user = await userFactory.createUser();

// User with overrides
const customUser = await userFactory.createUser({
  email: 'custom@example.com',
  username: 'customuser',
});

// Multiple users
const users = await userFactory.createMultiple(5);

// Admin user
const admin = await userFactory.createAdmin();
```

### Article Factory

**Location**: `tests/support/fixtures/factories/article-factory.ts`

```typescript
// Basic article
const article = await articleFactory.createArticle();

// Article with overrides
const customArticle = await articleFactory.createArticle({
  title: 'Custom Title',
  authorId: user.id,
  published: true,
});

// Featured article
const featured = await articleFactory.createFeatured();

// Multiple articles
const articles = await articleFactory.createMultiple(10);
```

### Factory Benefits

- **Automatic Cleanup**: All created data is deleted after test
- **Faker Integration**: Realistic test data using @faker-js/faker
- **Override Support**: Customize specific fields while using defaults
- **Type Safety**: Full TypeScript support

---

## Helper Functions

### Authentication Helpers

**Location**: `tests/support/helpers/auth-helpers.ts`

```typescript
// Login via UI
await loginViaUI(page, email, password);

// Logout via UI
await logoutViaUI(page);

// Check authentication status
const isAuth = await isAuthenticated(page);

// Get current user info
const user = await getCurrentUser(page);
```

### Wait Helpers

**Location**: `tests/support/helpers/wait-helpers.ts`

```typescript
// Wait for network idle
await waitForNetworkIdle(page);

// Wait for specific API response
await waitForAPIResponse(page, '/api/trpc/articles.list');

// Wait for element to be stable (no animations)
await waitForStable(page, '[data-testid="modal"]');

// Wait for React hydration (SSR apps)
await waitForHydration(page);
```

---

## Best Practices

### 1. Use `data-testid` Attributes

**Good**:
```typescript
await page.click('[data-testid="submit-button"]');
```

**Bad**:
```typescript
await page.click('.btn.btn-primary.submit'); // Brittle CSS selectors
```

### 2. Test Isolation

Each test should be independent:
- Use factories for fresh data
- Don't rely on test execution order
- Clean up after tests (fixtures handle this)

### 3. Deterministic Waits

**Good**:
```typescript
await page.waitForSelector('[data-testid="result"]');
await expect(page.locator('[data-testid="result"]')).toBeVisible();
```

**Bad**:
```typescript
await page.waitForTimeout(5000); // Arbitrary wait
```

### 4. Descriptive Test Names

```typescript
// Good - describes what and why
test('should show error when password is too short', async ({ page }) => {});

// Bad - vague
test('password validation', async ({ page }) => {});
```

### 5. Arrange-Act-Assert Pattern

```typescript
test('should add item to cart', async ({ page }) => {
  // Arrange - setup
  await page.goto('/products');

  // Act - user action
  await page.click('[data-testid="add-to-cart"]');

  // Assert - verify outcome
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');
});
```

### 6. Test Quality Standards

From **test-quality.md** knowledge base:
- ✅ Execution < 60 seconds per test
- ✅ Isolated with automatic cleanup
- ✅ Explicit assertions (no implicit waits)
- ✅ Deterministic (same result every time)
- ✅ Single responsibility per test

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
        with:
          version: 8

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Install Playwright browsers
        run: pnpx playwright install --with-deps

      - name: Run E2E tests
        run: pnpm test:e2e
        env:
          CI: true
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: test-results
          path: test-results/
          retention-days: 7
```

### CI Configuration

The `playwright.config.ts` automatically detects CI environment:
- Retries: 2 (vs 0 locally)
- Workers: 1 (serial execution)
- Artifacts: Always captured on failure

---

## Troubleshooting

### Tests Failing Locally But Passing in CI

- Check for race conditions (use deterministic waits)
- Verify environment variables are set
- Ensure database is seeded consistently

### "Element not found" Errors

1. Check selector is correct: `data-testid` attribute exists
2. Wait for element: `await page.waitForSelector('[data-testid="element"]')`
3. Check for animations: Use `waitForStable()` helper
4. Verify element is in viewport: `await element.scrollIntoViewIfNeeded()`

### Slow Tests

- Use `.only()` during development: `test.only('specific test', ...)`
- Run single project: `pnpm test:e2e --project=chromium`
- Check for unnecessary waits or timeout values

### Flaky Tests

- Use fixture cleanup (prevents data pollution)
- Add deterministic waits (network, API responses)
- Check for race conditions in async operations
- Review timing-debugging.md knowledge base

### Debug Mode Not Working

```bash
# Set environment variable
PWDEBUG=1 pnpm test:e2e

# Or use debug script
pnpm test:e2e:debug
```

---

## Knowledge Base References

This test framework implements patterns from the BMad Test Architect knowledge base:

- **fixture-architecture.md**: Pure function → fixture → mergeTests composition
- **data-factories.md**: Faker-based factories with auto-cleanup
- **network-first.md**: Intercept-before-navigate, deterministic waits
- **playwright-config.md**: Environment switching, timeout standards
- **test-quality.md**: Definition of done for test quality
- **selector-resilience.md**: Robust selector strategies
- **timing-debugging.md**: Race condition fixes

For deeper guidance, consult the knowledge base at:
`{project-root}/bmad/bmm/testarch/knowledge/`

---

## Next Steps

1. ✅ Framework scaffolded
2. ⏭️ Install Playwright: `pnpm add -D @playwright/test && pnpx playwright install --with-deps`
3. ⏭️ Configure `.env.test` with your test environment
4. ⏭️ Implement tRPC endpoints for user/article factories
5. ⏭️ Add `data-testid` attributes to UI components
6. ⏭️ Run first tests: `pnpm test:e2e:ui`
7. ⏭️ Set up CI/CD pipeline with test execution

---

**Generated by BMad Test Architect v6**
**Workflow**: framework-init
**Date**: 2025-10-23
