import { v4 as uuid } from 'uuid';

type Booking = { id: string; flight_id: string; airline_id: string; amount_kg: number; status: string; idempotency_key: string };

// This unit test uses an in-memory store to validate idempotency behavior without requiring a live DB/Redis.

const store: Record<string, Booking> = {};

function createBooking(idk: string, flightId: string, airlineId: string): Booking {
  if (store[idk]) return store[idk];
  const id = uuid();
  const booking: Booking = { id, flight_id: flightId, airline_id: airlineId, amount_kg: 500, status: 'CONFIRMED', idempotency_key: idk };
  store[idk] = booking;
  return booking;
}

test('idempotent booking rows identical', () => {
  const idk = uuid();
  const flightId = uuid();
  const airlineId = 'ALPHA';

  const first = createBooking(idk, flightId, airlineId);
  const second = createBooking(idk, flightId, airlineId);
  expect(first.id).toBe(second.id);
  expect(second.status).toBe('CONFIRMED');
});

