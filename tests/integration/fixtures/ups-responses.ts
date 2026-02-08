/**
 * UPS Rating API Response Fixtures
 * Real-world examples of responses from the UPS Rating endpoint
 */

import { UPSRateResponse } from '../../../src/carriers/ups/rating/types';

/**
 * Successful response with multiple service options
 */
export const successfulMultipleServicesResponse: UPSRateResponse = {
  RateResponse: {
    Response: {
      ResponseStatusCode: '1',
      ResponseStatusDescription: 'Success',
      TransactionReference: {
        CustomerContext: 'Rate Request',
        TransactionId: '1234567890',
      },
    },
    RatedShipment: [
      {
        Shipment: {
          Shipper: {
            Address: {
              PostalCode: '90001',
              StateProvinceCode: 'CA',
              City: 'Los Angeles',
              CountryCode: 'US',
            },
          },
          Recipient: {
            Address: {
              PostalCode: '10001',
              StateProvinceCode: 'NY',
              City: 'New York',
              CountryCode: 'US',
            },
          },
          Package: {
            PackagingType: {
              Code: '02',
              Description: 'Customer Supplied Package',
            },
            Dimensions: {
              UnitOfMeasurement: {
                Code: 'IN',
                Description: 'Inches',
              },
              Length: '10',
              Width: '5',
              Height: '5',
            },
            PackageWeight: {
              UnitOfMeasurement: {
                Code: 'LBS',
                Description: 'Pounds',
              },
              Weight: '10',
            },
          },
        },
        Service: {
          Code: '03',
          Description: 'Ground',
        },
        NegotiatedRate: {
          Rate: {
            CurrencyCode: 'USD',
            MonetaryValue: '42.65',
          },
        },
        TotalCharges: {
          CurrencyCode: 'USD',
          MonetaryValue: '42.65',
        },
        EstimatedDeliveryDate: '20240215',
      },
      {
        Shipment: {
          Shipper: {
            Address: {
              PostalCode: '90001',
              StateProvinceCode: 'CA',
              City: 'Los Angeles',
              CountryCode: 'US',
            },
          },
          Recipient: {
            Address: {
              PostalCode: '10001',
              StateProvinceCode: 'NY',
              City: 'New York',
              CountryCode: 'US',
            },
          },
          Package: {
            PackagingType: {
              Code: '02',
              Description: 'Customer Supplied Package',
            },
            Dimensions: {
              UnitOfMeasurement: {
                Code: 'IN',
                Description: 'Inches',
              },
              Length: '10',
              Width: '5',
              Height: '5',
            },
            PackageWeight: {
              UnitOfMeasurement: {
                Code: 'LBS',
                Description: 'Pounds',
              },
              Weight: '10',
            },
          },
        },
        Service: {
          Code: '02',
          Description: '2nd Day Air',
        },
        NegotiatedRate: {
          Rate: {
            CurrencyCode: 'USD',
            MonetaryValue: '89.50',
          },
        },
        TotalCharges: {
          CurrencyCode: 'USD',
          MonetaryValue: '89.50',
        },
        EstimatedDeliveryDate: '20240210',
      },
      {
        Shipment: {
          Shipper: {
            Address: {
              PostalCode: '90001',
              StateProvinceCode: 'CA',
              City: 'Los Angeles',
              CountryCode: 'US',
            },
          },
          Recipient: {
            Address: {
              PostalCode: '10001',
              StateProvinceCode: 'NY',
              City: 'New York',
              CountryCode: 'US',
            },
          },
          Package: {
            PackagingType: {
              Code: '02',
              Description: 'Customer Supplied Package',
            },
            Dimensions: {
              UnitOfMeasurement: {
                Code: 'IN',
                Description: 'Inches',
              },
              Length: '10',
              Width: '5',
              Height: '5',
            },
            PackageWeight: {
              UnitOfMeasurement: {
                Code: 'LBS',
                Description: 'Pounds',
              },
              Weight: '10',
            },
          },
        },
        Service: {
          Code: '01',
          Description: 'Next Day Air',
        },
        NegotiatedRate: {
          Rate: {
            CurrencyCode: 'USD',
            MonetaryValue: '156.25',
          },
        },
        TotalCharges: {
          CurrencyCode: 'USD',
          MonetaryValue: '156.25',
        },
        EstimatedDeliveryDate: '20240209',
      },
    ],
  },
};

/**
 * Error response - invalid address
 */
export const invalidAddressErrorResponse: UPSRateResponse = {
  RateResponse: {
    Response: {
      ResponseStatusCode: '0',
      ResponseStatusDescription: 'Invalid Address',
      TransactionReference: {
        CustomerContext: 'Rate Request',
        TransactionId: '1234567891',
      },
    },
    RatedShipment: [],
  },
};

/**
 * Error response - authentication failure
 */
export const authErrorResponse = {
  faultcode: 'Server',
  faultstring: 'Unauthorized',
  detail: {
    Errors: {
      ErrorDetail: {
        Severity: 'Authentication',
        PrimaryErrorCode: {
          Code: '250002',
          Description: 'Invalid User',
        },
      },
    },
  },
};

/**
 * Empty response (no service options available)
 */
export const noServicesAvailableResponse: UPSRateResponse = {
  RateResponse: {
    Response: {
      ResponseStatusCode: '1',
      ResponseStatusDescription: 'Success',
      TransactionReference: {
        CustomerContext: 'Rate Request',
        TransactionId: '1234567892',
      },
    },
    RatedShipment: [],
  },
};
