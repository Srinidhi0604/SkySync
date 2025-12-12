/**
 * Contract test (mocked) to assert UI expectations on availability endpoint.
 * Run with: npx jest tests/contract/availability.contract.test.ts
 */
import { adapters } from '../../services/frontend/src/services/api';

const fixture = [
  {
    id: 'flt-001',
    flight_number: 'AL123',
    airline_id: 'ALPHA',
    origin: 'SFO',
    destination: 'LHR',
    departure_time: '2025-12-12T10:00:00Z',
    available_kg: 4200
  }
];

describe('Contract: availability', () => {
  it('adapts backend flight to UI shape', () => {
    const mapped = fixture.map(adapters.availability);
    expect(mapped[0]).toEqual(
      expect.objectContaining({
        id: 'flt-001',
        flight_number: 'AL123',
        airline_id: 'ALPHA',
        available_kg: 4200
      })
    );
  });
});

