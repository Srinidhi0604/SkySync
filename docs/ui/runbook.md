# Rollout & Runbook (New UI)

## Feature flag
- `FEATURE_FLAG_NEW_UI=true/false` (env or `window.__FEATURE_FLAG_NEW_UI__`).
- Default off in prod; enable per environment or per request via header `X-SKY-FLAG-NEW-UI: 1`.

## Canary (reverse proxy sketch)
```nginx
map $request_uri $new_ui_flag { default 0; ~*new-ui 1; }
split_clients "${remote_addr}" $bucket { 10% 1; * 0; }
set $use_new_ui $new_ui_flag;
if ($bucket = 1) { set $use_new_ui 1; }
if ($http_x_sky_flag_new_ui = "1") { set $use_new_ui 1; }

location / {
  if ($use_new_ui) { root /srv/new-ui/dist; }
  root /srv/old-ui/dist;
}
```

## Health checks before promotion
- Page load < 2s for `/`.
- `GET /api/availability` returns 200 with >0 items.
- Booking smoke: POST `/api/bookings` (mock or staging) with idempotency key succeeds.
- Health chips: gateway/auth/booking/aggregator/ledger all `ok`.

## Rollout steps
1. Enable new UI in staging: `FEATURE_FLAG_NEW_UI=true`, run smoke + E2E (mock or staging).
2. Prod canary: route 5–10% traffic via proxy rule; monitor logs, toasts/errors.
3. Increase to 50% after 30–60 min with no errors; then 100%.

## Rollback
- Set `FEATURE_FLAG_NEW_UI=false` (or remove header); revert proxy root to old UI bundle.
- Clear CDN cache for `/index.html` to ensure old shell served.
- Keep backend untouched.

## Observability
- Frontend emits:
  - Page load timing (Performance API).
  - API error counts with endpoint/status.
  - Health panel state changes.
- Optional Sentry snippet:
```js
import * as Sentry from "@sentry/browser";
Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1 });
```

## Error handling
- If critical endpoints fail: show “Read-only mode” banner; disable booking CTA; keep search read-only.
- For 401: redirect to login; clear sessionStorage.
- For 403: show inline “Not authorized” and hide gated controls.

## CSP/CORS quick reference
- CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://api.skysync.com http://localhost:8080;`
- CORS: allow only frontend origin; allow headers `Authorization`, `Idempotency-Key`; allow credentials if already enabled.

