/**
 * Authentication Helper Functions
 *
 * Reusable authentication utilities for E2E tests.
 */

import type { Page } from '@playwright/test';

/**
 * Login via UI
 *
 * @param page - Playwright page object
 * @param email - User email
 * @param password - User password
 */
export async function loginViaUI(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/auth/login');
  await page.fill('[data-testid="email-input"]', email);
  await page.fill('[data-testid="password-input"]', password);
  await page.click('[data-testid="login-button"]');

  // Wait for successful login (redirect to home or dashboard)
  await page.waitForURL(/\/(dashboard)?$/);
}

/**
 * Logout via UI
 *
 * @param page - Playwright page object
 */
export async function logoutViaUI(page: Page): Promise<void> {
  // Click user menu
  await page.click('[data-testid="user-menu"]');

  // Click logout button
  await page.click('[data-testid="logout-button"]');

  // Wait for redirect to home or login
  await page.waitForURL(/\/(auth\/login)?$/);
}

/**
 * Check if user is authenticated
 *
 * @param page - Playwright page object
 * @returns True if authenticated, false otherwise
 */
export async function isAuthenticated(page: Page): Promise<boolean> {
  // Check for user menu presence
  const userMenu = page.locator('[data-testid="user-menu"]');
  return await userMenu.isVisible();
}

/**
 * Get current user info from UI
 *
 * @param page - Playwright page object
 * @returns User info object
 */
export async function getCurrentUser(page: Page): Promise<{
  email: string;
  username?: string;
}> {
  await page.click('[data-testid="user-menu"]');
  const email = await page
    .locator('[data-testid="user-email"]')
    .textContent();
  const username = await page
    .locator('[data-testid="user-username"]')
    .textContent();

  return {
    email: email || '',
    username: username || undefined,
  };
}
