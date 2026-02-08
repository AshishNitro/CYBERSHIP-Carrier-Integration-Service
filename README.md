# Carrier Integration Service

A TypeScript service for integrating shipping carriers (UPS) to fetch shipping rates with OAuth authentication, type safety, and extensible architecture.

## Design Decisions

**Carrier Abstraction**: All carriers implement a shared `CarrierClient` abstract base class. This allows adding new carriers (FedEx, DHL) without modifying existing UPS code. Each carrier has its own directory under `carriers/`.

**Domain vs. API Models**: The service maintains stable internal domain types (`RateRequest`, `RateResponse`) separate from carrier-specific API schemas. Explicit mapper classes translate between them, protecting the core logic from external API changes.

**OAuth Token Management**: The `OAuthManager` handles the full token lifecycle—acquisition, caching, and automatic refresh with a 60-second expiry buffer. This is completely transparent to calling code.

**Dependency Injection**: Services accept dependencies via constructor parameters, enabling easy mocking for tests and flexible configuration.

**Typed Errors**: Custom error classes (`ValidationError`, `AuthenticationError`, `RateLimitError`, etc.) provide structured, actionable information with status codes and context instead of generic error messages.

**Runtime Validation**: Zod schemas validate all incoming requests before making external API calls, catching issues early with clear error messages.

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
- Node.js 16+ and npm
- UPS Developer Account credentials

### Setup
```bash
# Install dependencies
npm install

# Create .env file with your UPS credentials (see .env.example)
UPS_OAUTH_CLIENT_ID=your_client_id
UPS_OAUTH_CLIENT_SECRET=your_client_secret
UPS_OAUTH_URL=https://onlinetools.ups.com/security/v1/oauth/token
UPS_API_BASE_URL=https://onlinetools.ups.com/ship/v1
```

### Run Tests
```bash
npm test
```

### Build
```bash
npm run build
```

## Improvements With More Time

**Architecture & Scalability**
- Monorepo structure with shared packages (common types, utilities, configurations)
- Separate packages for each carrier, core domain logic, and API layer
- Workspace orchestration with Turborepo or Nx for efficient builds and testing

**Database Integration**
- Prisma ORM with PostgreSQL for persistent storage
- Store rate quotes with TTL for caching and analytics
- Track shipment history, carrier responses, and audit logs
- Save OAuth tokens securely with encrypted credentials
- Query optimization for rate comparison and historical data analysis

**Additional Carrier Features**
- Label purchase and tracking integrations with similar service/mapper architecture
- Support for multi-package shipments (currently uses first package only)

**Resilience & Error Recovery**
- Circuit breaker pattern to prevent cascading failures
- Automatic retry with exponential backoff for transient errors
- Rate limiting and request throttling

**Validation & Data Quality**
- Address validation service to catch invalid addresses before rating
- Enhanced input validation for package dimensions and weights

**Observability**
- Distributed tracing and metrics (latency, success rates, error types)
- Structured logging with correlation IDs
- Error taxonomy for smarter alerting

**Performance**
- Rate caching with configurable TTL to reduce API calls
- Batch rating requests where supported by carrier APIs

**Testing**
- Additional edge case coverage (international shipments, hazmat, etc.)
- Load testing to validate performance under stress
- Contract tests against live UPS sandbox environment