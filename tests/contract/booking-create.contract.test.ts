/**
 * Contract test (mocked) for booking creation shape.
 */
import { adapters } from '../../services/frontend/src/services/api';

describe('Contract: booking create', () => {
  it('normalizes booking fields', () => {
    const backend = {
      id: 'bkg-001',
      flight_id: 'flt-001',
      airline_id: 'ALPHA',
      amount_kg: 500,
      status: 'CONFIRMED',
      idempotency_key: 'demo-1',
      created_at: '2025-12-10T09:00:00Z'
    };
    const booking = adapters.booking(backend);
    expect(booking).toEqual(
      expect.objectContaining({
        id: 'bkg-001',
        flight_id: 'flt-001',
        amount_kg: 500,
        status: 'CONFIRMED'
      })
    );
  });
});

