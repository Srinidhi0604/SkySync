# Auth & RBAC Integration (Frontend-Only)

## Source of truth
- Keep existing auth endpoints unchanged.
- Use `POST /auth/login` (already live) and/or `GET /api/me` for role info.
- JWT: decode client-side if present; accept `role` claim (`forwarder`, `airline_admin`, `platform_admin`). If `/api/me` is available, prefer it.

## UI role gating
- Forwarder: can search, create bookings, view own bookings.
- Airline admin: can search, view bookings, reconciliation snapshot read.
- Platform admin: all above + health panel + advanced metrics.

## Handling 401/403
- On 401: redirect to login page, clear sessionStorage.
- On 403: show inline “Not authorized” and hide gated controls.

## Minimal client helper (pseudocode)
```ts
import jwtDecode from "jwt-decode";

type Role = "forwarder" | "airline_admin" | "platform_admin";

export function extractRole(token?: string, me?: { role?: string }): Role {
  if (me?.role) return me.role as Role;
  if (token) {
    try {
      const decoded: any = jwtDecode(token);
      if (decoded?.role) return decoded.role;
    } catch {}
  }
  return "forwarder";
}
```

## Feature flag
- `FEATURE_FLAG_NEW_UI=true/false` gate the new UI shell; old UI remains available without backend changes.

## Fallback behavior
- If `/api/me` is missing: rely on JWT claim; if neither present, show forwarder-only UI.
- If auth fails mid-session: show toast + logout + redirect to login.

