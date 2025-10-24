/**
 * API Request Fixture
 *
 * Wraps pure API helper functions as Playwright fixtures
 * Provides both generic API and tRPC-specific request capabilities
 */

import { test as base } from '@playwright/test';
import { apiRequest, trpcRequest } from '../helpers/api-request';

export type ApiRequestFixture = {
  apiRequest: (params: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    url: string;
    data?: unknown;
    headers?: Record<string, string>;
  }) => Promise<unknown>;
  trpcRequest: (params: {
    procedure: string;
    input?: unknown;
    method?: 'GET' | 'POST';
  }) => Promise<unknown>;
};

export const test = base.extend<ApiRequestFixture>({
  apiRequest: async ({ request }, use) => {
    await use((params) => apiRequest({ request, ...params }));
  },

  trpcRequest: async ({ request }, use) => {
    await use((params) => trpcRequest({ request, ...params }));
  }
});

export { expect } from '@playwright/test';