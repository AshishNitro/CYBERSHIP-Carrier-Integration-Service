/**
 * Abstract base class for all carrier implementations.
 * Defines the interface that each carrier must implement.
 * This allows easy extensibility to support additional carriers.
 */

import { HttpClient } from '../../http/HttpClient';
import { RateRequest, RateResponse } from '../../domain/types';

export abstract class CarrierClient {
  protected httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  /**
   * Get shipping rates for a given request.
   * Implementation must normalize responses to the internal RateResponse format.
   */
  abstract getRates(request: RateRequest): Promise<RateResponse>;

  /**
   * Purchase a shipping label.
   * To be implemented by subclasses as needed.
   */
  // abstract purchaseLabel(request: LabelRequest): Promise<LabelResponse>;

  /**
   * Track a shipment.
   * To be implemented by subclasses as needed.
   */
  // abstract trackShipment(trackingNumber: string): Promise<TrackingResponse>;
}