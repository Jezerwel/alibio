# Amihan Group of Properties

Amihan Group of Properties runs a beach resort and six condo residences across the Philippines. Every place is booked on Airbnb, so the website shows each place and sends the guest to its Airbnb listing. Tagline: "Places that feel like home". Product facts and the things never to invent are in `../PRODUCT.md`.

Amihan replaces the earlier Alibio brand. `tokens.json` and `components.css` in this folder still hold the retired Alibio system (sea palette, TT Ramillas and Proxima Nova) and the site does not load them. The live values are in `public/assets/site.css` on top of the design kit's `public/assets/system.css`. Do not take colours or type from the two Alibio files.

## Content fundamentals

- **Say what it is, plainly.** The h1 names the thing and the place: "Condos and a resort in the Philippines". No slogans in headings; the tagline lives in the footer only.
- **Facts over adjectives.** A residence card gives the name, the price a night, the location, then the layout, size and guests: "Studio, 24 m², 2 guests".
- **Buttons are a verb and an object.** The main action is "Book a stay" everywhere it appears (nav, hero, closing band, phone bar). Each place offers "See details" and "Book on Airbnb".
- **Pesos with the sign and thousands comma:** ₱2,400. Times in 24-hour form: "From 14:00".
- **Sentence case** for every heading, label and button. No exclamation marks.
- **Never invent proof.** No ratings, review counts, guest quotes or badges unless they are real and the guest agreed.

## Visual foundations

Values as shipped in `public/assets/site.css`.

- **Ground and ink.** A cream ground (`#f3eee5`) with deep green-black ink (`#1b2620`); muted text `#596059`; one raised surface `#e8e0d2`.
- **Deep green** (`#1e3a2b`) is the action colour (buttons, links) and fills the brand band of the closing section and footer, where text and the logo turn cream.
- **Gold** (`#8a6a32`) colours only the destination line icons, the brand board's icons beside each place. The brushed gold gradient stays in the logo.
- **Type.** Headings in EB Garamond at 400 with no negative tracking; everything else in Jost. Both load from Google Fonts.
- **Photographs** are stand-ins from Wikimedia Commons until the real places are photographed. No text or filter on a photograph; a 1px inset outline at 10% keeps a light photo's edge on the cream.
- **Motion.** The hero enters once on load. The booking statement fills in word by word as it scrolls past. Residence cards lift 2px on hover and their photo zooms to 1.03. Place details open as a dialog on desktop and a drawer on phones; with reduced motion they fade only.

## Iconography

- **Destination icons:** Tabler line icons at 24px, stroke 1.5, in gold, one per place as the brand board assigns them (beach, church, skyscraper, ripple, plane, mountain).
- **Amenity icons:** Tabler line icons in the action colour, in the place details.
- **Airbnb:** the Airbnb icon in its own colours beside "Book on Airbnb". It is Airbnb's trademark: never recolour it, never use it as Amihan's mark.
- **Logos:** see `public/assets/brand/README.md`.
