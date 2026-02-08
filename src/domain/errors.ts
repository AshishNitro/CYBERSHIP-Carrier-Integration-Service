/**
 * Structured error types for the carrier integration service.
 */

export class CarrierIntegrationError extends Error {
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, CarrierIntegrationError.prototype);
  }
}

export class ValidationError extends CarrierIntegrationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 400, details);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class AuthenticationError extends CarrierIntegrationError {
  constructor(message: string = 'Authentication failed', details?: Record<string, unknown>) {
    super(message, 401, details);
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class RateLimitError extends CarrierIntegrationError {
  constructor(message: string = 'Rate limit exceeded', details?: Record<string, unknown>) {
    super(message, 429, details);
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

export class ForbiddenError extends CarrierIntegrationError {
  constructor(message: string = 'Forbidden: Blocked Merchant', details?: Record<string, unknown>) {
    super(message, 403, details);
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

export class ExternalServiceError extends CarrierIntegrationError {
  constructor(
    message: string,
    statusCode: number = 502,
    details?: Record<string, unknown>
  ) {
    super(message, statusCode, details);
    Object.setPrototypeOf(this, ExternalServiceError.prototype);
  }
}

export class TimeoutError extends CarrierIntegrationError {
  constructor(message: string = 'Request timeout', details?: Record<string, unknown>) {
    super(message, 504, details);
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

export class RateError extends CarrierIntegrationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 500, details);
    Object.setPrototypeOf(this, RateError.prototype);
  }
}