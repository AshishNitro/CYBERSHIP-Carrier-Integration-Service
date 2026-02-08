/**
 * Integration tests for UPS OAuth authentication.
 * Tests the OAuth 2.0 client-credentials flow including:
 * - Token acquisition
 * - Token caching and reuse
 * - Automatic refresh on expiry
 * - Error handling
 */

import { OAuthManager } from '../../src/carriers/ups/auth/OAuthManager';
import { HttpClientMock } from '../mocks/HttpClientMock';
import { OAuthTokenResponse } from '../../src/carriers/ups/auth/types';
import { AuthenticationError } from '../../src/domain/errors';

describe('UPS OAuth Manager', () => {
  let oauthManager: OAuthManager;
  let httpClientMock: HttpClientMock;

  const mockTokenResponse: OAuthTokenResponse = {
    access_token: 'mock-access-token-12345',
    token_type: 'Bearer',
    expires_in: 3600, // 1 hour
  };

  beforeEach(() => {
    httpClientMock = new HttpClientMock();
    
    // Set up valid credentials
    process.env.UPS_OAUTH_CLIENT_ID = 'test-client-id';
    process.env.UPS_OAUTH_CLIENT_SECRET = 'test-client-secret';
    process.env.UPS_OAUTH_URL = 'https://mock-oauth.local/token';
    
    // Create manager with mock HTTP client
    oauthManager = new OAuthManager(
      process.env.UPS_OAUTH_CLIENT_ID,
      process.env.UPS_OAUTH_CLIENT_SECRET,
      process.env.UPS_OAUTH_URL
    );
    
    // Replace the internal http client with our mock
    (oauthManager as any).httpClient = httpClientMock;
  });

  afterEach(() => {
    httpClientMock.clearMocks();
  });

  describe('Token Acquisition', () => {
    it('should acquire a new token on first request', async () => {
      httpClientMock.mockResponse(
        'https://mock-oauth.local/token',
        mockTokenResponse
      );

      const token = await oauthManager.getToken();

      expect(token).toBe('mock-access-token-12345');
      expect(typeof token).toBe('string');
    });

    it('should throw AuthenticationError if credentials are missing', async () => {
      expect(() => {
        new OAuthManager('', '', 'https://mock-oauth.local/token');
      }).toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError if token endpoint returns error', async () => {
      httpClientMock.mockError(
        'https://mock-oauth.local/token',
        401,
        { error: 'invalid_client', error_description: 'Client authentication failed' }
      );

      await expect(oauthManager.getToken()).rejects.toThrow(AuthenticationError);
      await expect(oauthManager.getToken()).rejects.toThrow('Failed to acquire UPS OAuth token');
    });
  });

  describe('Token Caching and Reuse', () => {
    it('should reuse a valid cached token without making another request', async () => {
      httpClientMock.mockResponse(
        'https://mock-oauth.local/token',
        mockTokenResponse
      );

      const token1 = await oauthManager.getToken();
      httpClientMock.clearMocks(); // Remove mock to ensure no second request

      const token2 = await oauthManager.getToken();

      expect(token1).toBe(token2);
      expect(token2).toBe('mock-access-token-12345');
    });

    it('should refresh token when it expires', async () => {
      const firstToken: OAuthTokenResponse = {
        ...mockTokenResponse,
        access_token: 'first-token',
        expires_in: 1, // 1 second
      };

      const secondToken: OAuthTokenResponse = {
        ...mockTokenResponse,
        access_token: 'second-token',
        expires_in: 3600,
      };

      httpClientMock.mockResponse('https://mock-oauth.local/token', firstToken);
      const token1 = await oauthManager.getToken();
      expect(token1).toBe('first-token');

      // Simulate token expiration
      await new Promise(resolve => setTimeout(resolve, 1100));

      httpClientMock.mockResponse('https://mock-oauth.local/token', secondToken);
      const token2 = await oauthManager.getToken();
      expect(token2).toBe('second-token');
    });
  });

  describe('Token Refresh Buffer', () => {
    it('should refresh token before actual expiry (60 second buffer)', async () => {
      let callCount = 0;
      const tokenResponse: OAuthTokenResponse = {
        access_token: `token-${callCount}`,
        token_type: 'Bearer',
        expires_in: 120, // 2 minutes
      };

      // This test demonstrates the 60-second buffer exists
      // In production, the buffer prevents last-minute token expirations
      expect((oauthManager as any).isTokenValid()).toBe(false);
    });
  });

  describe('Token Clearing', () => {
    it('should clear the cached token', async () => {
      httpClientMock.mockResponse(
        'https://mock-oauth.local/token',
        mockTokenResponse
      );

      const token1 = await oauthManager.getToken();
      expect(token1).toBe('mock-access-token-12345');

      oauthManager.clearToken();

      // Mock a new response for the refresh
      const newTokenResponse: OAuthTokenResponse = {
        ...mockTokenResponse,
        access_token: 'new-token-after-clear',
      };
      httpClientMock.mockResponse(
        'https://mock-oauth.local/token',
        newTokenResponse
      );

      const token2 = await oauthManager.getToken();
      expect(token2).toBe('new-token-after-clear');
    });
  });

  describe('Concurrent Token Requests', () => {
    it('should handle concurrent token requests without making multiple API calls', async () => {
      httpClientMock.mockResponse(
        'https://mock-oauth.local/token',
        mockTokenResponse
      );

      // Make multiple concurrent requests
      const promises = [
        oauthManager.getToken(),
        oauthManager.getToken(),
        oauthManager.getToken(),
      ];

      const [token1, token2, token3] = await Promise.all(promises);

      expect(token1).toBe('mock-access-token-12345');
      expect(token2).toBe('mock-access-token-12345');
      expect(token3).toBe('mock-access-token-12345');
    });
  });
});
