# Carrier Integration Service

## Key Design Decisions
- **Carrier abstraction**: A shared `CarrierClient` contract for consistent carrier integrations.
- **Domain vs. API models**: Stable domain types with explicit mappers per carrier.
- **Dependency injection**: Swappable services for testability.
- **OAuth token lifecycle**: Cached tokens with refresh buffer.
- **Structured errors**: Custom errors with status codes and details.

## Directory Structure
```
src/
├── index.ts                    # Main entry point, exports public API
├── config/
│   └── index.ts               # Configuration loading and validation
├── domain/
│   ├── types.ts              # Internal domain types (Address, Package, RateRequest, etc.)
│   ├── validation.ts         # Zod schemas for runtime validation
│   └── errors.ts             # Custom error types with structured details
├── http/
│   ├── HttpClient.ts         # Generic HTTP client with error handling
│   └── types.ts              # HTTP-related type definitions
├── carriers/
│   ├── base/
│   │   ├── CarrierClient.ts  # Abstract base class for all carriers
│   │   └── types.ts          # Shared carrier types
│   └── ups/
│       ├── UpsClient.ts       # Main UPS integration entry point
│       ├── auth/
│       │   ├── OAuthManager.ts   # OAuth 2.0 token lifecycle management
│       │   └── types.ts          # OAuth types
│       ├── rating/
│       │   ├── RatingService.ts  # Rating API logic
│       │   └── types.ts          # UPS Rating API types
│       └── mappers/
│           └── RatingMapper.ts   # Domain ↔ UPS API format conversion
└── utils/
    └── logger.ts              # Logging utilities

tests/
├── integration/
│   ├── ups-auth.test.ts       # OAuth token lifecycle tests
│   ├── ups-rating.test.ts     # Rating request/response tests
│   └── fixtures/
│       ├── ups-requests.ts    # Sample domain request objects
│       └── ups-responses.ts   # Sample UPS API response objects
└── mocks/
    └── HttpClientMock.ts      # Mock HTTP client for testing
```

## How to Run

### Prerequisites
- Node.js 14+
- npm 6+

### Install
```bash
cd carrier-integration-service
npm install
```

### Configure
```bash
cp .env.example .env
```
Set your UPS credentials in `.env`.

### Tests
```bash
npm test
```

### Build
```bash
npm run build
```

## Improvements With More Time
- Label purchase integration (request/response types, service, mapper, tests).
- Tracking integration (domain types, service, mapper, tests).
- Address validation service for cleaner inputs and better error messages.
- Circuit breaker and retry strategy for resiliency.
- Metrics and tracing (latency, success rate, error taxonomy).
- Rate caching with configurable TTL.