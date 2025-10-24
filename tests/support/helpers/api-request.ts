/**
 * Pure API Request Helper
 * Framework-agnostic HTTP helper for test data setup and API testing
 *
 * This function can be used in unit tests, Playwright, or any context
 * Accepts all dependencies explicitly to maintain purity
 */

type ApiRequestParams = {
  request: any; // APIRequestContext from Playwright or similar
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  data?: unknown;
  headers?: Record<string, string>;
};

export async function apiRequest({
  request,
  method,
  url,
  data,
  headers = {}
}: ApiRequestParams): Promise<unknown> {
  const response = await request.fetch(url, {
    method,
    data,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status()} ${errorText}`);
  }

  // Try to parse as JSON, return text if fails
  const contentType = response.headers()['content-type'];
  if (contentType?.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

/**
 * Utility function for common tRPC API calls
 * TanStack specific wrapper for API requests
 */
type TrpcParams = {
  request: any;
  procedure: string;
  input?: unknown;
  method?: 'GET' | 'POST';
};

export async function trpcRequest({
  request,
  procedure,
  input,
  method = 'POST'
}: TrpcParams): Promise<unknown> {
  return apiRequest({
    request,
    method,
    url: `/api/trpc/${procedure}`,
    data: { input }
  });
}