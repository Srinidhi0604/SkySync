# SkySync Frontend — Assumptions & API Contracts

## Backend base
- `VITE_API_BASE` (or `window.__API_BASE__` fallback), default `http://localhost:8080`

## Endpoints consumed (no backend changes required)
- `GET /api/availability?origin=&destination=&date=` → array of flights  
  Expected fields: `id`, `flight_number`, `airline_id`, `origin`, `destination`, `departure_time`, `available_kg`
- `POST /api/bookings`  
  Body: `{ flight_id, airline_id, amount_kg }`  
  Headers: `Idempotency-Key`  
  Response: booking `{ id, flight_id, airline_id, amount_kg, status, idempotency_key, created_at }`
- `GET /api/bookings?user=` (optional filter) with pagination query params `limit`, `offset` when available
- `GET /api/airlines` → list `{ id, name }`
- `GET /api/me` → `{ email, role }` or JWT claims (role: `forwarder|airline_admin|platform_admin`)
- `GET /api/reconciliation/snapshot` → summary object (used for dashboards only)

## Client-side adapters (non-breaking)
If backend fields differ, adapt in the frontend only:
```ts
// availability adapter
const toAvailability = (r: any) => ({
  id: r.id || r.flight_id,
  flight_number: r.flight_number,
  airline_id: r.airline_id || r.airline || 'UNKNOWN',
  origin: r.origin,
  destination: r.destination,
  departure_time: r.departure_time || r.departure || r.date,
  available_kg: r.available_kg ?? r.capacity_kg ?? 0,
});

// booking adapter
const toBooking = (r: any) => ({
  id: r.id,
  flight_id: r.flight_id,
  airline_id: r.airline_id,
  amount_kg: r.amount_kg ?? r.amount,
  status: r.status || 'PENDING',
  idempotency_key: r.idempotency_key,
  created_at: r.created_at || r.createdAt,
});
```

## OpenAPI stubs (used endpoints)
See `openapi/ui-stubs.yaml` for compatibility specs consumed by the new UI.

