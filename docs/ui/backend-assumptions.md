# Backend API Assumptions & Contracts

## Base Configuration
- **Base URL**: `VITE_API_BASE` environment variable (default: `http://localhost:8080`)
- **Authentication**: JWT tokens stored in `sessionStorage` under key `cargoshare:user`
- **Token Format**: `{ email: string, token: string }` where `token` is a JWT string

## Endpoint Contracts

### GET /api/availability
**Query Parameters:**
- `origin` (string, optional): IATA code (e.g., "BLR", "LHR")
- `destination` (string, optional): IATA code
- `date` (string, optional): ISO date string (YYYY-MM-DD)

**Response:** Array of availability objects
```typescript
{
  id?: string;              // Optional, may be flight_id
  flight_id?: string;      // Alternative to id
  flight_number: string;   // e.g., "AA1234"
  airline_id: string;      // e.g., "ALPHA", "BRAVO"
  origin: string;          // IATA code
  destination: string;      // IATA code
  departure_time?: string;  // ISO datetime or date
  departure?: string;       // Alternative field name
  date?: string;           // Alternative field name
  available_kg?: number;   // Available capacity in kg
  capacity_kg?: number;    // Alternative field name
}
```

**Adapter Normalizes To:**
```typescript
{
  id: string;
  flight_id: string;
  flight_number: string;
  airline_id: string;
  origin: string;
  destination: string;
  departure_time: string;
  available_kg: number;
  // Computed fields (UI-only):
  transit_time?: number;   // Derived from route distance
  load_percent?: number;   // Derived from available_kg / total_capacity
  price_usd?: number;      // Mocked or derived
}
```

### POST /api/bookings
**Headers:**
- `Content-Type: application/json`
- `Idempotency-Key: <unique-string>` (required)
- `Authorization: Bearer <jwt-token>` (if authenticated)

**Request Body:**
```typescript
{
  flight_id: string;
  airline_id: string;
  amount_kg: number;
}
```

**Response:**
```typescript
{
  id: string;
  flight_id: string;
  airline_id: string;
  amount_kg: number;
  status: string;          // "PENDING" | "CONFIRMED" | "CANCELLED"
  idempotency_key: string;
  created_at?: string;    // ISO datetime
  createdAt?: string;      // Alternative field name
}
```

### GET /api/bookings
**Query Parameters:**
- `user` (string, optional): Filter by user email
- `limit` (number, optional): Pagination limit (default: 50)
- `offset` (number, optional): Pagination offset (default: 0)

**Response:** Array of booking objects (same shape as POST response)

### GET /api/airlines
**Response:** Array of airline objects
```typescript
{
  id: string;    // e.g., "ALPHA"
  name: string;  // e.g., "Alpha Air"
}
```

### GET /api/me
**Headers:**
- `Authorization: Bearer <jwt-token>` (required)

**Response:**
```typescript
{
  email: string;
  role: string;           // "forwarder" | "airline_admin" | "platform_admin"
  sub?: string;          // JWT subject
  org_id?: string;       // Organization ID
}
```

### GET /api/reconciliation/snapshot
**Response:** Reconciliation summary object (structure flexible, used for dashboard display)

## Error Responses
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource doesn't exist
- **429 Too Many Requests**: Rate limited (check `Retry-After` header)
- **500 Internal Server Error**: Server error

## Fallback Behavior
If `/api/*` endpoints return 404, the frontend adapter will attempt fallback paths:
- `/api/availability` → `/search`
- `/api/bookings` → `/bookings`
- `/api/airlines` → Derived from availability data or mock

## Client-Side Adapters
All backend responses are normalized through adapters in `services/api.ts` to ensure UI consistency regardless of backend field name variations.

