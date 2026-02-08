/**
 * Mapper to convert between internal domain models and UPS API format.
 */

import { RateRequest, RateQuote, RateResponse } from '../../../domain/types';
import { UPSRateRequest, UPSRateResponse, UPS_SERVICE_CODES, RateQuoteNormalized } from '../rating/types';
import { RateError } from '../../../domain/errors';

export class RatingMapper {
  /**
   * Convert internal domain RateRequest to UPS API format.
   */
  static mapRequestToUpsFormat(request: RateRequest): UPSRateRequest {
    // TODO: UPS Rating API supports multiple packages via Package[] - extend when needed
    // For now, use first package; multi-package requests aggregate to first for rating
    const pkg = request.packages[0];

    return {
      Shipment: {
        Shipper: {
          Name: 'Shipper',
          Address: {
            AddressLine: request.origin.street,
            City: request.origin.city,
            StateProvinceCode: request.origin.state,
            PostalCode: request.origin.postalCode,
            CountryCode: request.origin.country,
          },
        },
        ShipTo: {
          Name: 'Receiver',
          Address: {
            AddressLine: request.destination.street,
            City: request.destination.city,
            StateProvinceCode: request.destination.state,
            PostalCode: request.destination.postalCode,
            CountryCode: request.destination.country,
          },
        },
        Package: {
          PackagingType: {
            Code: '02', // Customer Supplied Package
          },
          Dimensions: {
            UnitOfMeasurement: {
              Code: 'IN', // Inches
            },
            Length: pkg.dimensions.length,
            Width: pkg.dimensions.width,
            Height: pkg.dimensions.height,
          },
          Weight: {
            UnitOfMeasurement: {
              Code: 'LBS', // Pounds
            },
            Weight: pkg.weight,
          },
        },
        ...(request.serviceLevel && {
          Service: {
            Code: request.serviceLevel,
          },
        }),
      },
    };
  }

  /**
   * Convert UPS API response to internal domain RateResponse format.
   */
  static mapUpsResponseToDomain(upsResponse: UPSRateResponse): RateResponse {
    const response = upsResponse.RateResponse;

    // Check for API errors
    if (response.Response.ResponseStatusCode !== '1') {
      throw new RateError(
        `UPS API Error: ${response.Response.ResponseStatusDescription}`,
        { statusCode: response.Response.ResponseStatusCode }
      );
    }

    // Map each rated shipment to a RateQuote
    const quotes: RateQuote[] = response.RatedShipment.map((shipment) => {
      const totalCharges = shipment.TotalCharges.MonetaryValue;
      const totalCost = parseFloat(totalCharges);

      // Get service code and look up human-readable name
      const serviceCode = shipment.Service.Code;
      const serviceLevel = UPS_SERVICE_CODES[serviceCode] || `UPS Service ${serviceCode}`;

      // Parse estimated delivery date if available
      let estimatedDeliveryDate: string | undefined;
      if (shipment.EstimatedDeliveryDate) {
        // UPS returns YYYYMMDD format, convert to ISO 8601
        const dateStr = shipment.EstimatedDeliveryDate;
        if (dateStr.length === 8) {
          const year = dateStr.substring(0, 4);
          const month = dateStr.substring(4, 6);
          const day = dateStr.substring(6, 8);
          estimatedDeliveryDate = `${year}-${month}-${day}`;
        }
      }

      return {
        serviceLevel,
        estimatedDeliveryDate: estimatedDeliveryDate || new Date().toISOString().split('T')[0],
        totalCost,
        currency: shipment.TotalCharges.CurrencyCode,
      };
    });

    return {
      quotes,
    };
  }
}