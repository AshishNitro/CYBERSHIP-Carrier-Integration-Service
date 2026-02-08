/**
 * HTTP client types and interfaces
 */

import {
  ExternalServiceError,
  AuthenticationError,
  RateLimitError,
  ForbiddenError,
  ValidationError,
} from '../domain/errors';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/**
 * Create the appropriate error type based on HTTP status code.
 * Shared between HttpClient and HttpClientMock for consistency.
 * 
 * Expects error response data in the format:
 * { response: { errors: [...], statusCode: "...", statusDescription: "..." } }
 */
export function createErrorForStatus(
  status: number,
  statusText: string,
  data?: Record<string, unknown>
): never {
  // Extract error details from CommonErrorResponse wrapper
  const commonErrorResponse = data?.response as any;
  const errorMessage = commonErrorResponse?.statusDescription ||
                       (commonErrorResponse?.errors?.[0]?.message) ||
                       statusText ||
                       'Unknown error';

  const details = {
    statusCode: status,
    errorResponse: data,
  };

  if (status === 400) {
    throw new ValidationError(`Invalid Request: ${errorMessage}`, details);
  }
  if (status === 401) {
    throw new AuthenticationError(`Unauthorized: ${errorMessage}`, details);
  }
  if (status === 403) {
    throw new ForbiddenError(`Blocked Merchant: ${errorMessage}`, details);
  }
  if (status === 429) {
    throw new RateLimitError(`Rate Limit Exceeded: ${errorMessage}`, details);
  }

  throw new ExternalServiceError(`HTTP ${status}: ${errorMessage}`, status, details);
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