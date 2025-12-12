# SkySync Frontend Redesign — Design Directions

## Direction A: Stripe-like Minimal (Recommended)
- Visual language: high contrast dark + accent color, generous whitespace, clean cards.
- Layout: three panels — left nav, main content grid, right insights/health.
- Motion: subtle ease-out, micro-delays on cards; loading skeletons.
- Iconography: thin-line icons; minimal chrome.
- Use cases: speed, clarity, focus on booking flow and health signals.

## Direction B: Freightos-style Data-Rich
- Visual language: denser tables, badges, chips; multiple filters visible.
- Layout: top filter bar, left facets, right results + detail drawer.
- Motion: restrained; emphasize fast table updates.
- Use cases: ops teams needing side-by-side comparisons and bulk actions.

## Recommended Direction
- Choose Direction A (Stripe-like) for clarity and perceived performance; retain a data-dense table mode within results to satisfy ops needs.
- Rationale: faster comprehension, easier progressive rollout, pairs well with feature flagging and fallback UI.

## High-Fidelity Mockup Descriptions (annotated)
- Desktop (new UI flag ON):
  - Sidebar: logo, nav (Dashboard, Availability, Bookings, Health, Settings).
  - Header: search shortcut, user menu, env badge (`gateway-url`), health dot.
  - Hero band: summary KPIs (available kg, confirmed bookings, fill rate).
  - Availability area: filter bar (origin, destination, date, airline, min kg, sort), results grid/cards with inline book CTA opening a right-side booking drawer.
  - Bookings: paginated list with status chips, created_at, idempotency key hover.
  - Health panel: service chips (gateway/auth/booking/aggregator/ledger) with last-checked timestamp.
  - Toast stack bottom-right; error boundary full-bleed fallback.
- Tablet:
  - Collapsible sidebar; filters in accordion; two-column results.
  - Booking drawer slides full-height.
- Mobile:
  - Bottom nav; filters in sheet; cards stack; booking opens full-screen sheet; health chips in a horizontal scroll.

## Component Library Notes
- Primitives: Button (primary/secondary/ghost), Input, Select, Badge, Tag, Card, Drawer, Toast, Table, Skeleton, Tooltip, Modal, Tabs.
- Interaction: focus ring `0 0 0 2px rgba(94, 234, 212, 0.5)`; hover lift on cards; drawer slide `200ms` ease-out.
- States: loading skeletons for tables/cards; empty/error states with retry.

## tokens.json
See `docs/ui/tokens.json` for colors, type scale, spacing, radii, motion.

