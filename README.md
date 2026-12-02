# Amihan Group of Properties

Website for Amihan Group of Properties: a beach resort and six condo residences to stay in across the Philippines. Guests book a place three ways: a booking request on this site (the Direct channel), Airbnb, or Booking.com where the place has a listing. Staff decide on requests and see every place's calendar in the Dashboard (`/dashboard`).

Built with Next.js 16 on Vercel, with Supabase for the database, staff sign-in and the private storage of guests' IDs. Words are defined in `GLOSSARY.md`; the decisions behind the design are in `docs/adr/`.

Live at https://amihan-properties.vercel.app/. Vercel builds and publishes every push to `main` through its GitHub integration.

## Run it

Needs Node 24 and Docker Desktop (for the local Supabase).

```
npm install
npx supabase start          # local Postgres, Auth, Storage and a mail catcher at http://127.0.0.1:54324
cp .env.example .env.local  # then fill in the values `npx supabase status` prints (see the comments)
node --env-file=.env.local scripts/add-staff.mjs you@example.com
npm run dev                 # http://localhost:3000, Dashboard at /dashboard
```

Sign in at `/sign-in`; the sign-in email lands in the mail catcher.

## Test it

```
npm test        # the booking rules (Vitest)
npm run e2e     # the whole Direct channel in Chrome (Playwright), against the local Supabase and dev server
```

`npm run e2e` resets the Coastal Coast Residence's stays and blocks in the local database and writes screenshots to `shots/direct-channel/`.

## Where things are

- `PRODUCT.md`: who the site is for, what it must do, and what must never be invented. Read it before changing the site.
- `GLOSSARY.md` and `docs/adr/`: the booking words (Channel, Booking request, Reservation, Blocked dates, Proof of identity) and why it works this way.
- `lib/site.ts`: the content. The seven destinations, each with its name, location, price, layout, size, guests, amenities, photo, Airbnb link and, where it has one, Booking.com link (`bookingComUrl`); the check-in times and the contact address.
- `lib/booking/`: the booking rules as pure functions (nights, holds, expiry, ID deletion, iCal, the emails' text), with their tests.
- `lib/server/`: the server side: Supabase clients, the staff check, mail, calendar sync and housekeeping.
- `app/`: the home page, a place's request page (`book/[slug]`), the privacy notice, staff sign-in, the Dashboard (`dashboard/`: requests, calendar, settings), the calendar feeds (`api/ical`) and the timed jobs (`api/jobs`).
- `components/`: the register (`variants/`), the place details (`CondoDetails.tsx`), the request form (`booking/`) and the Dashboard (`dashboard/`).
- `supabase/`: the database (`migrations/`), local settings (`config.jsonc`) and local seed.
- `public/assets/`: the design kit's stylesheets and scripts, the photographs, the logos and icons, and `site.css`.
- `public/credits.html`: photo credits (Wikimedia Commons), served at `/credits`.

## Production setup

Until `NEXT_PUBLIC_SUPABASE_URL` is set, the site runs as before: Airbnb is the main button, and `/book`, `/sign-in`, `/dashboard`, `/auth` and the calendar feeds answer 404 (`directChannelOn` in `lib/site.ts`, and `proxy.ts`). So merging is safe before the steps below; the Direct channel appears once they are done.

1. **Supabase.** Create a project; run `npx supabase link` and `npx supabase db push` to apply `supabase/migrations/`. In Auth settings, turn sign-ups off, set the Site URL to the site's address and add `<site>/dashboard` to the redirect URLs, and set custom SMTP to Resend so sign-in emails come from Amihan's domain. In Auth > Email Templates, paste `supabase/templates/magic_link.html` into the Magic Link template: its link goes to `/auth/confirm`, which works when the email is opened on another device or browser (the default template's link does not).
2. **Timed jobs.** In the Supabase SQL editor, store where the site runs and its job secret:
   `select vault.create_secret('https://<site>', 'site_url'); select vault.create_secret('<CRON_SECRET>', 'cron_secret');`
   Postgres then calls `/api/jobs/sync` and `/api/jobs/housekeeping` every 15 minutes.
3. **Resend.** Add and verify the domain (DNS records), create an API key.
4. **Cloudflare Turnstile.** Create a widget for the domain.
5. **Vercel.** Set every variable in `.env.example`.
6. **First staff member.** `node --env-file=<production env file> scripts/add-staff.mjs name@example.com`; after that, Staff add each other in Dashboard > Settings.
7. **Calendars.** In Dashboard > Settings, paste each place's Airbnb and Booking.com calendar export links, and add each place's Amihan link to Airbnb and Booking.com as an imported calendar.

## Still to supply

- The real listings. The seven names and locations come from the client's brand board and are not final. Every district, price, size, amenity, summary and photograph is a stand-in.
- Each place's own Airbnb listing URL (the links open an Airbnb search for the city until then), and the Booking.com URL of each place listed there.
- A contact address in place of `hello@amihan.example`, and the site's domain (then set `metadataBase` and the canonical link in `app/layout.tsx`).
- The payment details in Dashboard > Settings > Payment message, and a legal review of the privacy notice.
