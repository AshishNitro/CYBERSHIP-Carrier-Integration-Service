/**
 * Domain types for the carrier integration service.
 * These represent the internal API and domain models.
 */

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Dimensions {
  length: number; // in inches
  width: number;  // in inches
  height: number; // in inches
}

export interface Package {
  weight: number;        // in pounds
  dimensions: Dimensions;
}

export interface RatingOptions {
  version?: string; // UPS Rating API version (default: v2409)
  requestOption?: 'Rate' | 'Shop' | 'RateTimeInTransit' | 'ShopTimeInTransit'; // default: Rate
  additionalInfo?: string; // e.g., "timeintransit"
}

export interface RateRequest {
  origin: Address;
  destination: Address;
  packages: Package[];
  serviceLevel?: string; // Optional service level (e.g., "Ground", "2ndDayAir")
  ratingOptions?: RatingOptions; // Optional UPS Rating API parameters
}

export interface RateQuote {
  serviceLevel: string;
  estimatedDeliveryDate: string; // ISO 8601 date format
  totalCost: number;             // in USD
  currency: string;              // ISO 4217 code (e.g., "USD")
}

export interface RateResponse {
  quotes: RateQuote[];
}