/**
 * UPS Rating API request and response types.
 * These represent the actual UPS API payload format.
 */

export interface UPSRateRequest {
  Shipment: {
    Shipper: {
      Name: string;
      ShipperNumber?: string;
      Address: {
        AddressLine: string;
        City: string;
        StateProvinceCode: string;
        PostalCode: string;
        CountryCode: string;
      };
    };
    ShipTo: {
      Name: string;
      Address: {
        AddressLine: string;
        City: string;
        StateProvinceCode: string;
        PostalCode: string;
        CountryCode: string;
      };
    };
    Package: {
      PackagingType: {
        Code: string; // e.g., "02" for customer supplied
      };
      Dimensions: {
        UnitOfMeasurement: {
          Code: string; // "IN" for inches, "CM" for centimeters
        };
        Length: number;
        Width: number;
        Height: number;
      };
      Weight: {
        UnitOfMeasurement: {
          Code: string; // "LBS" for pounds, "KGS" for kilograms
        };
        Weight: number;
      };
    };
    Service?: {
      Code: string; // e.g., "03" for Ground, "02" for 2nd Day Air
    };
  };
}

export interface UPSRateResponse {
  RateResponse: {
    Response: {
      ResponseStatusCode: string;
      ResponseStatusDescription: string;
      TransactionReference?: {
        CustomerContext: string;
        TransactionId: string;
      };
    };
    RatedShipment: {
      Shipment: {
        Shipper: {
          Address: {
            PostalCode: string;
            StateProvinceCode: string;
            City: string;
            CountryCode: string;
          };
        };
        Recipient: {
          Address: {
            PostalCode: string;
            StateProvinceCode: string;
            City: string;
            CountryCode: string;
          };
        };
        Package: {
          PackagingType: {
            Code: string;
            Description: string;
          };
          Dimensions: {
            UnitOfMeasurement: {
              Code: string;
              Description: string;
            };
            Length: string;
            Width: string;
            Height: string;
          };
          PackageWeight: {
            UnitOfMeasurement: {
              Code: string;
              Description: string;
            };
            Weight: string;
          };
        };
      };
      Service: {
        Code: string;
        Description: string;
      };
      NegotiatedRate?: {
        Rate: {
          CurrencyCode: string;
          MonetaryValue: string;
        };
      };
      TotalCharges: {
        CurrencyCode: string;
        MonetaryValue: string;
      };
      ServiceOptionsCharges?: {
        CurrencyCode: string;
        MonetaryValue: string;
      };
      EstimatedDeliveryDate?: string; // YYYYMMDD format
      GuaranteedDaysToDelivery?: string;
    }[];
  };
}

// Service code mappings
export const UPS_SERVICE_CODES: Record<string, string> = {
  '01': 'UPS Next Day Air',
  '02': 'UPS 2nd Day Air',
  '03': 'UPS Ground',
  '07': 'UPS Worldwide Express',
  '08': 'UPS Worldwide Expedited',
  '11': 'UPS Standard',
  '12': 'UPS 3-Day Select',
  '13': 'UPS Next Day Air Saver',
  '14': 'UPS Next Day Air Early',
  '16': 'UPS Canadian 6 Noon',
  '17': 'UPS Worldwide Express Plus',
  '18': 'UPS Worldwide Express Freight',
  '20': 'UPS Worldwide Express Freight Midday',
  '21': 'UPS SurePost 1LB',
  '22': 'UPS SurePost',
  '32': 'UPS Access Point Economy',
  '42': 'UPS Today Standard',
  '44': 'UPS Today Dedicated Courier',
  '45': 'UPS Today Intercity',
  '46': 'UPS Today Intercity Saver',
  '47': 'UPS Today Express',
  '48': 'UPS Today Express Saver',
  '54': 'UPS Worldwide Plus',
  '59': 'UPS 2nd Day Air A.M.',
  '60': 'UPS Worldwide Economy DDU',
  '61': 'UPS Worldwide Economy DDP',
};

export interface RateQuoteNormalized {
  serviceLevel: string;  // Human-readable service name
  serviceCode: string;   // UPS service code
  totalCost: number;     // Cost in USD
  currency: string;      // ISO currency code
  estimatedDeliveryDate?: string; // ISO 8601 format
}

/**
 * Common error response format from UPS Rating API
 * Used for 400, 401, 403, 429 error responses
 * 
 * This represents the error details within the response wrapper
 */
export interface CommonErrorResponse {
  errors?: Array<{
    code?: string;
    message?: string;
    detail?: string;
    transactionId?: string;
  }>;
  statusCode?: string;
  statusDescription?: string;
  transactionReference?: {
    customerContext?: string;
    transactionId?: string;
  };
}

/**
 * HTTP error response wrapper from UPS API
 * For 400, 401, 403, 429 responses
 */
export interface HTTPErrorResponse {
  response?: CommonErrorResponse;
}
