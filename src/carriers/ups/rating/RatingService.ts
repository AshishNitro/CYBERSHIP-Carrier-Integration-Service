/**
 * UPS Rating Service.
 * Handles the logic for fetching shipping rates from the UPS API.
 */

import { HttpClient } from '../../../http/HttpClient';
import { OAuthManager } from '../auth/OAuthManager';
import { RateRequest, RateResponse } from '../../../domain/types';
import { UPSRateResponse } from './types';
import { RatingMapper } from '../mappers/RatingMapper';
import {
  RateError,
  ValidationError,
  TimeoutError,
  RateLimitError,
  AuthenticationError,
  CarrierIntegrationError,
} from '../../../domain/errors';
import { validateRateRequest } from '../../../domain/validation';
import { getConfig } from '../../../config';

const CONFIG = getConfig();

export class RatingService {
  private httpClient: HttpClient;
  private oauthManager: OAuthManager;
  private ratingEndpoint = '/rating';

  constructor(
    httpClient: HttpClient = new HttpClient(CONFIG.UPS_API_BASE_URL, CONFIG.UPS_API_TIMEOUT),
    oauthManager: OAuthManager = new OAuthManager()
  ) {
    this.httpClient = httpClient;
    this.oauthManager = oauthManager;
  }

  /**
   * Get shipping rates for the given request.
   */
  public async getRates(request: RateRequest): Promise<RateResponse> {
    try {
      // Validate the input request
      const validatedRequest = validateRateRequest(request);

      // Build the UPS API request
      const upsRequest = RatingMapper.mapRequestToUpsFormat(validatedRequest);

      // Get authentication token
      const token = await this.oauthManager.getToken();

      // Make the API call
      const upsResponse = await this.httpClient.post<UPSRateResponse>(
        this.ratingEndpoint,
        upsRequest,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Map the response to domain model
      const domainResponse = RatingMapper.mapUpsResponseToDomain(upsResponse);

      return domainResponse;
    } catch (error) {
      // Re-throw structured errors as-is so callers get meaningful error types
      if (error instanceof CarrierIntegrationError) {
        throw error;
      }

      // Wrap unexpected errors in RateError
      throw new RateError(
        `Failed to fetch rates: ${error instanceof Error ? error.message : String(error)}`,
        { originalError: error }
      );
    }
  }
}