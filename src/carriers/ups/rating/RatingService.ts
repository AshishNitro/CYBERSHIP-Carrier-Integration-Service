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
  ForbiddenError,
  CarrierIntegrationError,
} from '../../../domain/errors';
import { validateRateRequest } from '../../../domain/validation';
import { getConfig } from '../../../config';
import { v4 as uuidv4 } from 'uuid';

const CONFIG = getConfig();

export class RatingService {
  private httpClient: HttpClient;
  private oauthManager: OAuthManager;
  private ratingEndpointBase = '/rating';

  constructor(
    httpClient: HttpClient = new HttpClient(CONFIG.UPS_API_BASE_URL, CONFIG.UPS_API_TIMEOUT),
    oauthManager: OAuthManager = new OAuthManager()
  ) {
    this.httpClient = httpClient;
    this.oauthManager = oauthManager;
  }

  /**
   * Generate a unique transaction ID for the request (max 32 chars)
   */
  private generateTransactionId(): string {
    return uuidv4().replace(/-/g, '').substring(0, 32);
  }

  /**
   * Get shipping rates for the given request.
   *
   * HTTP Response Status Codes:
   * - 200: Successful operation
   *   Response Schema: application/json
   *   Returns: RateResponse object containing rate quotes
   *
   * - 400: Invalid Request
   *   Response Schema: application/json
   *   Returns: CommonErrorResponse with validation errors
   *   Thrown as: ValidationError
   *
   * - 401: Unauthorized Request
   *   Response Schema: application/json
   *   Returns: CommonErrorResponse with auth errors
   *   Thrown as: AuthenticationError
   *   Cause: Invalid, expired, or missing authentication credentials
   *
   * - 403: Blocked Merchant
   *   Response Schema: application/json
   *   Returns: CommonErrorResponse with access denied
   *   Thrown as: ForbiddenError
   *   Cause: Merchant account has been blocked or disabled
   *
   * - 429: Rate Limit Exceeded
   *   Response Schema: application/json
   *   Returns: CommonErrorResponse with rate limit details
   *   Thrown as: RateLimitError
   *   Cause: Too many requests in a short time period
   *
   * @param request - The rate request containing origin, destination, packages, and optional service level
   * @returns Normalized RateResponse with quotes
   * @throws ValidationError - 400 if request is invalid
   * @throws AuthenticationError - 401 if authentication fails
   * @throws ForbiddenError - 403 if merchant is blocked
   * @throws RateLimitError - 429 if rate limit is exceeded
   * @throws RateError - for other API errors
   */
  public async getRates(request: RateRequest): Promise<RateResponse> {
    try {
      // Validate the input request
      const validatedRequest = validateRateRequest(request);

      // Build the UPS API request
      const upsRequest = RatingMapper.mapRequestToUpsFormat(validatedRequest);

      // Get authentication token
      const token = await this.oauthManager.getToken();

      // Determine API version and request option
      const version = validatedRequest.ratingOptions?.version || CONFIG.UPS_RATING_API_VERSION;
      const requestOption = validatedRequest.ratingOptions?.requestOption || CONFIG.UPS_RATING_REQUEST_OPTION;
      const additionalInfo = validatedRequest.ratingOptions?.additionalInfo;

      // Build the endpoint with version and request option
      const endpoint = `${this.ratingEndpointBase}/${version}/${requestOption}`;

      // Generate unique transaction ID (max 32 chars)
      const transId = this.generateTransactionId();

      // Build request config with headers and query parameters
      const requestConfig = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'transId': transId,
          'transactionSrc': CONFIG.UPS_TRANSACTION_SOURCE,
        },
        params: {} as Record<string, string>,
      };

      // Add additionalinfo query parameter if provided
      // Valid values: "timeintransit" for transit time information
      if (additionalInfo) {
        requestConfig.params.additionalinfo = additionalInfo;
      }

      // Make the API call
      const upsResponse = await this.httpClient.post<UPSRateResponse>(
        endpoint,
        upsRequest,
        requestConfig
      );

      // Map the response to domain model (200 - successful operation)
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