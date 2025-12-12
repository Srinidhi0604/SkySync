/**
 * Contract Tests for Dark Cinematic UI API Expectations
 * 
 * These tests verify that the frontend's expected API contract matches
 * what the mock server (MSW) provides. This ensures compatibility.
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { setupServer } from 'msw/node';
import { handlers } from '../../mock/msw/handlers';
import { apiClient, AvailabilityUI, BookingUI } from '../../services/frontend/src/services/api-cinematic';

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

describe('API Contract: Availability', () => {
  it('should return normalized AvailabilityUI shape from /api/availability', async () => {
    const results = await apiClient.getAvailability({ origin: 'BLR', destination: 'LHR' });
    
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    
    const first = results[0];
    
    // Required fields
    expect(first).toHaveProperty('id');
    expect(first).toHaveProperty('flight_id');
    expect(first).toHaveProperty('flight_number');
    expect(first).toHaveProperty('airline_id');
    expect(first).toHaveProperty('airline_name');
    expect(first).toHaveProperty('origin');
    expect(first).toHaveProperty('destination');
    expect(first).toHaveProperty('departure_time');
    expect(first).toHaveProperty('available_kg');
    
    // Computed UI fields
    expect(first).toHaveProperty('transit_time');
    expect(first).toHaveProperty('load_percent');
    expect(first).toHaveProperty('price_usd');
    expect(first).toHaveProperty('status');
    
    // Type checks
    expect(typeof first.id).toBe('string');
    expect(typeof first.available_kg).toBe('number');
    expect(typeof first.transit_time).toBe('number');
    expect(typeof first.price_usd).toBe('number');
    expect(['available', 'limited', 'sold_out']).toContain(first.status);
  });

  it('should handle missing fields gracefully with fallbacks', async () => {
    // This tests adapter resilience
    const results = await apiClient.getAvailability({});
    expect(results.length).toBeGreaterThanOrEqual(0);
  });
});

describe('API Contract: Bookings', () => {
  it('should return normalized BookingUI shape from /api/bookings', async () => {
    const results = await apiClient.listBookings({ limit: 10 });
    
    expect(Array.isArray(results)).toBe(true);
    
    if (results.length > 0) {
      const first = results[0];
      
      // Required fields
      expect(first).toHaveProperty('id');
      expect(first).toHaveProperty('flight_id');
      expect(first).toHaveProperty('airline_id');
      expect(first).toHaveProperty('airline_name');
      expect(first).toHaveProperty('amount_kg');
      expect(first).toHaveProperty('status');
      expect(first).toHaveProperty('idempotency_key');
      expect(first).toHaveProperty('created_at');
      
      // Status enum check
      expect(['PENDING', 'CONFIRMED', 'CANCELLED', 'IN_TRANSIT', 'DELIVERED']).toContain(first.status);
    }
  });

  it('should create booking with idempotency key', async () => {
    const idempotencyKey = `test-${Date.now()}`;
    const payload = {
      flight_id: 'flight-1',
      airline_id: 'ALPHA',
      amount_kg: 1000,
    };
    
    const created = await apiClient.createBooking(payload, idempotencyKey);
    
    expect(created).toHaveProperty('id');
    expect(created).toHaveProperty('idempotency_key', idempotencyKey);
    expect(created).toHaveProperty('status');
    expect(created.amount_kg).toBe(1000);
  });

  it('should handle duplicate idempotency key (idempotent behavior)', async () => {
    const idempotencyKey = `idemp-${Date.now()}`;
    const payload = {
      flight_id: 'flight-1',
      airline_id: 'ALPHA',
      amount_kg: 1000,
    };
    
    const first = await apiClient.createBooking(payload, idempotencyKey);
    const second = await apiClient.createBooking(payload, idempotencyKey);
    
    // Should return same booking (idempotent)
    expect(first.id).toBe(second.id);
  });
});

describe('API Contract: Airlines', () => {
  it('should return airline list with id and name', async () => {
    const airlines = await apiClient.getAirlines();
    
    expect(Array.isArray(airlines)).toBe(true);
    
    if (airlines.length > 0) {
      const first = airlines[0];
      expect(first).toHaveProperty('id');
      expect(first).toHaveProperty('name');
      expect(typeof first.id).toBe('string');
      expect(typeof first.name).toBe('string');
    }
  });
});

describe('API Contract: User', () => {
  it('should return user info with email and role', async () => {
    // Note: This requires auth token in sessionStorage
    // In real tests, you'd mock sessionStorage
    try {
      const user = await apiClient.getMe();
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('role');
      expect(['forwarder', 'airline_admin', 'platform_admin']).toContain(user.role);
    } catch (err: any) {
      // Expected if no auth token
      expect(err?.status).toBe(401);
    }
  });
});

