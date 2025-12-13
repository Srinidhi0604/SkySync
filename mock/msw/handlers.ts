import { rest } from 'msw';
import availability from '../fixtures/availability.json';
import bookings from '../fixtures/bookings.json';
import airlines from '../fixtures/airlines.json';
import reconciliation from '../fixtures/reconciliation.json';
import user from '../fixtures/user.json';

const API = process.env.MSW_API_BASE || 'http://localhost:8080';

// Enhanced mock data generators for realistic responses
const generateMockAvailability = (origin?: string, destination?: string) => {
  const baseFlights = [
    {
      id: 'flight-1',
      flight_id: 'flight-1',
      flight_number: 'AA1234',
      airline_id: 'ALPHA',
      origin: origin || 'BLR',
      destination: destination || 'LHR',
      departure_time: new Date(Date.now() + 86400000).toISOString(),
      available_kg: 2500,
    },
    {
      id: 'flight-2',
      flight_id: 'flight-2',
      flight_number: 'BB5678',
      airline_id: 'BRAVO',
      origin: origin || 'BLR',
      destination: destination || 'LHR',
      departure_time: new Date(Date.now() + 172800000).toISOString(),
      available_kg: 1800,
    },
    {
      id: 'flight-3',
      flight_id: 'flight-3',
      flight_number: 'CC9012',
      airline_id: 'CHARLIE',
      origin: origin || 'BLR',
      destination: destination || 'LHR',
      departure_time: new Date(Date.now() + 259200000).toISOString(),
      available_kg: 3200,
    },
  ];
  return baseFlights;
};

export const handlers = [
  // GET /api/availability - with query param filtering
  rest.get(`${API}/api/availability`, (req, res, ctx) => {
    const origin = req.url.searchParams.get('origin');
    const destination = req.url.searchParams.get('destination');
    const mockData = generateMockAvailability(origin || undefined, destination || undefined);
    return res(ctx.status(200), ctx.json(mockData));
  }),

  // Fallback: GET /search (CargoShare compatibility)
  rest.get(`${API}/search`, (req, res, ctx) => {
    const origin = req.url.searchParams.get('origin');
    const destination = req.url.searchParams.get('destination');
    const mockData = generateMockAvailability(origin || undefined, destination || undefined);
    return res(ctx.status(200), ctx.json(mockData));
  }),

  // GET /api/airlines
  rest.get(`${API}/api/airlines`, (_req, res, ctx) => {
    return res(ctx.status(200), ctx.json(airlines));
  }),

  // GET /api/bookings - with pagination and filtering
  rest.get(`${API}/api/bookings`, (req, res, ctx) => {
    const limit = parseInt(req.url.searchParams.get('limit') || '50', 10);
    const offset = parseInt(req.url.searchParams.get('offset') || '0', 10);
    const user = req.url.searchParams.get('user');
    
    let filtered = [...bookings];
    if (user) {
      filtered = filtered.filter((b: any) => b.user_email === user);
    }
    
    const paginated = filtered.slice(offset, offset + limit);
    return res(ctx.status(200), ctx.json(paginated));
  }),

  // Fallback: GET /bookings
  rest.get(`${API}/bookings`, (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(bookings));
  }),

  // GET /api/bookings/:id
  rest.get(`${API}/api/bookings/:id`, (req, res, ctx) => {
    const { id } = req.params;
    const booking = bookings.find((b: any) => b.id === id);
    if (!booking) {
      return res(ctx.status(404), ctx.json({ error: 'Booking not found' }));
    }
    return res(ctx.status(200), ctx.json(booking));
  }),

  // POST /api/bookings - create booking with idempotency
  rest.post(`${API}/api/bookings`, async (req, res, ctx) => {
    const body = await req.json();
    const idempotencyKey = req.headers.get('Idempotency-Key') || `idemp-${Date.now()}`;
    
    // Check for duplicate idempotency key (simulate idempotent behavior)
    const existing = bookings.find((b: any) => b.idempotency_key === idempotencyKey);
    if (existing) {
      return res(ctx.status(200), ctx.json(existing));
    }

    const created = {
      id: `bkg-${Date.now()}`,
      flight_id: body.flight_id,
      airline_id: body.airline_id,
      amount_kg: body.amount_kg,
      status: 'CONFIRMED',
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString(),
      user_email: 'user@example.com', // Mock user
    };
    
    // In real MSW, you'd append to bookings array, but for testing we just return
    return res(ctx.status(201), ctx.json(created));
  }),

  // Fallback: POST /bookings
  rest.post(`${API}/bookings`, async (req, res, ctx) => {
    const body = await req.json();
    const idempotencyKey = req.headers.get('Idempotency-Key') || `idemp-${Date.now()}`;
    const created = {
      id: `bkg-${Date.now()}`,
      flight_id: body.flight_id,
      airline_id: body.airline_id,
      amount_kg: body.amount_kg,
      status: 'CONFIRMED',
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString(),
    };
    return res(ctx.status(201), ctx.json(created));
  }),

  // GET /api/me - requires Authorization header
  rest.get(`${API}/api/me`, (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res(ctx.status(401), ctx.json({ error: 'Unauthorized' }));
    }
    return res(ctx.status(200), ctx.json(user));
  }),

  // GET /api/reconciliation/snapshot
  rest.get(`${API}/api/reconciliation/snapshot`, (req, res, ctx) => {
    return res(ctx.status(200), ctx.json(reconciliation));
  }),

  // Demo Mode platform endpoints
  rest.get(`${API}/platform/ops/summary`, (_req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        incidents: [{ id: "inc-1", title: "Degraded booking latency", severity: "medium", since: "15m" }],
        services: [
          { name: "gateway", status: "ok", p99_ms: 180 },
          { name: "aggregator", status: "degraded", p99_ms: 420 },
          { name: "booking", status: "ok", p99_ms: 210 },
        ],
        deployments: [{ service: "gateway", version: "1.12.3", time: "2025-12-13T00:00:00Z" }],
      })
    );
  }),

  rest.get(`${API}/platform/integrations`, (_req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        connectors: [
          { id: "ups", name: "UPS", status: "connected" },
          { id: "fdx", name: "FedEx", status: "connected" },
          { id: "dhl", name: "DHL", status: "pending" },
        ],
        webhooks: [
          { id: "wh-1", url: "https://example.com/webhook", status: "active", deliveries24h: 42, failures24h: 1 },
        ],
      })
    );
  }),

  rest.get(`${API}/platform/usage`, (_req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        requests: 12450,
        bookings: 320,
        overage_pct: 12,
        top_tenants: [
          { id: "demo-org", requests: 5400, bookings: 140 },
          { id: "acme", requests: 4200, bookings: 110 },
        ],
      })
    );
  }),
];

