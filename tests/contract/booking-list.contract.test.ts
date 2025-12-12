/**
 * Contract test (mocked) for booking list pagination expectations.
 */
import { adapters } from '../../services/frontend/src/services/api';

describe('Contract: booking list', () => {
  it('keeps created_at and idempotency_key', () => {
    const backend = {
      id: 'bkg-001',
      flight_id: 'flt-001',
      airline_id: 'ALPHA',
      amount_kg: 500,
      status: 'CONFIRMED',
      idempotency_key: 'demo-1',
      created_at: '2025-12-10T09:00:00Z'
    };
    const b = adapters.booking(backend);
    expect(b.created_at).toBe('2025-12-10T09:00:00Z');
    expect(b.idempotency_key).toBe('demo-1');
  });
});

