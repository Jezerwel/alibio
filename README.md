# Amihan Group of Properties

Website for Amihan Group of Properties: a beach resort and six condo residences to stay in across the Philippines. Each place links to its Airbnb listing; booking happens on Airbnb only.

Built with Next.js 16 as a static export: `next build` writes the whole site to `out/`, ready for any static host.

Live at https://jezerwel.github.io/alibio/. Every push to `main` builds and publishes it through GitHub Pages (`.github/workflows/deploy.yml`, base path `/alibio`).

## Run it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # writes out/
```

## Where things are

- `PRODUCT.md`: who the site is for, what it must do, and what must never be invented. Read it before changing the site.
- `lib/site.ts`: the content. The seven destinations (Amihan Sol del Mar Resort in Antique, then the six residences), each with its name, location, price, layout, size, guests, amenities, photo and Airbnb link; the check-in times and the contact address. Edit this file to change a listing.
- `app/`: the page (`page.tsx`) and the document head (`layout.tsx`).
- `components/`: the page sections (`Sections.tsx`), the header, and the place details (`CondoDetails.tsx`: a Radix dialog on desktop, a Vaul drawer on phones, Tabler icons for the amenities).
- `public/assets/`: the design kit's stylesheets and scripts, the photographs, the logos (`brand/`) and `site.css`, the page's own styles and the Amihan colours and fonts.
- `public/credits.html`: photo credits (Wikimedia Commons).
- `scripts/build-logo.py`: builds the Amihan logo SVGs in `public/assets/brand/`.
- `design-system/`: the brand guide (`README.md`). Its `tokens.json` and `components.css` still hold the retired Alibio system.

## Still to supply

- The real listings. The seven names and locations come from the client's brand board and are not final. Every district, price, size, amenity, summary and photograph is a stand-in.
- Each place's own Airbnb listing URL. The links open an Airbnb search for the city until then.
- A contact address in place of `hello@amihan.example`, and the site's domain (then set `metadataBase` and the canonical link in `app/layout.tsx`).
