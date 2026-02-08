export interface RateRequest {
    origin: Address;
    destination: Address;
    package: Package;
    serviceLevel?: string;
}

export interface RateResponse {
    rates: Rate[];
}

export interface Address {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface Package {
    weight: number; // in pounds
    dimensions: Dimensions;
}

export interface Dimensions {
    length: number; // in inches
    width: number;  // in inches
    height: number; // in inches
}

export interface Rate {
    service: string;
    total: number; // in currency units
    currency: string;
}