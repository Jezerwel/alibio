# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Travelers looking for a place to stay in the Philippines. Most guests are on a trip, but anyone can book: there is no single segment to design for, so a page must work for a holiday family, a work trip and an airport stopover alike.

The guest's job on the site: see what each place is, where it is and what it costs a night, then go to its Airbnb listing to book.

## Product Purpose

The website of Amihan Group of Properties. It shows the group's seven places to stay and sends each guest to that place's Airbnb listing. Success is a guest who finds the right place and opens its Airbnb page.

## Positioning

Open decision (not confirmed by the client). What the repository shows: one group runs a beach resort and six condo residences across the country, from Antique and Boracay to Iloilo, Pampanga, Quezon City, NAIA and Davao. A single Airbnb host listing cannot show that range on one page.

## Operating Context

- Booking, payment, calendars and reviews all live on Airbnb. The site has no booking engine, account, form or payment.
- Each place links to its own Airbnb listing and to a Google Maps search for its district and city.
- Guests compare these places with other Airbnb listings, so the facts they compare (type, location, guests, size, price a night, amenities) come first.
- Check-in from 14:00 (self check-in), check-out by 11:00.

## Capabilities and Constraints

- **Static site.** Next.js 16 static export; `next build` writes `out/` for any static host. No server, no database.
- **Content lives in `lib/site.ts`.** One resort (Amihan Sol del Mar Resort, Antique) and six residences: Saint Dominique (Iloilo City), SMDC Residence (Pampanga), SMDC Residence (Quezon City), Coastal Coast Residence (Boracay), Megaworld Residence (NAIA, Metro Manila), Megaworld Residence (Davao City).
- **Booking is Airbnb only.** No direct booking or inquiry flow is planned.
- **Place details** open in a dialog on desktop and a drawer on phones.
- **Terminology.** The group is "Amihan Group of Properties" ("Amihan" for short). A "destination" or "place" is any of the seven; a "residence" is a condo unit; "the resort" is Sol del Mar. The main action is "Book a stay".
- **Not yet supplied:** each place's real Airbnb URL (links open an Airbnb city search until then), the contact email (`hello@amihan.example` is a placeholder) and the site's domain.

## Brand Commitments

- **Amihan replaces Alibio.** Alibio is retired. `design-system/tokens.json` and `design-system/components.css` still hold the Alibio system; they are stale and must not steer new work.
- **Names come from the client's brand board and are not final.** Each destination also has a brand-board icon (`mark` in `lib/site.ts`).
- **Logos:** `public/assets/brand/amihan-emblem.svg`, `amihan-lockup.svg`, `amihan-logo.svg`, `amihan-logo-cream.svg`, built by `scripts/build-logo.py` from the brand board.
- **Tagline:** "Places that feel like home".
- **Voice (carried from the incumbent site, not separately confirmed for Amihan):** say what it is plainly; facts over adjectives; buttons are a verb and an object; sentence case; no exclamation marks; pesos as ₱2,400; 24-hour times.

## Evidence on Hand

- Seven destinations with names and locations from the brand board.
- **Stand-ins, to be replaced:** every district, price, size, amenity list, summary and photograph. Photographs are Wikimedia Commons stand-ins, credited in `public/credits.html` and `public/assets/img/credits.json`.
- **Absent, never fabricate:** guest reviews, ratings, review counts, testimonials, guest numbers, awards, press and Superhost or other Airbnb badges. Add them only when real and, for quotes, with the guest's consent.

## Product Principles

1. **Airbnb closes the sale.** The site's job ends at a clear, trustworthy hand-off to the right listing; it never imitates a booking engine.
2. **Facts a guest compares, first.** Place, type, guests, size and price a night are always visible before any mood or story.
3. **Seven places, one group.** Each place keeps its own character, and the group stays recognisable across all of them.
4. **Truth over polish.** Stand-in content is labelled as such in the code, and no proof is shown that the group cannot back up.
