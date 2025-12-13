import React from "react";
import { AdvancedBookingWorkspace } from "../workspace/AdvancedBookingWorkspace";

/**
 * Carrier Inbound Bookings
 * Carrier-first wrapper around the existing Booking Workspace.
 * Read-only safe: uses existing listBookings adapter.
 */
export const CarrierInboundBookingsPage: React.FC = () => {
  return <AdvancedBookingWorkspace />;
};


