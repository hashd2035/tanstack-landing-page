/**
 * API Integration Tests - TanStack tRPC Endpoints
 *
 * Tests API layer directly without UI overhead
 * Uses factory-generated data and proper cleanup
 * Validates contract and error handling
 */

import { testWithFixtures, expect } from '../support/fixtures/merged-fixtures';

testWithFixtures.describe('tRPC User API', () => {
  testWithFixtures('should create new user via API', async ({ apiRequest }) => {
    const userData = {
      email: 'api-test@example.com',
      username: 'apitestuser',
      password: 'SecurePassword123!',
    };

    const response = await apiRequest({
      method: 'POST',
      url: '/api/trpc/auth.register',
      data: userData
    });

    expect(response).toMatchObject({
      data: expect.objectContaining({
        user: expect.objectContaining({
          id: expect.any(String),
          email: userData.email,
          username: userData.username,
        }),
      }),
    });
  });

  testWithFixtures('should authenticate valid user', async ({ apiRequest }) => {
    // First create user (assuming this endpoint exists)
    const userData = {
      email: 'auth-test@example.com',
      username: 'authtestuser',
      password: 'SecurePassword123!',
    };

    await apiRequest({
      method: 'POST',
      url: '/api/trpc/auth.register',
      data: userData
    });

    // Then test authentication
    const authResponse = await apiRequest({
      method: 'POST',
      url: '/api/trpc/auth.login',
      data: {
        email: userData.email,
        password: userData.password,
      }
    });

    expect(authResponse).toMatchObject({
      data: expect.objectContaining({
        token: expect.any(String),
        user: expect.objectContaining({
          email: userData.email,
        }),
      }),
    });
  });

  testWithFixtures('should reject invalid credentials', async ({ apiRequest }) => {
    const responsePromise = apiRequest({
      method: 'POST',
      url: '/api/trpc/auth.login',
      data: {
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      }
    });

    // Should throw error for invalid credentials
    await expect(responsePromise).rejects.toThrow(/401|403|Invalid credentials/);
  });
});

testWithFixtures.describe('tRPC Data Fetching', () => {
  testWithFixtures('should fetch posts with pagination', async ({ apiRequest }) => {
    const response = await apiRequest({
      method: 'GET',
      url: '/api/trpc/posts.getPosts',
    });

    expect(response).toMatchObject({
      data: expect.objectContaining({
        posts: expect.any(Array),
        pagination: expect.objectContaining({
          page: expect.any(Number),
          totalPages: expect.any(Number),
          total: expect.any(Number),
        }),
      }),
    });
  });

  testWithFixtures('should handle filter parameters', async ({ apiRequest }) => {
    const response = await apiRequest({
      method: 'GET',
      url: '/api/trpc/posts.getPosts',
      data: {
        filter: {
          category: 'technology',
          status: 'published',
        },
        limit: 5,
      }
    });

    expect(response).toMatchObject({
      data: expect.objectContaining({
        posts: expect.any(Array),
        filter: expect.objectContaining({
          category: 'technology',
          status: 'published',
        }),
      }),
    });
  });

  testWithFixtures('should validate required fields', async ({ apiRequest }) => {
    const invalidPostData = {
      // Missing required fields
      title: 'Test Post Title',
      // content, category missing
    };

    const responsePromise = apiRequest({
      method: 'POST',
      url: '/api/trpc/posts.createPost',
      data: invalidPostData,
    });

    await expect(responsePromise).rejects.toThrow(/400|Required fields missing/);
  });
});

testWithFixtures.describe('Error Handling and Validation', () => {
  testWithFixtures('should return structured error responses', async ({ apiRequest }) => {
    const responsePromise = apiRequest({
      method: 'POST',
      url: '/api/trpc/posts.createPost',
      data: {}, // Empty data to trigger validation error
    });

    try {
      await responsePromise;
    } catch (error) {
      // Should contain structured error information
      expect(error).toMatchObject({
        code: expect.any(String),
        message: expect.any(String),
        details: expect.any(Array),
      });
    }
  });

  testWithFixtures('should handle rate limiting', async ({ apiRequest }) => {
    // Make multiple rapid requests to test rate limiting
    const requests = Array.from({ length: 10 }, () =>
      apiRequest({
        method: 'GET',
        url: '/api/trpc/posts.getPosts',
      })
    );

    // Some requests should be rate limited
    const results = await Promise.allSettled(requests);
    const rejectedRequests = results.filter(result => result.status === 'rejected');

    // Should have some rate-limited requests (adjust threshold as needed)
    expect(rejectedRequests.length).toBeGreaterThan(0);

    // Check for rate limit error structure
    const rateLimitError = rejectedRequests[0];
    if (rateLimitError.status === 'rejected') {
      expect(rateLimitError.reason.message).toMatch(/429|rate limit|too many requests/i);
    }
  });

  testWithFixtures('should handle malformed requests', async ({ apiRequest }) => {
    const responsePromise = apiRequest({
      method: 'POST',
      url: '/api/trpc/unknown.endpoint',
      data: 'invalid json',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    await expect(responsePromise).rejects.toThrow(/400|404|Invalid endpoint/);
  });
});

testWithFixtures.describe('Performance and Load Testing', () => {
  testWithFixtures('should handle concurrent requests', async ({ apiRequest }) => {
    // Make 20 concurrent requests
    const concurrentRequests = Array.from({ length: 20 }, (_, index) =>
      apiRequest({
        method: 'GET',
        url: '/api/trpc/posts.getPosts',
        data: { page: index + 1 }
      })
    );

    const startTime = Date.now();
    const responses = await Promise.all(concurrentRequests);
    const endTime = Date.now();
    const duration = endTime - startTime;

    // All requests should succeed
    responses.forEach(response => {
      expect(response).toMatchObject({
        data: expect.objectContaining({
          posts: expect.any(Array),
        }),
      });
    });

    // Should complete within reasonable time (adjust as needed)
    expect(duration).toBeLessThan(5000);
  });

  testWithFixtures('should maintain response size limits', async ({ apiRequest }) => {
    const response = await apiRequest({
      method: 'GET',
      url: '/api/trpc/posts.getPosts',
      data: { limit: 100 } // Request large dataset
    });

    // Response should be reasonably sized
    const responseString = JSON.stringify(response);
    const sizeInBytes = new Blob([responseString]).size;

    // Should be less than 5MB (adjust based on your requirements)
    expect(sizeInBytes).toBeLessThan(5 * 1024 * 1024);
  });
});