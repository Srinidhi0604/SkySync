# Dark Cinematic UI - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Enable Feature Flag
```bash
# In browser console after loading app:
localStorage.setItem('FEATURE_FLAG_NEW_UI', 'true');
window.location.reload();
```

### 2. View New Pages
- Dashboard: `http://localhost:8082/#/dashboard`
- Search Capacity: `http://localhost:8082/#/capacity`

### 3. Test API Integration
```bash
# Start backend (if not running)
docker compose up -d

# Or use mock server
npm run mock:server
```

### 4. Run Tests
```bash
# Contract tests
npm test -- tests/contract/api-cinematic.contract.test.ts

# E2E tests (requires Playwright)
npx playwright install
npx playwright test tests/e2e/booking-flow-cinematic.spec.ts
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `services/frontend/src/services/api-cinematic.ts` | Enhanced API wrapper with adapters |
| `services/frontend/src/pages/cinematic/DashboardPage.tsx` | Dashboard implementation |
| `services/frontend/src/pages/cinematic/SearchCapacityPage.tsx` | Search page implementation |
| `docs/ui/design-tokens-cinematic.json` | Design system tokens |
| `docs/ui/pages-wireframes.md` | All page wireframes & specs |
| `docs/ui/rollout-plan-cinematic.md` | Deployment strategy |
| `.github/workflows/ui-cinematic-ci.yml` | CI/CD pipeline |

---

## 🎨 Design System Usage

```tsx
// Background
<div className="bg-[#0A0A0A]">

// Card
<div className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl p-6">

// Text
<h1 className="text-[clamp(3rem,8vw,6rem)] font-light text-white">
  Hero Heading
</h1>
<p className="text-lg text-[#B9C2C9]">Secondary text</p>

// Accent
<button className="bg-[#3BA4FF] hover:bg-[#2B94EF] text-white">
  Action Button
</button>
```

---

## 🔌 API Usage

```typescript
import { apiClient } from '../services/api-cinematic';

// Get availability
const flights = await apiClient.getAvailability({
  origin: 'BLR',
  destination: 'LHR',
  date: '2024-01-15'
});

// Create booking
const booking = await apiClient.createBooking(
  { flight_id: 'flight-1', airline_id: 'ALPHA', amount_kg: 1000 },
  `idemp-${Date.now()}`
);

// List bookings
const bookings = await apiClient.listBookings({ limit: 10, offset: 0 });
```

---

## ✅ Verification Checklist

- [ ] Feature flag enabled (`localStorage.getItem('FEATURE_FLAG_NEW_UI') === 'true'`)
- [ ] Dashboard page loads with dark theme
- [ ] Search page shows flight results
- [ ] API calls succeed (check browser Network tab)
- [ ] Contract tests pass
- [ ] E2E tests pass (if Playwright installed)

---

## 🐛 Common Issues

**Issue**: Feature flag not working
- **Fix**: Clear localStorage and set again: `localStorage.clear(); localStorage.setItem('FEATURE_FLAG_NEW_UI', 'true');`

**Issue**: API calls failing
- **Fix**: Check `VITE_API_BASE` env var, verify backend running on port 8080

**Issue**: Tests failing
- **Fix**: Ensure MSW handlers are loaded, check `MSW_API_BASE` env var

---

## 📚 Full Documentation

- **Complete Summary**: `docs/ui/cinematic-ui-summary.md`
- **Rollout Plan**: `docs/ui/rollout-plan-cinematic.md`
- **Backend Assumptions**: `docs/ui/backend-assumptions.md`
- **Wireframes**: `docs/ui/pages-wireframes.md`

