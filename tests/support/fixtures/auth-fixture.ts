/**
 * Authentication Fixture
 *
 * Provides fast API-based authentication for tests
 * Uses cookies/storage for state management instead of slow UI login
 * Follows network-first testing principles
 */

import { test as base } from '@playwright/test';
import { UserFactory } from './factories/user-factory';

export type AuthFixture = {
  userFactory: UserFactory;
  loginAs: (email: string, password?: string) => Promise<void>;
  loginAsAdmin: () => Promise<void>;
  loginAsUser: (user: { email: string; password?: string }) => Promise<void>;
  logout: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
};

export const test = base.extend<AuthFixture>({
  // User factory instance for creating test users
  userFactory: async ({ request }, use) => {
    const factory = new UserFactory(request);
    await use(factory);
    await factory.cleanup(); // Auto-cleanup after test
  },

  // Fast login using API instead of UI
  loginAs: async ({ context, request }, use) => {
    const login = async (email: string, password?: string) => {
      // Call login API
      const response = await request.post('/api/trpc/auth.login', {
        data: { email, password: password || 'password123' }
      });

      if (!response.ok()) {
        throw new Error(`Login failed: ${response.status()}`);
      }

      const result = await response.json();
      const token = result.data?.token;

      if (!token) {
        throw new Error('No token received from login API');
      }

      // Set auth cookie for subsequent requests
      await context.addCookies([
        {
          name: 'auth-token',
          value: token,
          domain: 'localhost',
          path: '/',
          httpOnly: true,
          secure: false, // for localhost
        }
      ]);

      // Also set localStorage for client-side auth
      await context.evaluate(() => {
        localStorage.setItem('auth-token', token);
      });
    };

    await use(login);
  },

  // Convenience method for admin login
  loginAsAdmin: async ({ loginAs, userFactory }, use) => {
    const loginAdmin = async () => {
      const admin = await userFactory.createAdmin();
      await loginAs(admin.email, admin.password);
    };

    await use(loginAdmin);
  },

  // Login with specific user object
  loginAsUser: async ({ loginAs }, use) => {
    const loginWithUser = async (user: { email: string; password?: string }) => {
      await loginAs(user.email, user.password);
    };

    await use(loginWithUser);
  },

  // Logout functionality
  logout: async ({ context, request }, use) => {
    const logout = async () => {
      // Call logout API
      await request.post('/api/trpc/auth.logout');

      // Clear cookies and storage
      await context.clearCookies();
      await context.evaluate(() => {
        localStorage.removeItem('auth-token');
        sessionStorage.removeItem('auth-token');
      });
    };

    await use(logout);
  },

  // Get current auth token for debugging
  getAuthToken: async ({ context }, use) => {
    const getToken = async () => {
      const cookies = await context.cookies();
      const authCookie = cookies.find(cookie => cookie.name === 'auth-token');
      return authCookie?.value || null;
    };

    await use(getToken);
  },
});

// Export the enhanced test with auth capabilities
export { expect } from '@playwright/test';