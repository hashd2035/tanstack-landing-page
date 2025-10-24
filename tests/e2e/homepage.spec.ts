/**
 * Homepage E2E Tests
 *
 * Tests core homepage functionality including:
 * - Page load and rendering
 * - Navigation elements
 * - Featured content display
 *
 * Knowledge Base Reference: test-quality.md
 */

import { test, expect } from '../support/fixtures';

test.describe('Homepage', () => {
  test('should load homepage successfully', async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');

    // Check page title
    await expect(page).toHaveTitle(/Vibecoding|Home/i);

    // Verify core layout elements are present
    await expect(page.locator('[data-testid="header"]')).toBeVisible();
    await expect(page.locator('[data-testid="navigation"]')).toBeVisible();
    await expect(page.locator('[data-testid="footer"]')).toBeVisible();
  });

  test('should display navigation menu', async ({ page }) => {
    await page.goto('/');

    // Check navigation items
    const nav = page.locator('[data-testid="navigation"]');
    await expect(nav.locator('text=Articles')).toBeVisible();
    await expect(nav.locator('text=Directories')).toBeVisible();
  });

  test('should navigate to articles page', async ({ page }) => {
    await page.goto('/');

    // Click articles link
    await page.click('[data-testid="nav-articles"]');

    // Verify navigation
    await page.waitForURL(/\/articles/);
    await expect(page).toHaveURL(/\/articles/);
  });

  test('should display featured content', async ({ page }) => {
    await page.goto('/');

    // Check for featured section
    const featuredSection = page.locator('[data-testid="featured-content"]');
    await expect(featuredSection).toBeVisible();

    // Verify at least one featured item
    const featuredItems = featuredSection.locator('[data-testid^="featured-item"]');
    await expect(featuredItems.first()).toBeVisible();
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/');

    // Check mobile menu exists
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();

    // Check desktop nav is hidden
    await expect(page.locator('[data-testid="desktop-navigation"]')).toBeHidden();
  });

  test('should have no accessibility violations', async ({ page }) => {
    await page.goto('/');

    // Basic accessibility checks
    // - Check for alt text on images
    const images = await page.locator('img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy(); // All images should have alt text
    }

    // - Check for proper heading hierarchy
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1); // Should have exactly one h1
  });
});
