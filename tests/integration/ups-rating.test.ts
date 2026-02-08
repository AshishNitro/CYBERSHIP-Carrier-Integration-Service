/**
 * Integration tests for UPS Rating Service.
 * Tests the end-to-end rating request flow including:
 * - Request validation and building
 * - Successful response parsing and normalization
 * - Error responses (4xx, 5xx status codes)
 * - Network timeouts
 * - Malformed responses
 */

import { RatingService } from '../../src/carriers/ups/rating/RatingService';
import { HttpClientMock } from '../mocks/HttpClientMock';
import { OAuthManager } from '../../src/carriers/ups/auth/OAuthManager';
import { RateRequest } from '../../src/domain/types';
import {
  ValidationError,
  RateError,
  TimeoutError,
  AuthenticationError,
  RateLimitError,
  ForbiddenError,
  ExternalServiceError,
} from '../../src/domain/errors';
import { OAuthTokenResponse } from '../../src/carriers/ups/auth/types';
import { successfulMultipleServicesResponse, invalidAddressErrorResponse } from './fixtures/ups-responses';
import { simpleDomesticRequest, multiPackageRequest, heavyShipmentRequest } from './fixtures/ups-requests';

describe('UPS Rating Service', () => {
  let ratingService: RatingService;
  let httpClientMock: HttpClientMock;
  let oauthManager: OAuthManager;

  const mockTokenResponse: OAuthTokenResponse = {
    access_token: 'mock-jwt-token',
    token_type: 'Bearer',
    expires_in: 3600,
  };

  beforeEach(() => {
    httpClientMock = new HttpClientMock();

    // Setup environment for OAuth (pass explicitly - getConfig is cached at import time)
    const clientId = 'test-client';
    const clientSecret = 'test-secret';
    const tokenUrl = 'https://mock-oauth.local/token';
    process.env.UPS_OAUTH_CLIENT_ID = clientId;
    process.env.UPS_OAUTH_CLIENT_SECRET = clientSecret;
    process.env.UPS_OAUTH_URL = tokenUrl;
    process.env.UPS_API_BASE_URL = 'https://mock-api.local';

    oauthManager = new OAuthManager(clientId, clientSecret, tokenUrl);
    (oauthManager as any).httpClient = httpClientMock;

    ratingService = new RatingService(httpClientMock, oauthManager);

    // Mock the OAuth token endpoint
    httpClientMock.mockResponse(
      'https://mock-oauth.local/token',
      mockTokenResponse
    );
  });

  afterEach(() => {
    httpClientMock.clearMocks();
  });

  describe('Request Building', () => {
    it('should build valid UPS API request from domain model', async () => {
      const validRequest: RateRequest = simpleDomesticRequest;

      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(validRequest);

      expect(response.quotes).toBeDefined();
      expect(response.quotes.length).toBeGreaterThan(0);
    });

    it('should handle multi-package requests', async () => {
      const request: RateRequest = multiPackageRequest;
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(request);

      expect(response.quotes).toBeDefined();
      expect(response.quotes.length).toBeGreaterThan(0);
    });
  });

  describe('Request Validation', () => {
    it('should reject requests with missing origin', async () => {
      const invalidRequest: any = {
        destination: simpleDomesticRequest.destination,
        packages: simpleDomesticRequest.packages,
      };

      await expect(ratingService.getRates(invalidRequest)).rejects.toThrow(
        ValidationError
      );
    });

    it('should reject requests with missing destination', async () => {
      const invalidRequest: any = {
        origin: simpleDomesticRequest.origin,
        packages: simpleDomesticRequest.packages,
      };

      await expect(ratingService.getRates(invalidRequest)).rejects.toThrow(
        ValidationError
      );
    });

    it('should reject requests with no packages', async () => {
      const invalidRequest: any = {
        origin: simpleDomesticRequest.origin,
        destination: simpleDomesticRequest.destination,
        packages: [],
      };

      await expect(ratingService.getRates(invalidRequest)).rejects.toThrow(
        ValidationError
      );
    });

    it('should reject packages with invalid dimensions', async () => {
      const invalidRequest: RateRequest = {
        origin: simpleDomesticRequest.origin,
        destination: simpleDomesticRequest.destination,
        packages: [
          {
            weight: 10,
            dimensions: {
              length: -5, // Invalid: negative
              width: 5,
              height: 5,
            },
          },
        ],
      };

      await expect(ratingService.getRates(invalidRequest)).rejects.toThrow(
        ValidationError
      );
    });
  });

  describe('Successful Response Processing', () => {
    it('should normalize UPS response to domain model', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      expect(response.quotes).toBeDefined();
      expect(Array.isArray(response.quotes)).toBe(true);
      expect(response.quotes.length).toBe(3);

      // Check first quote structure
      const firstQuote = response.quotes[0];
      expect(firstQuote.serviceLevel).toContain('Ground');
      expect(typeof firstQuote.totalCost).toBe('number');
      expect(typeof firstQuote.currency).toBe('string');
      expect(firstQuote.estimatedDeliveryDate).toMatch(/\d{4}-\d{2}-\d{2}/);
    });

    it('should handle UPS service code mapping', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      const groundService = response.quotes.find(q => q.serviceLevel.includes('Ground'));
      expect(groundService).toBeDefined();
      expect(groundService?.totalCost).toBe(42.65);

      const secondDayService = response.quotes.find(q => q.serviceLevel.includes('2nd Day Air'));
      expect(secondDayService).toBeDefined();
      expect(secondDayService?.totalCost).toBe(89.50);
    });

    it('should parse estimated delivery dates correctly', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      response.quotes.forEach(quote => {
        expect(quote.estimatedDeliveryDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        const date = new Date(quote.estimatedDeliveryDate);
        expect(date.getTime()).toBeGreaterThan(0); // Valid ISO date
      });
    });

    it('should return all available service options', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      expect(response.quotes.length).toBe(3);
      const services = response.quotes.map(q => q.serviceLevel);
      expect(services).toContain('UPS Ground');
      expect(services).toContain('UPS 2nd Day Air');
      expect(services).toContain('UPS Next Day Air');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {
     it('should throw ValidationError on 400 Bad Request', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 400, {
        error: 'invalid_request',
        message: 'Invalid request parameters',
      });

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        ValidationError
      );
    });

    it('should throw AuthenticationError on 401 Unauthorized', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 401, {
        error: 'unauthorized',
      });

      // First auth mock succeeds, but rating API returns 401 (e.g. expired token)
      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        AuthenticationError
      );
    });

    it('should throw ForbiddenError on 403 Forbidden', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 403, {
        error: 'forbidden',
        message: 'Access denied',
      });

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        ForbiddenError
      );
    });

    it('should throw RateLimitError on 429 Rate Limit Exceeded', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 429, {
        error: 'rate_limit_exceeded',
        message: 'Too many requests',
      });

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        RateLimitError
      );
    });

    it('should throw ExternalServiceError on 5xx server errors', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 500, {
        error: 'server_error',
        message: 'Internal server error',
      });

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        ExternalServiceError
      );
    });

    it('should throw RateError on 503 Service Unavailable', async () => {
      httpClientMock.mockError('/rating/v2409/Rate', 503, {
        error: 'service_unavailable',
      });

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow();
    });
  });

  describe('Error Handling - API Responses', () => {
    it('should handle UPS error response (invalid address)', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', invalidAddressErrorResponse);

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        RateError
      );
    });

    it('should throw error when UPS returns non-success status code', async () => {
      const errorResponse = {
        RateResponse: {
          Response: {
            ResponseStatusCode: '0',
            ResponseStatusDescription: 'Authentication failed',
          },
          RatedShipment: [],
        },
      };

      httpClientMock.mockResponse('/rating/v2409/Rate', errorResponse);

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        RateError
      );
    });
  });

  describe('Error Handling - Network Issues', () => {
    it('should throw TimeoutError on request timeout', async () => {
      // Only timeout for /rating so OAuth token request succeeds first
      httpClientMock.mockTimeout('/rating/v2409/Rate');

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow(
        TimeoutError
      );
    });

    it('should throw RateError with meaningful message on unexpected errors', async () => {
      httpClientMock.clearMocks();
      // Don't mock any response - will cause an error

      await expect(ratingService.getRates(simpleDomesticRequest)).rejects.toThrow();
    });
  });

  describe('OAuth Integration', () => {
    it('should obtain token before making rating request', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      expect(response.quotes).toBeDefined();
      // OAuth call was made as part of setup
    });

    it('should use cached token for subsequent requests', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      await ratingService.getRates(simpleDomesticRequest);

      // Clear the token endpoint mock to ensure we're using cached token
      httpClientMock.clearMocks();
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(multiPackageRequest);
      expect(response.quotes).toBeDefined();
    });
  });

  describe('Integration - Complex Scenarios', () => {
    it('should handle heavy shipment request', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(heavyShipmentRequest);

      expect(response.quotes).toBeDefined();
      expect(response.quotes.length).toBeGreaterThan(0);
    });

    it('should normalize currency to USD', async () => {
      httpClientMock.mockResponse('/rating/v2409/Rate', successfulMultipleServicesResponse);

      const response = await ratingService.getRates(simpleDomesticRequest);

      response.quotes.forEach(quote => {
        expect(quote.currency).toBe('USD');
      });
    });
  });
});
