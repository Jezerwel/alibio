# Keep Channels in step by iCal, not a channel manager

**Blocked dates** come from each **Destination**'s Airbnb and Booking.com iCal exports, which the server reads on a schedule (every 15–30 minutes). The site publishes its own iCal feed per Destination, holding Direct **Reservations** and Staff blocks, which Staff add to Airbnb and Booking.com. We chose this over a paid channel manager (Beds24, Hostaway) because it costs nothing and Booking.com's API is open only to approved connectivity partners.

## Consequences

- Each channel's calendar lags by up to about an hour, so two Channels can take the same nights in that window. Staff confirming every **Booking request** (ADR-0002) is the guard on the Direct side; a clash between Airbnb and Booking.com stays possible, as it is today.
