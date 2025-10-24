/**
 * Wait Helper Functions
 *
 * Deterministic wait strategies to avoid flakiness.
 *
 * Knowledge Base Reference: network-first.md, timing-debugging.md
 */

import type { Page } from '@playwright/test';

/**
 * Wait for network to be idle
 *
 * Useful after navigation or form submission.
 *
 * @param page - Playwright page object
 * @param timeout - Maximum wait time (default: 30s)
 */
export async function waitForNetworkIdle(
  page: Page,
  timeout = 30000
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Wait for API response
 *
 * @param page - Playwright page object
 * @param urlPattern - URL pattern to match (string or regex)
 * @param timeout - Maximum wait time (default: 30s)
 * @returns Response object
 */
export async function waitForAPIResponse(
  page: Page,
  urlPattern: string | RegExp,
  timeout = 30000
) {
  return await page.waitForResponse(
    (response) => {
      const url = response.url();
      const matches =
        typeof urlPattern === 'string'
          ? url.includes(urlPattern)
          : urlPattern.test(url);
      return matches && response.status() === 200;
    },
    { timeout }
  );
}

/**
 * Wait for element to be stable (no animations or layout shifts)
 *
 * @param page - Playwright page object
 * @param selector - Element selector
 * @param timeout - Maximum wait time (default: 15s)
 */
export async function waitForStable(
  page: Page,
  selector: string,
  timeout = 15000
): Promise<void> {
  const element = page.locator(selector);
  await element.waitFor({ state: 'visible', timeout });

  // Wait for element position to stabilize
  let previousBox = await element.boundingBox();
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    await page.waitForTimeout(100); // Small delay
    const currentBox = await element.boundingBox();

    if (
      previousBox &&
      currentBox &&
      previousBox.x === currentBox.x &&
      previousBox.y === currentBox.y &&
      previousBox.width === currentBox.width &&
      previousBox.height === currentBox.height
    ) {
      // Element is stable
      return;
    }

    previousBox = currentBox;
    attempts++;
  }

  // If we get here, element might still be animating, but we've waited long enough
  console.warn(
    `Element ${selector} did not stabilize after ${maxAttempts} attempts`
  );
}

/**
 * Wait for client-side hydration to complete
 *
 * For TanStack Start apps with SSR, ensures React has hydrated before interaction.
 *
 * @param page - Playwright page object
 */
export async function waitForHydration(page: Page): Promise<void> {
  // Wait for React to hydrate by checking for data-reactroot or similar
  await page.waitForFunction(() => {
    // Check if React has hydrated by looking for interactive elements
    return document.querySelectorAll('[data-hydrated]').length > 0;
  });
}
