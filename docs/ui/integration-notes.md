# Frontend Integration Notes (Safe & Backward-Compatible)

## API usage (no server changes)
- Use existing endpoints (`/api/availability`, `/api/bookings`, `/api/airlines`, `/api/me`, `/api/reconciliation/snapshot`).
- Client adapters normalize fields (see `docs/ui/assumptions-api.md`).
- Missing fields are handled client-side; UI degrades gracefully with read-only banners.

## Feature flag
- `FEATURE_FLAG_NEW_UI=true/false` (env or `window.__FEATURE_FLAG_NEW_UI__`).
- When false, keep rendering legacy UI; no backend change required.

## CORS & CSP
- CORS: allowlist the frontend origin only (e.g., `https://app.skysync.com`), allow `Authorization`, `Idempotency-Key`.
- CSP example (tighten per env):
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' http://localhost:8080 https://api.skysync.com;`
- If using Sentry/analytics, add hosts to `connect-src`.

## Fallback behaviors
- If availability fails: show banner “Search temporarily unavailable” + retry button; keep previously cached results.
- If booking fails: show toast + keep UI in read-only for that flight; do not clear cart; display connector error.
- If health endpoints fail: mark service as “unknown” and keep core flows enabled unless bookings are erroring.
- If feature flag off: hide new routes/components, keep old shell.

## Deployment toggles
- Env vars: `VITE_API_BASE`, `FEATURE_FLAG_NEW_UI`, `SENTRY_DSN` (optional).
- Reverse proxy header `X-SKY-FLAG-NEW-UI: 1` can be used to gate responses or serve new bundle selectively.

