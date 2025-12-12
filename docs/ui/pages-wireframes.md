# Dark Cinematic UI - Page Wireframes & Specifications

## Design System Reference
- **Background**: `#0A0A0A` (primary), `#0F0F10` (secondary)
- **Cards**: `rgba(255,255,255,0.03)` with `rgba(255,255,255,0.08)` borders
- **Text**: `#FFFFFF` (primary), `#B9C2C9` (secondary), `#6B7280` (tertiary)
- **Accent**: `#3BA4FF` (neon blue) with `rgba(59,164,255,0.3)` glow
- **Typography**: Inter/Geist, large editorial headings (clamp for responsive)
- **Imagery**: Grayscale aviation photos, 16-24px radius, subtle vignette overlay

---

## 1. Dashboard Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero Header (h1: "Global Logistics Command Center")     │
│ Subtitle: "Real-time visibility..."                     │
├─────────────────────────────────────────────────────────┤
│ Stats Grid (4 cards: Active, Bookings, Revenue, Rate)   │
├─────────────────────────────────────────────────────────┤
│ Recent Bookings Card                                    │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Booking Item 1 (Airline, Route, Status Badge)     │   │
│ │ Booking Item 2                                    │   │
│ │ ...                                               │   │
│ └───────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│ Freight Index Widget (right side, if space)            │
└─────────────────────────────────────────────────────────┘
```

### Components
- **StatCard**: Icon (thin-line, neon blue), large number, label, optional trend indicator
- **BookingRow**: Airline logo/icon, route, weight, status badge (green/yellow/red)
- **Hero**: Large editorial typography with accent color on key words

### Responsive
- Mobile: Single column, stats stack vertically
- Tablet: 2-column stats grid
- Desktop: 4-column stats grid

---

## 2. Search Capacity Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "Find Available Capacity"                         │
├─────────────────────────────────────────────────────────┤
│ Search Form Card                                        │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Origin [IATA Input]  Destination [IATA Input]    │   │
│ │ Date [Picker]  Weight [kg]  [Search Button]      │   │
│ └───────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│ Results Grid/List                                        │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Flight Card 1                                      │   │
│ │ - Airline Logo/Name                                │   │
│ │ - Route (Origin → Destination)                     │   │
│ │ - Departure Time                                   │   │
│ │ - Available Capacity (kg)                          │   │
│ │ - Transit Time                                     │   │
│ │ - Price Estimate                                   │   │
│ │ - [Book Button]                                    │   │
│ ├───────────────────────────────────────────────────┤   │
│ │ Flight Card 2                                      │   │
│ │ ...                                                │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Components
- **SearchForm**: IATA autocomplete inputs, date picker, weight input, search button (neon blue accent)
- **FlightCard**: Glass-morphism card with hover glow, airline branding, route info, CTA button
- **EmptyState**: "No flights found" with illustration

### Imagery
- Background: Subtle grayscale airport/aircraft imagery with vignette
- Flight cards: Optional airline logo or generic plane icon

---

## 3. Rate Search & Bookings Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "Multi-Mode Rate Search"                          │
├─────────────────────────────────────────────────────────┤
│ Search Form (Origin, Dest, Mode, Weight, Date)          │
├─────────────────────────────────────────────────────────┤
│ Mode Tabs: [Air] [Ocean] [Express]                      │
├─────────────────────────────────────────────────────────┤
│ Quote Comparison Table                                   │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Mode │ Carrier │ Transit │ Price │ Status │ [Book]│   │
│ ├───────────────────────────────────────────────────┤   │
│ │ Air  │ Alpha   │ 3 days  │ $1.2k │ Instant│ [✓]  │   │
│ │ Ocean│ Maersk  │ 22 days │ $800  │ Instant│ [✓]  │   │
│ │ ...  │ ...     │ ...     │ ...   │ ...    │ ...  │   │
│ └───────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│ Booking Slide-Over Panel (opens on Book click)          │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Booking Details Form                              │   │
│ │ - Shipper/Consignee                               │   │
│ │ - Special Cargo Flags                             │   │
│ │ - Confirm Button                                  │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Components
- **ModeSelector**: Tab buttons (Air/Ocean/Express) with active state glow
- **QuoteTable**: Comparison table with sortable columns, status badges
- **BookingDrawer**: Slide-over panel with form, validation, confirmation

---

## 4. Shipment Tracking Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "Track Your Shipments"                            │
├─────────────────────────────────────────────────────────┤
│ Search/Filter Bar (Booking ID, Date Range)              │
├─────────────────────────────────────────────────────────┤
│ Shipment List                                            │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Shipment Card 1                                    │   │
│ │ - Booking ID                                       │   │
│ │ - Route                                            │   │
│ │ - Vertical Timeline (7 steps)                     │   │
│ │   • Pickup [✓]                                     │   │
│ │   • Export Customs [→]                             │   │
│ │   • Origin Terminal [→]                            │   │
│ │   • Main Transit [→]                                │   │
│ │   • Import Customs [ ]                              │   │
│ │   • Dest Terminal [ ]                               │   │
│ │   • Delivery [ ]                                    │   │
│ │ - [View Details] Button                            │   │
│ ├───────────────────────────────────────────────────┤   │
│ │ Shipment Card 2                                    │   │
│ │ ...                                                │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Components
- **Timeline**: Vertical progress tracker with icons, timestamps, status indicators (✓ completed, → in-progress, ○ pending)
- **ShipmentCard**: Expandable card showing timeline, route, carrier info

---

## 5. Airline Admin Portal

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "Airline Administration"                          │
├─────────────────────────────────────────────────────────┤
│ Stats Overview (Capacity, Bookings, Revenue)            │
├─────────────────────────────────────────────────────────┤
│ Tabs: [Capacity] [Bookings] [Analytics] [Settings]      │
├─────────────────────────────────────────────────────────┤
│ Content Area (tab-dependent)                            │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Capacity Management Table                         │   │
│ │ - Flight Number                                   │   │
│ │ - Route                                           │   │
│ │ - Available Capacity                             │   │
│ │ - [Edit] [Delete] Actions                        │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Access Control
- Only visible if `user.role === "airline_admin" || user.role === "platform_admin"`
- Show "Access Denied" message for unauthorized users

---

## 6. System Status Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "System Health Monitor"                           │
├─────────────────────────────────────────────────────────┤
│ Service Health Grid                                      │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Service │ Status │ Latency │ Uptime │ [Details]   │   │
│ ├───────────────────────────────────────────────────┤   │
│ │ API Gateway │ 🟢 │ 45ms    │ 99.9%  │ [View]      │   │
│ │ Auth       │ 🟢 │ 12ms    │ 100%   │ [View]       │   │
│ │ Booking    │ 🟡 │ 120ms   │ 99.5%  │ [View]       │   │
│ │ ...        │ ... │ ...     │ ...    │ ...          │   │
│ └───────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│ Recent Incidents Log                                    │
└─────────────────────────────────────────────────────────┘
```

### Components
- **HealthIndicator**: Color-coded status (green/yellow/red), latency display, uptime percentage
- **IncidentLog**: Chronological list of outages/maintenance events

---

## 7. Reconciliation Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "Financial Reconciliation"                        │
├─────────────────────────────────────────────────────────┤
│ Summary Cards (Total Revenue, Pending, Discrepancies)   │
├─────────────────────────────────────────────────────────┤
│ Reconciliation Table                                    │
│ ┌───────────────────────────────────────────────────┐   │
│ │ Date │ Booking ID │ Amount │ Status │ [Actions]   │   │
│ ├───────────────────────────────────────────────────┤   │
│ │ ...  │ ...        │ ...    │ ✓      │ [View]      │   │
│ └───────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│ [Run Reconciliation] Button                             │
└─────────────────────────────────────────────────────────┘
```

### Access Control
- Only visible if `user.role === "platform_admin"`

---

## 8. Settings Page

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│ Hero: "System Settings"                                 │
├─────────────────────────────────────────────────────────┤
│ Settings Sections (Tabs or Accordion)                   │
│ ┌───────────────────────────────────────────────────┐   │
│ │ [Profile] [Preferences] [API Keys] [Security]     │   │
│ ├───────────────────────────────────────────────────┤   │
│ │ Profile Settings                                  │   │
│ │ - Email                                           │   │
│ │ - Organization                                    │   │
│ │ - [Save] Button                                   │   │
│ └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Components
- **SettingsForm**: Input fields with labels, save button, validation feedback
- **FeatureFlags**: Toggle switches for UI features (including `FEATURE_FLAG_NEW_UI`)

---

## Accessibility Notes

### Focus States
- All interactive elements must have visible focus outline: `outline: 2px solid #3BA4FF`
- Keyboard navigation: Tab order follows visual flow

### ARIA Labels
- Icons: `aria-label` on all icon-only buttons
- Status indicators: `aria-live="polite"` for dynamic updates
- Forms: `aria-required`, `aria-invalid` for validation

### Contrast
- Text on dark background: Minimum 4.5:1 ratio (WCAG AA)
- Large text (18px+): Minimum 3:1 ratio
- Accent colors: Ensure sufficient contrast for status indicators

### Screen Readers
- Semantic HTML: Use `<nav>`, `<main>`, `<article>`, `<section>`
- Skip links: "Skip to main content" link at top
- Loading states: `aria-busy="true"` during async operations

---

## Responsive Breakpoints

- **Mobile**: `< 640px` - Single column, stacked cards
- **Tablet**: `640px - 1024px` - 2-column grids
- **Desktop**: `> 1024px` - Full multi-column layouts

## Animation Guidelines

- **Page Transitions**: Fade in (opacity 0→1, 250ms)
- **Card Hover**: Subtle scale (1→1.02) + border glow
- **Button Press**: Scale down (1→0.98, 100ms)
- **Loading**: Skeleton screens or spinner with `aria-busy`

