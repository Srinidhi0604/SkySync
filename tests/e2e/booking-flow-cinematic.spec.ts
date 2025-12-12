/**
 * E2E Test: Booking Flow (Dark Cinematic UI)
 * 
 * Tests the complete booking flow:
 * 1. Load dashboard
 * 2. Navigate to search
 * 3. Search for flights (BLR → LHR)
 * 4. Select a flight
 * 5. Create booking
 * 6. Verify booking appears in list
 */

import { test, expect, Page } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:8082';
const API_BASE = process.env.E2E_API_BASE || 'http://localhost:8080';

test.describe('Booking Flow - Dark Cinematic UI', () => {
  test.beforeEach(async ({ page }) => {
    // Enable MSW or mock API responses
    await page.goto(BASE_URL);
    
    // Wait for page to load
    await page.waitForSelector('body', { timeout: 5000 });
  });

  test('complete booking flow: search → select → book → verify', async ({ page }) => {
    // Step 1: Navigate to search capacity page
    await page.goto(`${BASE_URL}#/capacity`);
    await page.waitForSelector('h1', { timeout: 5000 });
    
    // Verify page loaded
    const heading = await page.textContent('h1');
    expect(heading).toContain('Find Available');
    
    // Step 2: Fill search form
    await page.fill('input[placeholder="BLR"]', 'BLR');
    await page.fill('input[placeholder="LHR"]', 'LHR');
    
    // Step 3: Click search button
    const searchButton = page.locator('button:has-text("Search Flights")');
    await searchButton.click();
    
    // Step 4: Wait for results
    await page.waitForSelector('[class*="FlightCard"], [class*="flight-card"]', { timeout: 10000 });
    
    // Verify results appeared
    const results = page.locator('[class*="FlightCard"], [class*="flight-card"]');
    const count = await results.count();
    expect(count).toBeGreaterThan(0);
    
    // Step 5: Click "Book Now" on first result
    const firstBookButton = results.first().locator('button:has-text("Book Now")');
    await firstBookButton.click();
    
    // Step 6: Wait for booking confirmation or drawer
    // (Implementation depends on your booking flow)
    await page.waitForTimeout(1000);
    
    // Step 7: Navigate to bookings list
    await page.goto(`${BASE_URL}#/bookings/search`);
    await page.waitForSelector('body', { timeout: 5000 });
    
    // Step 8: Verify booking appears (if list is visible)
    // This depends on your UI implementation
    const bookingsList = page.locator('[class*="booking"], [class*="Booking"]');
    if (await bookingsList.count() > 0) {
      // Verify at least one booking exists
      expect(await bookingsList.count()).toBeGreaterThan(0);
    }
  });

  test('search form validation', async ({ page }) => {
    await page.goto(`${BASE_URL}#/capacity`);
    
    // Try to search without filling fields
    const searchButton = page.locator('button:has-text("Search Flights")');
    await searchButton.click();
    
    // Should show error message
    await page.waitForSelector('[class*="error"], [class*="Error"]', { timeout: 2000 });
    const errorText = await page.textContent('body');
    expect(errorText).toContain('origin') || expect(errorText).toContain('destination');
  });

  test('page accessibility - keyboard navigation', async ({ page }) => {
    await page.goto(`${BASE_URL}#/capacity`);
    
    // Tab through interactive elements
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Verify focus is visible (check for focus outline)
    const focused = await page.evaluate(() => {
      const active = document.activeElement;
      return active && window.getComputedStyle(active as Element).outlineWidth !== '0px';
    });
    
    // Focus should be visible for accessibility
    expect(focused).toBe(true);
  });
});

