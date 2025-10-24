/**
 * Authentication E2E Tests
 *
 * Tests user authentication workflows including:
 * - Registration
 * - Login/logout
 * - Protected routes
 *
 * Knowledge Base Reference: test-quality.md, data-factories.md
 */

import { test, expect } from '../support/fixtures';
import { loginViaUI, logoutViaUI, isAuthenticated } from '../support/helpers/auth-helpers';

test.describe('Authentication', () => {
  test('should register new user', async ({ page, userFactory }) => {
    // Generate unique user data
    const userData = {
      email: `test-${Date.now()}@example.com`,
      password: 'TestPassword123!',
      username: `testuser${Date.now()}`,
    };

    // Navigate to registration page
    await page.goto('/auth/register');

    // Fill registration form
    await page.fill('[data-testid="email-input"]', userData.email);
    await page.fill('[data-testid="password-input"]', userData.password);
    await page.fill('[data-testid="username-input"]', userData.username);
    await page.click('[data-testid="register-button"]');

    // Verify successful registration
    await page.waitForURL('/'); // Redirect to home after registration
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();

    // Note: User cleanup handled by factory fixture
  });

  test('should login with valid credentials', async ({ page, userFactory }) => {
    // Create test user
    const user = await userFactory.createUser({
      email: 'login-test@example.com',
      password: 'TestPassword123!',
    });

    // Login via helper
    await loginViaUI(page, user.email, user.password!);

    // Verify authenticated state
    const authenticated = await isAuthenticated(page);
    expect(authenticated).toBeTruthy();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/auth/login');

    // Attempt login with invalid credentials
    await page.fill('[data-testid="email-input"]', 'invalid@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    await page.click('[data-testid="login-button"]');

    // Verify error message
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText(
      /invalid|incorrect/i
    );
  });

  test('should logout successfully', async ({ page, userFactory }) => {
    // Create and login user
    const user = await userFactory.createUser();
    await loginViaUI(page, user.email, user.password!);

    // Logout
    await logoutViaUI(page);

    // Verify logged out state
    const authenticated = await isAuthenticated(page);
    expect(authenticated).toBeFalsy();
  });

  test('should redirect to login when accessing protected route', async ({ page }) => {
    // Attempt to access protected route without authentication
    await page.goto('/dashboard');

    // Should redirect to login
    await page.waitForURL(/\/auth\/login/);
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('should access protected route when authenticated', async ({ authenticatedPage }) => {
    // Use authenticated page fixture
    await authenticatedPage.goto('/dashboard');

    // Should stay on dashboard
    await expect(authenticatedPage).toHaveURL(/\/dashboard/);
    await expect(authenticatedPage.locator('[data-testid="dashboard-content"]')).toBeVisible();
  });

  test('should validate password requirements', async ({ page }) => {
    await page.goto('/auth/register');

    const weakPassword = '123'; // Too weak

    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', weakPassword);
    await page.click('[data-testid="register-button"]');

    // Should show validation error
    await expect(page.locator('[data-testid="password-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-error"]')).toContainText(
      /at least 8 characters|too short|weak/i
    );
  });

  test('should persist session after page refresh', async ({ page, userFactory }) => {
    // Create and login user
    const user = await userFactory.createUser();
    await loginViaUI(page, user.email, user.password!);

    // Refresh page
    await page.reload();

    // Should still be authenticated
    const authenticated = await isAuthenticated(page);
    expect(authenticated).toBeTruthy();
  });
});
