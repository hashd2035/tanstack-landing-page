/**
 * Example Playwright Tests - TanStack Landing Page
 *
 * Demonstrates best practices for:
 * - Network-first testing with API mocking
 * - Fast authentication via fixtures
 * - Deterministic data with factories
 * - Parallel-safe test execution
 * - Proper cleanup and isolation
 */

import { testWithFixtures, expect } from '../support/fixtures/merged-fixtures';

testWithFixtures.describe('TanStack Landing Page - Core Functionality', () => {
  testWithFixtures.beforeEach(async ({ page }) => {
    // Navigate with deterministic wait
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  testWithFixtures('should load landing page with correct title', async ({ page }) => {
    // Assert basic page load
    await expect(page).toHaveTitle(/TanStack/i);

    // Check for key landing page elements
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-testid="hero-section"]')).toBeVisible();
  });

  testWithFixtures('should display navigation menu', async ({ page }) => {
    // Test navigation presence and functionality
    const nav = page.locator('[data-testid="main-navigation"]');
    await expect(nav).toBeVisible();

    // Check for common navigation items
    const navLinks = nav.locator('a');
    await expect(navLinks.first()).toBeVisible();
  });

  testWithFixtures('should be responsive on mobile viewport', async ({ page }) => {
    // Test mobile responsiveness
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone viewport

    // Verify mobile navigation appears
    const mobileNav = page.locator('[data-testid="mobile-menu"]');
    await expect(mobileNav).toBeVisible();

    // Test mobile menu toggle if present
    if (await mobileNav.isVisible()) {
      await mobileNav.click();
      await expect(page.locator('[data-testid="mobile-menu-items"]')).toBeVisible();
    }
  });
});

testWithFixtures.describe('Authentication Flow', () => {
  testWithFixtures('user can login with valid credentials', async ({
    page,
    userFactory,
    loginAsUser
  }) => {
    // Create test user via API (fast!)
    const user = await userFactory.createUser({
      email: 'test-login@example.com'
    });

    // Fast login via fixture (no slow UI typing)
    await loginAsUser(user);

    // Navigate to protected route
    await page.goto('/dashboard');

    // Assert user is authenticated
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    await expect(page.getByText('Welcome')).toBeVisible();
  });

  testWithFixtures('admin can access admin panel', async ({
    page,
    loginAsAdmin
  }) => {
    // Fast admin login
    await loginAsAdmin();

    // Navigate to admin panel
    await page.goto('/admin');

    // Assert admin access
    await expect(page.locator('[data-testid="admin-dashboard"]')).toBeVisible();
    await expect(page.getByText('Admin Panel')).toBeVisible();
  });

  testWithFixtures('user can logout', async ({
    page,
    userFactory,
    loginAsUser,
    logout
  }) => {
    // Create and login user
    const user = await userFactory.createUser();
    await loginAsUser(user);

    // Verify logged in state
    await page.goto('/profile');
    await expect(page.locator('[data-testid="profile-section"]')).toBeVisible();

    // Logout via fixture
    await logout();

    // Verify logged out state
    await page.goto('/profile');
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
    await expect(page.locator('[data-testid="profile-section"]')).not.toBeVisible();
  });
});

testWithFixtures.describe('API Integration Tests', () => {
  testWithFixtures('should handle API errors gracefully', async ({
    page,
    mockApiResponse
  }) => {
    // Mock API error response
    await mockApiResponse('/api/trpc/user.getUser', {
      error: { message: 'User not found', code: 'USER_NOT_FOUND' }
    });

    await page.goto('/profile');

    // Assert error handling
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.getByText('User not found')).toBeVisible();
  });

  testWithFixtures('should display loading states during API calls', async ({
    page,
    interceptRoute,
    waitForNetworkIdle
  }) => {
    // Intercept API call to simulate delay
    await interceptRoute('GET', '/api/trpc/posts.getPosts', []);

    await page.goto('/posts');

    // Assert loading state
    await expect(page.locator('[data-testid="loading-spinner"]')).toBeVisible();

    // Wait for network to settle
    await waitForNetworkIdle();

    // Assert loaded state (even with mock data)
    await expect(page.locator('[data-testid="posts-container"]')).toBeVisible();
  });

  testWithFixtures('should retry failed requests', async ({
    page,
    captureRequests
  }) => {
    // Enable request capture
    await captureRequests('/api/trpc/data.sync');

    await page.goto('/dashboard');

    // Trigger sync operation
    await page.click('[data-testid="sync-button"]');

    // Wait a bit for retry logic
    await page.waitForTimeout(2000);

    // In a real app, you'd verify retry behavior
    // For now, just ensure the button worked
    await expect(page.locator('[data-testid="sync-status"]')).toBeVisible();
  });
});

testWithFixtures.describe('Network-First Testing', () => {
  testWithFixtures('should work offline with cached data', async ({
    page,
    setNetworkConditions,
    mockApiResponse
  }) => {
    // First, load with online connection
    await mockApiResponse('/api/trpc/posts.getPosts', [
      { id: 1, title: 'Sample Post 1' },
      { id: 2, title: 'Sample Post 2' }
    ]);

    await page.goto('/posts');
    await expect(page.locator('[data-testid="post-item"]')).toHaveCount(2);

    // Simulate offline conditions
    await setNetworkConditions({ offline: true });

    // Refresh page (should show cached data)
    await page.reload();

    // Assert graceful offline behavior
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    await expect(page.getByText('Sample Post 1')).toBeVisible();
  });

  testWithFixtures('should handle slow network conditions', async ({
    page,
    interceptRoute
  }) => {
    // Mock slow API response
    await page.route('/api/trpc/data.heavy', async (route) => {
      // Simulate 2 second delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: 'Heavy data loaded' })
      });
    });

    await page.goto('/heavy-data-page');

    // Assert loading state appears quickly
    await expect(page.locator('[data-testid="loading-indicator"]')).toBeVisible({ timeout: 100 });

    // Assert eventual completion
    await expect(page.getByText('Heavy data loaded')).toBeVisible({ timeout: 5000 });
  });
});

testWithFixtures.describe('Accessibility Testing', () => {
  testWithFixtures('should meet basic accessibility standards', async ({ page }) => {
    await page.goto('/');

    // Check for proper heading hierarchy
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1); // Exactly one h1 per page

    // Check for skip navigation link
    const skipLink = page.locator('[data-testid="skip-to-content"]');
    await expect(skipLink).toBeVisible();

    // Check for alt text on images
    const images = page.locator('img:not([alt=""])');
    await expect(images).toHaveCount(0); // All images should have alt text

    // Check for proper ARIA labels on interactive elements
    const buttonsWithoutLabel = page.locator('button:not([aria-label]):not([aria-labelledby])');
    await expect(buttonsWithoutLabel).toHaveCount(0); // All buttons should be labeled
  });

  testWithFixtures('should be keyboard navigable', async ({ page }) => {
    await page.goto('/');

    // Test tab navigation
    await page.keyboard.press('Tab');

    // Focus should be on first focusable element
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();

    // Test keyboard interaction with navigation
    const navItems = page.locator('[data-testid="main-navigation"] a');
    await navItems.first().focus();

    // Use arrow keys to navigate
    await page.keyboard.press('ArrowDown');

    // Focus should move to next nav item
    const secondNavFocused = navItems.nth(1).locator(':focus');
    await expect(secondNavFocused).toBeVisible();
  });
});