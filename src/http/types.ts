/**
 * HTTP client types and interfaces
 */

import {
  ExternalServiceError,
  AuthenticationError,
  RateLimitError,
} from '../domain/errors';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/**
 * Create the appropriate error type based on HTTP status code.
 * Shared between HttpClient and HttpClientMock for consistency.
 */
export function createErrorForStatus(
  status: number,
  statusText: string,
  data?: Record<string, unknown>
): never {
  const message = `HTTP ${status}: ${statusText || 'Unknown error'}`;

  if (status === 401) {
    throw new AuthenticationError(message, data);
  }
  if (status === 429) {
    throw new RateLimitError(message, data);
  }

  throw new ExternalServiceError(message, status, data);
}

export interface HttpRequest {
  method: HttpMethod;
  url: string;
  headers?: Record<string, string>;
  data?: unknown;
  params?: Record<string, unknown>;
}

export interface HttpResponse<T = unknown> {
  status: number;
  statusText: string;
  data: T;
  headers: Record<string, string>;
}

export interface HttpError {
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}