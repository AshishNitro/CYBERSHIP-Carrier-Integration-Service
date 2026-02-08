/**
 * UPS Rating API Request Fixtures
 * Real-world examples of requests sent to the UPS Rating endpoint
 */

import { RateRequest } from '../../../src/domain/types';

/**
 * Simple domestic ground shipment request
 */
export const simpleDomesticRequest: RateRequest = {
  origin: {
    street: '123 Shipper St',
    city: 'Los Angeles',
    state: 'CA',
    postalCode: '90001',
    country: 'US',
  },
  destination: {
    street: '456 Receiver Ave',
    city: 'New York',
    state: 'NY',
    postalCode: '10001',
    country: 'US',
  },
  packages: [
    {
      weight: 10,
      dimensions: {
        length: 10,
        width: 5,
        height: 5,
      },
    },
  ],
};

/**
 * Multi-package shipment with service level preference
 */
export const multiPackageRequest: RateRequest = {
  origin: {
    street: '123 Shipper St',
    city: 'Chicago',
    state: 'IL',
    postalCode: '60601',
    country: 'US',
  },
  destination: {
    street: '789 Receiver Blvd',
    city: 'Miami',
    state: 'FL',
    postalCode: '33101',
    country: 'US',
  },
  packages: [
    {
      weight: 5,
      dimensions: {
        length: 8,
        width: 6,
        height: 4,
      },
    },
    {
      weight: 10,
      dimensions: {
        length: 12,
        width: 10,
        height: 8,
      },
    },
  ],
  serviceLevel: '02', // 2nd Day Air
};

/**
 * International shipment
 */
export const internationalRequest: RateRequest = {
  origin: {
    street: '123 Main St',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98101',
    country: 'US',
  },
  destination: {
    street: '456 Rue de Paris',
    city: 'Paris',
    state: 'IDF',
    postalCode: '75001',
    country: 'FR',
  },
  packages: [
    {
      weight: 2,
      dimensions: {
        length: 6,
        width: 4,
        height: 3,
      },
    },
  ],
  serviceLevel: '07', // Worldwide Express
};

/**
 * Heavy shipment
 */
export const heavyShipmentRequest: RateRequest = {
  origin: {
    street: '999 Industrial Pkwy',
    city: 'Dallas',
    state: 'TX',
    postalCode: '75201',
    country: 'US',
  },
  destination: {
    street: '111 Commerce Rd',
    city: 'Houston',
    state: 'TX',
    postalCode: '77001',
    country: 'US',
  },
  packages: [
    {
      weight: 150,
      dimensions: {
        length: 36,
        width: 24,
        height: 20,
      },
    },
  ],
};
