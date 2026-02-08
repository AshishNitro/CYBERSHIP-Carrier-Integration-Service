/**
 * UPS OAuth 2.0 authentication types
 */

export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number; // seconds
  scope?: string;
}

export interface OAuthTokenRequest {
  grant_type: 'client_credentials';
  [key: string]: unknown;
}

export interface CachedToken {
  accessToken: string;
  expiresAt: number; // Unix timestamp
}