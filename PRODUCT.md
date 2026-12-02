# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Travelers looking for a place to stay in the Philippines. Most guests are on a trip, but anyone can book: there is no single segment to design for, so a page must work for a holiday family, a work trip and an airport stopover alike.

The guest's job on the site: see what each place is, where it is and what it costs a night, then send Amihan a booking request for their nights, or go to the place's Airbnb (or Booking.com) listing to book there.

## Product Purpose

The website of Amihan Group of Properties. It shows the group's seven places to stay, takes booking requests on the Direct channel, and sends guests who prefer them to Airbnb or Booking.com. Staff decide on requests and see every place's calendar in the Dashboard. Success is a guest who finds the right place and sends a request Staff can accept, or opens its listing on another channel.

## Positioning

Open decision (not confirmed by the client). What the repository shows: one group runs a beach resort and six condo residences across the country, from Antique and Boracay to Iloilo, Pampanga, Quezon City, NAIA and Davao. A single Airbnb host listing cannot show that range on one page.

## Operating Context

- Three channels (GLOSSARY.md): Airbnb, Booking.com (for places that have a listing) and the Direct channel on this site. On the Direct channel a guest sends a booking request with a photo of their ID; Staff accept or decline it within 24 hours and send payment details by email. The site takes no money (docs/adr/0002).
- The channels stay in step through iCal calendar links, read every 15 minutes (docs/adr/0003).
- Each place links to its own Airbnb listing and to a Google Maps search for its district and city.
- Guests compare these places with other Airbnb listings, so the facts they compare (type, location, guests, size, price a night, amenities) come first.
- Check-in from 14:00 (self check-in), check-out by 11:00.

## Capabilities and Constraints

- **Server and database.** Next.js 16 on Vercel with Supabase (Postgres, Auth, private Storage) for the Direct channel and the Dashboard (docs/adr/0001). The home page and the privacy notice are still static.
- **Content lives in `lib/site.ts`.** One resort (Amihan Sol del Mar Resort, Antique) and six residences: Saint Dominique (Iloilo City), SMDC Residence (Pampanga), SMDC Residence (Quezon City), Coastal Coast Residence (Boracay), Megaworld Residence (NAIA, Metro Manila), Megaworld Residence (Davao City).
- **Proof of identity is sensitive personal information** (Data Privacy Act of 2012): collected with consent, kept private, deleted on a schedule (docs/adr/0004). The privacy notice (`/privacy`) is a draft that needs legal review.
- **Place details** open in a dialog on desktop and a drawer on phones.
- **Terminology.** The group is "Amihan Group of Properties" ("Amihan" for short). A "destination" or "place" is any of the seven; a "residence" is a condo unit; "the resort" is Sol del Mar. The main action is "Book a stay"; on a place it is "Request to book". Booking words are defined in GLOSSARY.md.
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

1. **A person confirms every direct stay.** The site takes requests, not payments; Staff accept each one (replaces "Airbnb closes the sale", docs/adr/0002).
2. **Facts a guest compares, first.** Place, type, guests, size and price a night are always visible before any mood or story.
3. **Seven places, one group.** Each place keeps its own character, and the group stays recognisable across all of them.
4. **Truth over polish.** Stand-in content is labelled as such in the code, and no proof is shown that the group cannot back up.
