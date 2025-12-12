import { rest } from 'msw';
import availability from '../fixtures/availability.json';
import bookings from '../fixtures/bookings.json';
import airlines from '../fixtures/airlines.json';
import reconciliation from '../fixtures/reconciliation.json';
import user from '../fixtures/user.json';

const API = process.env.MSW_API_BASE || 'http://localhost:8080';

export const handlers = [
  rest.get(`${API}/api/availability`, (_req, res, ctx) => {
    return res(ctx.status(200), ctx.json(availability));
  }),
  rest.get(`${API}/api/airlines`, (_req, res, ctx) => res(ctx.status(200), ctx.json(airlines))),
  rest.get(`${API}/api/bookings`, (_req, res, ctx) => res(ctx.status(200), ctx.json(bookings))),
  rest.post(`${API}/api/bookings`, async (req, res, ctx) => {
    const body = await req.json();
    const created = {
      id: 'bkg-mock',
      flight_id: body.flight_id,
      airline_id: body.airline_id,
      amount_kg: body.amount_kg,
      status: 'CONFIRMED',
      idempotency_key: req.headers.get('Idempotency-Key') || 'mock',
      created_at: new Date().toISOString()
    };
    return res(ctx.status(200), ctx.json(created));
  }),
  rest.get(`${API}/api/me`, (_req, res, ctx) => res(ctx.status(200), ctx.json(user))),
  rest.get(`${API}/api/reconciliation/snapshot`, (_req, res, ctx) => res(ctx.status(200), ctx.json(reconciliation)))
];

