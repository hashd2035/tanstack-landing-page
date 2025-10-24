/**
 * User Factory
 *
 * Creates test users with automatic cleanup.
 * Uses faker for realistic test data with override support.
 *
 * Knowledge Base Reference: data-factories.md
 * Pattern: Faker-based factories with API seeding and auto-cleanup
 */

import { faker } from '@faker-js/faker';
import type { APIRequestContext } from '@playwright/test';

export interface UserInput {
  email?: string;
  password?: string;
  username?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface User {
  id: string;
  email: string;
  password?: string; // Only available after creation
  username?: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
}

/**
 * User Factory Class
 *
 * Usage:
 * const factory = new UserFactory(request);
 * const user = await factory.createUser({ email: 'custom@example.com' });
 * // ... test logic
 * await factory.cleanup(); // Delete all created users
 */
export class UserFactory {
  private request: APIRequestContext;
  private createdUsers: string[] = [];

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /**
   * Create a test user with automatic tracking for cleanup
   *
   * @param overrides - Override default faker-generated values
   * @returns Created user object with credentials
   */
  async createUser(overrides: UserInput = {}): Promise<User> {
    const userData = {
      email: overrides.email || faker.internet.email(),
      password: overrides.password || this.generateSecurePassword(),
      username: overrides.username || faker.internet.username(),
      bio: overrides.bio || faker.person.bio(),
      avatarUrl: overrides.avatarUrl || faker.image.avatar(),
    };

    try {
      // Call tRPC endpoint to create user
      const response = await this.request.post(
        `${process.env.API_URL}/auth.register`,
        {
          data: {
            email: userData.email,
            password: userData.password,
            username: userData.username,
          },
        }
      );

      if (!response.ok()) {
        throw new Error(
          `Failed to create user: ${response.status()} ${await response.text()}`
        );
      }

      const result = await response.json();
      const user: User = {
        id: result.user.id,
        email: userData.email,
        password: userData.password, // Store for login tests
        username: userData.username,
        bio: userData.bio,
        avatarUrl: userData.avatarUrl,
        createdAt: result.user.createdAt,
      };

      // Track for cleanup
      this.createdUsers.push(user.id);

      return user;
    } catch (error) {
      console.error('User factory creation failed:', error);
      throw error;
    }
  }

  /**
   * Create multiple users with automatic cleanup tracking
   *
   * @param count - Number of users to create
   * @param overrides - Shared overrides for all users
   * @returns Array of created users
   */
  async createMultiple(
    count: number,
    overrides: UserInput = {}
  ): Promise<User[]> {
    const users: User[] = [];
    for (let i = 0; i < count; i++) {
      users.push(await this.createUser(overrides));
    }
    return users;
  }

  /**
   * Create an admin user with elevated privileges
   */
  async createAdmin(overrides: UserInput = {}): Promise<User> {
    const user = await this.createUser({
      ...overrides,
      email: overrides.email || `admin-${faker.internet.email()}`,
    });

    // Promote to admin via API
    await this.request.post(`${process.env.API_URL}/users.setRole`, {
      data: {
        userId: user.id,
        role: 'admin',
      },
    });

    return user;
  }

  /**
   * Generate secure password meeting validation requirements
   */
  private generateSecurePassword(): string {
    return faker.internet.password({
      length: 12,
      memorable: false,
      pattern: /[A-Za-z0-9!@#$%^&*]/,
    });
  }

  /**
   * Cleanup all users created by this factory
   * Automatically called after each test via fixture
   */
  async cleanup(): Promise<void> {
    for (const userId of this.createdUsers) {
      try {
        await this.request.delete(`${process.env.API_URL}/users.delete`, {
          data: { userId },
        });
      } catch (error) {
        console.warn(`Failed to delete user ${userId}:`, error);
        // Continue cleanup even if one fails
      }
    }
    this.createdUsers = [];
  }
}
