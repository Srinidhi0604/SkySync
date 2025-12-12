# How to Enable Dark Cinematic UI

## Quick Enable (Browser Console)

1. Open your browser to `http://localhost:8082`
2. Open Developer Console (F12)
3. Run this command:
```javascript
localStorage.setItem('FEATURE_FLAG_NEW_UI', 'true');
window.location.reload();
```

## Disable (Rollback)

```javascript
localStorage.setItem('FEATURE_FLAG_NEW_UI', 'false');
window.location.reload();
```

## Available Pages

Once enabled, navigate to:
- **Dashboard**: `http://localhost:8082/#/dashboard`
- **Search Capacity**: `http://localhost:8082/#/capacity`
- **Rate Search & Bookings**: `http://localhost:8082/#/bookings/search`
- **Shipment Tracking**: `http://localhost:8082/#/tracking`
- **System Status**: `http://localhost:8082/#/status`
- **Airline Admin**: `http://localhost:8082/#/admin` (requires airline_admin role)
- **Reconciliation**: `http://localhost:8082/#/reconciliation` (requires platform_admin role)
- **Settings**: `http://localhost:8082/#/settings`

## Login Credentials

Use these test accounts:
- `platform_admin@example.com` / `password`
- `airline_admin@example.com` / `password`
- `forwarder@example.com` / `password`

## Features

✅ Dark cinematic design (#0A0A0A background, neon blue accents)
✅ Large editorial typography
✅ Glass-morphism cards with subtle glow
✅ Thin-line icons
✅ Responsive layouts
✅ Full API integration (no backend changes)
✅ Feature flag toggle for safe rollback

