# Rate Search → Compare → Book (UI State Diagram)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Searching: submitRateSearch
  Searching --> Results: quotesLoaded
  Searching --> Error: requestFailed
  Error --> Searching: retry
  Error --> Idle: clear

  Results --> BookingPanelOpen: clickBook(quote)
  BookingPanelOpen --> Confirming: confirmBooking
  Confirming --> BookingConfirmed: success
  Confirming --> BookingError: failure
  BookingError --> BookingPanelOpen: adjustDetails
  BookingError --> Results: cancel

  BookingConfirmed --> ShipmentDetail: navigate(/bookings/:id)
  ShipmentDetail --> Results: backToSearch
```

## Notes
- Air quotes: derived from existing backend capacity search (`/search`) when available.\n+- Ocean/Express: UI-mocked quotes; booking confirmation can be UI-mocked when backend lacks multi-mode support.\n+- Backend is never modified; all adapters are client-side.

