/**
 * Playwright E2E against mock server
 * Run with: npx playwright test tests/e2e/booking.e2e.spec.ts --config=playwright.config.ts
 * Prereq: start mock server (msw/json-server) on http://localhost:8080
 */
import { test, expect } from '@playwright/test';

const BASE = process.env.E2E_BASE || 'http://localhost:8082';

test('login -> search -> book -> verify booking list', async ({ page }) => {
  await page.goto(BASE);
  await page.getByPlaceholder('Enter your email').fill('forwarder@example.com');
  await page.getByPlaceholder('Enter your password').fill('password');
  await page.getByRole('button', { name: /sign in/i }).click();

  // Go to search
  await page.getByRole('button', { name: /search/i }).click();
  await page.getByRole('button', { name: /search/i }).click();

  // Book first result
  await page.getByRole('button', { name: /^book$/i }).first().click();
  await page.getByRole('button', { name: /confirm booking/i }).click();

  // Go to bookings
  await page.getByRole('button', { name: /bookings/i }).click();
  await expect(page.getByText(/booking/i).first()).toBeVisible();
});

