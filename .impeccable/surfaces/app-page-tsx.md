---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["components/variants/RegisterPage.tsx","components/variants/Register.tsx","components/variants/WindField.tsx","components/variants/v2.css","components/CondoDetails.tsx","components/Gallery.tsx","public/assets/site.css"]
---

Scope: `/`, the landing page (Persuade). Chosen from three layout variants on 2026-12-01 (register), then two of three overdrive candidates merged (reads itself + wind field); details open with a photo gallery. Comparison routes /v1, /v3, /o1, /o2, /o3 are not part of this surface.
Audience and job: travelers choosing one of seven places and opening its Airbnb listing. Proof: only lib/site.ts facts; every photograph is a labelled stand-in; no reviews or badges.

## Direction contract

THESIS: The seven names are the page: a large-type register, north to south by island group, that reads itself as you scroll. It refuses the equal card grid and the photo hero.
OWN-WORLD: Cream ground, Gloock display names up to 56px, Albert Sans text, gold line marks, green rules for island groups, one deep green booking field; faint gold amihan streamlines drifting north-east to south-west behind the title and across the green field.
STORY: The visitor scans names (with the place in the display line) and prices by island; the row at the reading line lights its mark and swaps the photo frame; "See details" grows that photo into a dialog with a swipeable gallery; "Airbnb" books.
FIRST VIEWPORT: Translucent cream bar (lockup, island anchors); h1 and lead over the wind field; the Luzon group with three rows (mark, name, location and facts, price, actions) beside a sticky 4:5 photo frame with the place's name, price and summary under it. Below 1024 there is no frame: each row leads with its own photograph (4:3 beside the text on tablets, full-width 3:2 on phones), because the user asked for larger property pictures on mobile (2026-12-01); the phone nav shows Places and Booking.
FORM: typographic index, position 6 of 6 on the ranked list. Signature interaction: scroll-read register with photo-to-dialog morph (View Transitions); motion grammar: one slow ambient field, one scroll-linked emphasis, one morph. seed:50e5ea781159b942
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
