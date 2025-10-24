/**
 * Custom Test Fixtures
 *
 * This file extends Playwright's base test with custom fixtures for:
 * - Data factories (automatic cleanup)
 * - Authentication helpers
 * - API mocking utilities
 *
 * Knowledge Base Reference: fixture-architecture.md
 * Pattern: Pure function → fixture → mergeTests composition
 */

import { test as base } from '@playwright/test';
import { UserFactory } from './factories/user-factory';
import { ArticleFactory } from './factories/article-factory';

// Define custom fixture types
type TestFixtures = {
  userFactory: UserFactory;
  articleFactory: ArticleFactory;
  authenticatedPage: typeof base.prototype.page; // Page with auth context
};

/**
 * Extended test with custom fixtures
 *
 * Usage:
 * import { test, expect } from './support/fixtures';
 *
 * test('should create user', async ({ userFactory }) => {
 *   const user = await userFactory.createUser();
 *   // Test logic...
 *   // Automatic cleanup after test
 * });
 */
export const test = base.extend<TestFixtures>({
  /**
   * User Factory Fixture
   * Creates test users with automatic cleanup
   */
  userFactory: async ({ request }, use) => {
    const factory = new UserFactory(request);
    await use(factory);
    // Cleanup all created users after test
    await factory.cleanup();
  },

  /**
   * Article Factory Fixture
   * Creates test articles with automatic cleanup
   */
  articleFactory: async ({ request }, use) => {
    const factory = new ArticleFactory(request);
    await use(factory);
    // Cleanup all created articles after test
    await factory.cleanup();
  },

  /**
   * Authenticated Page Fixture
   * Provides a page with user already authenticated
   *
   * Usage:
   * test('should access protected route', async ({ authenticatedPage }) => {
   *   await authenticatedPage.goto('/dashboard');
   * });
   */
  authenticatedPage: async ({ page, userFactory }, use) => {
    // Create test user
    const user = await userFactory.createUser({
      email: 'test@example.com',
      password: 'TestPassword123!',
    });

    // Login via UI
    await page.goto('/auth/login');
    await page.fill('[data-testid="email-input"]', user.email);
    await page.fill('[data-testid="password-input"]', user.password!);
    await page.click('[data-testid="login-button"]');

    // Wait for authentication to complete
    await page.waitForURL('/'); // Redirect after login

    await use(page);
    // Page and user cleanup handled by respective fixtures
  },
});

/**
 * Re-export expect for convenience
 */
export { expect } from '@playwright/test';
