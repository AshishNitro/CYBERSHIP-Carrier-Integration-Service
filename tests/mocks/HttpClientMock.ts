/**
 * Mock HTTP Client for testing.
 * Allows stubbing API responses and errors without making real network calls.
 */

import { HttpClient, HttpRequestConfig } from '../../src/http/HttpClient';
import { createErrorForStatus } from '../../src/http/types';
import { ExternalServiceError, TimeoutError } from '../../src/domain/errors';

export class HttpClientMock extends HttpClient {
  private mockResponses: Map<string, unknown> = new Map();
  private mockErrors: Map<string, { statusCode: number; data?: unknown }> = new Map();
  private shouldTimeout = false;
  private timeoutUrl: string | null = null;

  constructor() {
    super('http://mock-api.local');
  }

  /**
   * Setup a successful mock response for a URL.
   */
  public mockResponse<T>(url: string, response: T): void {
    this.mockResponses.set(url, response);
    this.mockErrors.delete(url); // Clear any error mock
    this.shouldTimeout = false;
    this.timeoutUrl = null;
  }

  /**
   * Setup an error response for a URL.
   */
  public mockError(url: string, statusCode: number, data?: unknown): void {
    this.mockErrors.set(url, { statusCode, data });
    this.mockResponses.delete(url); // Clear any success mock
    this.shouldTimeout = false;
    this.timeoutUrl = null;
  }

  /**
   * Setup next request to timeout.
   * @param urlOptional - If provided, only timeout for this URL (lets OAuth succeed first)
   */
  public mockTimeout(urlOptional?: string): void {
    this.shouldTimeout = true;
    this.timeoutUrl = urlOptional ?? null;
  }

  /**
   * Clear all mocks.
   */
  public clearMocks(): void {
    this.mockResponses.clear();
    this.mockErrors.clear();
    this.shouldTimeout = false;
    this.timeoutUrl = null;
  }

  /**
   * Override post method for testing.
   */
  public async post<T>(
    url: string,
    data?: unknown,
    config?: HttpRequestConfig
  ): Promise<T> {
    if (this.shouldTimeout && (!this.timeoutUrl || url.includes(this.timeoutUrl))) {
      this.shouldTimeout = false;
      this.timeoutUrl = null;
      throw new TimeoutError('Request timeout (mocked)');
    }

    const error = this.mockErrors.get(url);
    if (error) {
      createErrorForStatus(
        error.statusCode,
        'Mock Error',
        error.data as Record<string, unknown>
      );
    }

    const response = this.mockResponses.get(url);
    if (response) {
      return response as T;
    }

    throw new ExternalServiceError(`No mock response for URL: ${url}`, 500);
  }

  /**
   * Override get method for testing.
   */
  public async get<T>(url: string, config?: HttpRequestConfig): Promise<T> {
    if (this.shouldTimeout && (!this.timeoutUrl || url.includes(this.timeoutUrl))) {
      this.shouldTimeout = false;
      this.timeoutUrl = null;
      throw new TimeoutError('Request timeout (mocked)');
    }

    const error = this.mockErrors.get(url);
    if (error) {
      createErrorForStatus(
        error.statusCode,
        'Mock Error',
        error.data as Record<string, unknown>
      );
    }

    const response = this.mockResponses.get(url);
    if (response) {
      return response as T;
    }

    throw new ExternalServiceError(`No mock response for URL: ${url}`, 500);
  }
}