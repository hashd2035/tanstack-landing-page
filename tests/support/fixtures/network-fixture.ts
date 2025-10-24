/**
 * Network Fixture - Network-First Testing Infrastructure
 *
 * Provides network interception and mocking capabilities
 * Follows network-first testing principles: intercept-before-navigate
 * Ensures deterministic test execution
 */

import { test as base } from '@playwright/test';

export type NetworkFixture = {
  interceptRoute: (method: string, url: string, response: unknown) => Promise<void>;
  mockApiResponse: (endpoint: string, data: unknown) => Promise<void>;
  waitForNetworkIdle: () => Promise<void>;
  captureRequests: (url: string) => Promise<any[]>;
  clearInterceptions: () => void;
  setNetworkConditions: (conditions: NetworkConditions) => Promise<void>;
};

export type NetworkConditions = {
  offline?: boolean;
  downloadThroughput?: number;
  uploadThroughput?: number;
  latency?: number;
};

export const test = base.extend<NetworkFixture>({
  interceptRoute: async ({ page }, use) => {
    const interceptedRoutes = new Map<string, unknown>();

    const intercept = async (method: string, url: string, response: unknown) => {
      const routeKey = `${method}:${url}`;

      await page.route(url, (route) => {
        if (route.request().method() === method) {
          interceptedRoutes.set(routeKey, response);
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(response)
          });
        } else {
          route.continue();
        }
      });
    };

    await use(intercept);

    // Cleanup
    for (const [routeKey] of interceptedRoutes) {
      const [method, url] = routeKey.split(':');
      await page.unroute(url);
    }
    interceptedRoutes.clear();
  },

  mockApiResponse: async ({ interceptRoute }, use) => {
    const mockApi = async (endpoint: string, data: unknown) => {
      // Mock common HTTP methods for API endpoints
      await interceptRoute('POST', endpoint, data);
      await interceptRoute('GET', endpoint, data);
    };

    await use(mockApi);
  },

  waitForNetworkIdle: async ({ page }, use) => {
    const waitForIdle = async () => {
      await page.waitForLoadState('networkidle');
      // Additional wait for any remaining fetch operations
      await page.waitForTimeout(500);
    };

    await use(waitForIdle);
  },

  captureRequests: async ({ page }, use) => {
    const capturedRequests: any[] = [];

    const capture = async (url: string) => {
      await page.route(url, (route) => {
        capturedRequests.push({
          url: route.request().url(),
          method: route.request().method(),
          headers: route.request().headers(),
          postData: route.request().postData(),
          timestamp: new Date().toISOString()
        });
        route.continue();
      });

      // Return captured requests for this URL
      return capturedRequests.filter(req => req.url.includes(url));
    };

    await use(capture);
  },

  clearInterceptions: async ({ page }, use) => {
    const clear = async () => {
      // Remove all route handlers
      const routes = await page.context().routes();
      for (const route of routes) {
        try {
          await page.unroute(route.url);
        } catch (error) {
          // Some routes may have been auto-cleaned, ignore errors
        }
      }
    };

    await use(clear);
  },

  setNetworkConditions: async ({ context }, use) => {
    const setConditions = async (conditions: NetworkConditions) => {
      if (conditions.offline) {
        await context.setOffline(true);
      } else if (conditions.downloadThroughput || conditions.uploadThroughput || conditions.latency) {
        // Note: Playwright doesn't directly support network throttling like Cypress
        // This would need to be implemented at the system/network level
        console.warn('Network throttling not directly supported in Playwright');
      }
    };

    await use(setConditions);
  },
});

export { expect } from '@playwright/test';