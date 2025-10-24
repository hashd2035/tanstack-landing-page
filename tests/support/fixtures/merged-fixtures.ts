/**
 * Merged Fixtures - Comprehensive Test Infrastructure
 *
 * Combines all fixtures using mergeTests pattern
 * Provides access to auth, network, API request, and user factory capabilities
 * Follows composable fixture architecture principles
 */

import { test as base, mergeTests } from '@playwright/test';
import { test as authFixture, type AuthFixture } from './auth-fixture';
import { test as networkFixture, type NetworkFixture } from './network-fixture';
import { test as apiRequestFixture } from './api-request-fixture';
import { apiRequest, trpcRequest } from '../helpers/api-request';

// API Request Fixture
export const test = base.extend({
  apiRequest: async ({ request }, use) => {
    await use((params) => apiRequest({ request, ...params }));
  },

  trpcRequest: async ({ request }, use) => {
    await use((params) => trpcRequest({ request, ...params }));
  }
});

// Merge all fixtures for comprehensive capabilities
export const testWithFixtures = mergeTests(
  base,
  authFixture,
  networkFixture,
  test as any // API request fixture
);

// Export types for TypeScript support
export type TestFixtures = AuthFixture & NetworkFixture & {
  apiRequest: typeof apiRequest;
  trpcRequest: typeof trpcRequest;
};

// Re-export expect for convenience
export { expect } from '@playwright/test';