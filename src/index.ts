/**
 * Carrier Integration Service
 * Main entry point for the library
 */

export { UpsClient } from './carriers/ups/UpsClient';
export { CarrierClient } from './carriers/base/CarrierClient';
export type { RateRequest, RateResponse, RateQuote, Address, Package, Dimensions } from './domain/types';
export { CarrierIntegrationError, ValidationError, AuthenticationError, TimeoutError, ExternalServiceError, RateError, RateLimitError } from './domain/errors';
export { validateRateRequest, validateAddress, validatePackage, validateDimensions } from './domain/validation';
export { HttpClient } from './http/HttpClient';
export { getConfig } from './config';
