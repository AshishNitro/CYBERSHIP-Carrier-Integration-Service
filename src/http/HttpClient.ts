/**
 * Generic HTTP client for making external API calls.
 * Handles errors, timeouts, and provides structured responses.
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { TimeoutError, ExternalServiceError } from '../domain/errors';
import { createErrorForStatus } from './types';

export interface HttpRequestConfig extends AxiosRequestConfig {
  headers?: Record<string, string>;
}

export class HttpClient {
  private client: AxiosInstance;

  constructor(baseURL: string = '', timeout: number = 30000) {
    this.client = axios.create({
      baseURL,
      timeout,
      validateStatus: () => true, // Don't throw on any status code
    });
  }

  /**
   * Make a GET request
   */
  public async get<T>(url: string, config?: HttpRequestConfig): Promise<T> {
    return this.request<T>('GET', url, undefined, config);
  }

  /**
   * Make a POST request
   */
  public async post<T>(
    url: string,
    data?: unknown,
    config?: HttpRequestConfig
  ): Promise<T> {
    return this.request<T>('POST', url, data, config);
  }

  /**
   * Make a PUT request
   */
  public async put<T>(
    url: string,
    data?: unknown,
    config?: HttpRequestConfig
  ): Promise<T> {
    return this.request<T>('PUT', url, data, config);
  }

  /**
   * Make a DELETE request
   */
  public async delete<T>(url: string, config?: HttpRequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, undefined, config);
  }

  /**
   * Internal request handler
   */
  private async request<T>(
    method: string,
    url: string,
    data?: unknown,
    config?: HttpRequestConfig
  ): Promise<T> {
    try {
      const response = await this.client.request({
        method: method as any,
        url,
        data,
        ...config,
      } as any) as any;

      // Handle HTTP error status codes with appropriate error types
      if (response.status >= 400) {
        createErrorForStatus(
          response.status,
          response.statusText,
          response.data as Record<string, unknown>
        );
      }

      return response.data as T;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.handleAxiosError(error);
      }
      throw error;
    }
  }

  /**
   * Handle axios-specific errors
   */
  private handleAxiosError(error: AxiosError): never {
    if (error.code === 'ECONNABORTED') {
      throw new TimeoutError('Request timeout', {
        url: error.config?.url,
        timeout: error.config?.timeout,
      });
    }

    if (error.response) {
      // Server responded with error status
      createErrorForStatus(
        error.response.status,
        error.response.statusText,
        error.response.data as Record<string, unknown>
      );
    }

    if (error.request) {
      // Request made but no response
      throw new ExternalServiceError(
        'No response from server',
        502,
        { url: error.config?.url }
      );
    }

    // Error in request setup
    throw new ExternalServiceError(`Request error: ${error.message}`, 500);
  }
}