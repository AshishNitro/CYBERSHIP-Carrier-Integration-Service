/**
 * UPS Carrier Integration Client.
 * Main entry point for interacting with the UPS Rating API.
 */

import { CarrierClient } from '../base/CarrierClient';
import { OAuthManager } from './auth/OAuthManager';
import { RatingService } from './rating/RatingService';
import { RateRequest, RateResponse } from '../../domain/types';
import { HttpClient } from '../../http/HttpClient';
import { getConfig } from '../../config';

const CONFIG = getConfig();

export class UpsClient extends CarrierClient {
  private oauthManager: OAuthManager;
  private ratingService: RatingService;

  constructor(
    httpClient: HttpClient = new HttpClient(CONFIG.UPS_API_BASE_URL, CONFIG.UPS_API_TIMEOUT)
  ) {
    super(httpClient);
    this.oauthManager = new OAuthManager();
    this.ratingService = new RatingService(httpClient, this.oauthManager);
  }

  /**
   * Get shipping rates for the given request.
   * Transparently handles OAuth token management.
   */
  async getRates(rateRequest: RateRequest): Promise<RateResponse> {
    return this.ratingService.getRates(rateRequest);
  }

  /**
   * Clear the OAuth token cache (useful for testing or token revocation).
   */
  public clearTokenCache(): void {
    this.oauthManager.clearToken();
  }
}