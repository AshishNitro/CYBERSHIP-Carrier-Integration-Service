/**
 * UPS OAuth 2.0 client credentials flow implementation.
 * Handles token acquisition, caching, and automatic refresh.
 */

import { HttpClient } from '../../../http/HttpClient';
import { OAuthTokenResponse, CachedToken } from './types';
import { AuthenticationError } from '../../../domain/errors';
import { getConfig } from '../../../config';

const CONFIG = getConfig();
const BUFFER_SECONDS = 60; // Refresh token 60 seconds before expiry

export class OAuthManager {
  private httpClient: HttpClient;
  private cachedToken: CachedToken | null = null;
  private clientId: string;
  private clientSecret: string;
  private tokenUrl: string;
  private refreshPromise: Promise<string> | null = null;

  constructor(
    clientId: string = CONFIG.UPS_OAUTH_CLIENT_ID,
    clientSecret: string = CONFIG.UPS_OAUTH_CLIENT_SECRET,
    tokenUrl: string = CONFIG.UPS_OAUTH_URL
  ) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.tokenUrl = tokenUrl;
    this.httpClient = new HttpClient();

    // Validate credentials
    if (!this.clientId || !this.clientSecret) {
      throw new AuthenticationError(
        'UPS OAuth credentials not configured. Set UPS_OAUTH_CLIENT_ID and UPS_OAUTH_CLIENT_SECRET.'
      );
    }
  }

  /**
   * Get a valid access token.
   * Returns cached token if valid, otherwise acquires a new one.
   */
  public async getToken(): Promise<string> {
    // If we have a valid cached token, return it
    if (this.isTokenValid()) {
      return this.cachedToken!.accessToken;
    }

    // If a refresh is already in progress, wait for it
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    // Otherwise, acquire a new token
    this.refreshPromise = this.acquireToken();
    try {
      const token = await this.refreshPromise;
      return token;
    } finally {
      this.refreshPromise = null;
    }
  }

  /**
   * Check if the cached token is still valid.
   */
  private isTokenValid(): boolean {
    if (!this.cachedToken) {
      return false;
    }

    // Check if token has not expired + buffer
    const now = Date.now();
    const bufferMs = BUFFER_SECONDS * 1000;
    return this.cachedToken.expiresAt - bufferMs > now;
  }

  /**
   * Acquire a new token from UPS OAuth endpoint.
   */
  private async acquireToken(): Promise<string> {
    try {
      // OAuth 2.0 client-credentials requires form body, not query params
      const formBody = new URLSearchParams({
        grant_type: 'client_credentials',
      }).toString();

      const response = await this.httpClient.post<OAuthTokenResponse>(
        this.tokenUrl,
        formBody,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
          },
        }
      );

      // Cache the token with expiry time
      const expiresInMs = response.expires_in * 1000;
      this.cachedToken = {
        accessToken: response.access_token,
        expiresAt: Date.now() + expiresInMs,
      };

      return this.cachedToken.accessToken;
    } catch (error) {
      throw new AuthenticationError(
        'Failed to acquire UPS OAuth token',
        { originalError: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  /**
   * Manually clear the cached token (e.g., after token revocation).
   */
  public clearToken(): void {
    this.cachedToken = null;
  }
}