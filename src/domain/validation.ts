/**
 * Runtime validation schemas for domain models using Zod.
 */

import { z, ZodError } from 'zod';
import { RateRequest, Package, Address, Dimensions } from './types';
import { ValidationError } from './errors';

// Address schema
const AddressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  postalCode: z.string().min(3, 'Postal code must be at least 3 characters'),
  country: z.string().length(2, 'Country must be a 2-letter ISO code'),
});

// Dimensions schema
const DimensionsSchema = z.object({
  length: z.number().positive('Length must be positive'),
  width: z.number().positive('Width must be positive'),
  height: z.number().positive('Height must be positive'),
});

// Package schema
const PackageSchema = z.object({
  weight: z.number().positive('Weight must be positive'),
  dimensions: DimensionsSchema,
});

// Rating Options schema
const RatingOptionsSchema = z.object({
  version: z.string().optional(),
  requestOption: z.enum(['Rate', 'Shop', 'RateTimeInTransit', 'ShopTimeInTransit']).optional(),
  additionalInfo: z.string().optional(),
});

// Rate Request schema
const RateRequestSchema = z.object({
  origin: AddressSchema,
  destination: AddressSchema,
  packages: z.array(PackageSchema).min(1, 'At least one package is required'),
  serviceLevel: z.string().optional(),
  ratingOptions: RatingOptionsSchema.optional(),
});

export function validateRateRequest(data: unknown): RateRequest {
  try {
    return RateRequestSchema.parse(data);
  } catch (error) {
    if (error instanceof ZodError) {
      const issues = error.issues ?? [];
      const message =
        issues.length > 0
          ? issues
              .map((e) => [e.path?.join('.') || 'value', e.message].filter(Boolean).join(': '))
              .join('; ')
          : error.message;
      throw new ValidationError(message, { zodErrors: issues });
    }
    throw error;
  }
}

export function validateAddress(data: unknown): Address {
  return AddressSchema.parse(data);
}

export function validatePackage(data: unknown): Package {
  return PackageSchema.parse(data);
}

export function validateDimensions(data: unknown): Dimensions {
  return DimensionsSchema.parse(data);
}