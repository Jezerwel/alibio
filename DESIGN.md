---
name: Amihan Group of Properties
description: Seven places to stay in the Philippines, set as a large-type register on a cream ground and booked on Airbnb.
colors:
  cream: "#f3eee5"
  paper: "#e8e0d2"
  ink: "#1b2620"
  muted: "#596059"
  green: "#1e3a2b"
  gold: "#8a6a32"
  gold-light: "#d8b878"
  line: "color-mix(in oklab, #1b2620 16%, transparent)"
typography:
  display:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(36px, 4.4vw, 64px)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "0em"
  name:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(34px, 3.7vw, 56px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0em"
  headline:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(34px, 3.4vw, 48px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0em"
  title:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(26px, 2.2vw, 32px)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0em"
  price:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.2
    fontFeature: "tnum"
  body:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  hairline: "2px"
  photo: "4px"
  button: "8px"
  sheet: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  gutter-phone: "24px"
  gutter-tablet: "40px"
  gutter-desktop: "120px"
  section: "112px"
  section-phone: "72px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.cream}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 24px"
  link-action:
    textColor: "{colors.green}"
    typography: "{typography.body}"
    height: "40px"
  link-book:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "40px"
  register-row-name:
    textColor: "{colors.ink}"
    typography: "{typography.name}"
  register-row-name-active:
    textColor: "{colors.green}"
    typography: "{typography.name}"
  group-heading:
    textColor: "{colors.green}"
    typography: "{typography.title}"
    padding: "16px 0 6px"
  photo-frame:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.photo}"
  booking-field:
    backgroundColor: "{colors.green}"
    textColor: "{colors.cream}"
    padding: "112px 0"
  details-sheet:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    width: "min(960px, calc(100vw - 48px))"
  gallery-button:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  gallery-count:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: Amihan Group of Properties

## Overview

**Creative North Star: "The Register in the Wind"**

The seven place names are the page. They are set large in Gloock, as an index read north to south by island group, on a warm cream ground. Brushed gold is line work: the destination marks, the place names at half size, and the amihan, the north-east monsoon, drawn as faint gold streamlines drifting from the top right to the bottom left behind the title and across the one deep green field. Photographs are framed, never full bleed; one stands beside the register and changes with the row at the reading line.

The density is that of a printed guest register: generous type, thin rules, few colors, no boxes. Facts a guest compares (place, type, size, guests, price a night) sit directly under each name, in Albert Sans at text size. The system is flat and light only; depth comes from tone (cream, paper, green) and from the one dialog that floats over the page.

Motion follows one grammar: one slow ambient field (the wind), one scroll-linked emphasis (the reading line), one morph (the photograph growing into the details dialog). All three settle to a still, complete state under reduced motion.

**Key Characteristics:**
- Large serif place names as the primary visual element, not photographs or cards.
- Cream ground, ink text, deep green for the active name, rules and the booking field, gold for line work only.
- Thin rules (1px line, 2px green above each island group) instead of containers.
- One deep green field per page, carrying the booking hand-off.
- Photographs framed at 4px radius with a 1px inset edge, labelled stand-ins.
- Text links with underlines as the page's actions; one filled button, inside the details dialog.

## Colors

A warm, low-chroma palette from the client's brand board: cream paper, green-black ink, a deep forest green, and brushed gold.

### Primary
- **Forest Green** (green): the active place name, the 2px rule and heading of each island group, the "See details" action, the focus ring, the filled "Book on Airbnb" button and the booking field's ground. On cream it is the system's voice; as a ground it appears once.

### Secondary
- **Brushed Gold** (gold): line work on cream. The destination marks (28px Tabler line icons, stroke 1.25), the short place name after each name, and the wind streamlines on the cream intro (at 42% alpha). 4.3:1 on cream, so it carries large or bold text and icons, not body copy.
- **Light Gold** (gold-light): the wind streamlines on the green field (at 55% alpha) and the text selection highlight.

### Neutral
- **Cream** (cream): the page ground, the top bar (94% with a 10px backdrop blur over the wind), the details dialog and drawer, the text on green, and the browser theme color.
- **Paper** (paper): the empty photo frame behind images, and the close button's hover.
- **Register Ink** (ink): body text, place names at rest, prices.
- **Sage Muted** (muted): lead paragraph, facts lines, "a night", captions, legal line.
- **Line** (line): 1px rules between rows, under the top bar, above the legal line; the faint underline under book links.

### Named Rules
**The One Green Field Rule.** Forest green fills one band per page, the booking field. Everywhere else it is ink for the row in hand, the group rules and the actions.

**The Gold Is Line Rule.** Gold is drawn, never filled: marks, streamlines, the short place name. No gold buttons, backgrounds or badges.

## Typography

**Display Font:** Gloock (with Georgia, serif), weight 400 only.
**Body Font:** Albert Sans (with system-ui, sans-serif).

**Character:** A high-contrast, slightly condensed serif for every name, heading and price, against a clean geometric sans for facts and actions. Both load through next/font and are also set on `:root`, so the portalled dialog and drawer use them.

### Hierarchy
- **Display** (400, clamp(36px, 4.4vw, 64px), 1.06): the booking statement on the green field, max 14ch.
- **Name** (400, clamp(34px, 3.7vw, 56px), 1.05, balanced wrap): each place name in the register. 26px below 640px in the plain list, 30px in the photo list. The short place name follows at 0.5em in gold (15px muted on phones).
- **Headline** (400, clamp(34px, 3.4vw, 48px), 1.1): the page h1, max 18ch, balanced. 32px on phones.
- **Title** (400, clamp(26px, 2.2vw, 32px), 1.15): island group headings, in green. The details title is 32px/40px (24px/30px on phones); the frame caption name is 22px (19px on phones); the footer tagline is 24px.
- **Price** (400, 24px, 1.2, tabular figures): the price a night beside each name, 17px on phones. "a night" follows in 14px muted Albert Sans.
- **Body** (400, 16px, 1.6): running text; 18px in the booking field; lead and captions capped at 36–42ch.
- **Body small** (400, 15px): facts lines, captions, phone nav. 14px for legal, booking terms and the gallery counter.
- **Label** (500, 13px, 0.01em, sentence case): the amenities list label in the details dialog.

### Named Rules
**The Seven Names Rule.** The place names are the largest recurring type on the page. Nothing in the register competes with them: no photo hero, no card titles.

**The Peso in Gloock Rule.** Prices and the ₱ sign are set in Gloock, because Albert Sans has no peso glyph. Figures are tabular.

**The Upright Rule.** Every face is upright and tracked at 0 or wider. Emphasis comes from Gloock, weight 500–600 or green, never italics.

## Layout

A centred wrap of `min(1200px, 100vw − 2 × gutter)`; the gutter is 24px on phones, 40px from 640px and 120px from 1280px. The top bar is sticky, 72px tall (60px on phones), with the lockup at 40px (32px on phones) and island anchors; `scroll-padding-top` matches the bar.

From 1024px the intro and the register use an 8:4 grid with 48px between. Each register row is a three-column grid: 28px mark, name and facts, right-aligned price, with the actions under the name; rows are padded 18px/14px and separated by 1px rules. The 4:5 photo frame sits sticky at 104px from the top in the 4-column track, with the place's name, location, price and summary under it. Island groups stand 32px apart; the register ends 120px above the booking field.

Below 1024px the register has no photo frame, on purpose: each row leads with its own photograph, so the pictures are large on narrow screens. On tablets the row is a 5:6 split (4:3 photo beside name, price and actions); below 640px it stacks (full-width 3:2 photo, then name, price, actions). The marks are hidden below 1024px. The booking field is a 7:5 grid with 112px vertical padding (72px on phones). The footer is logo (104px), tagline and right-aligned links, collapsing to one column on phones.

## Elevation & Depth

The page is flat. Depth comes from tone (cream ground, paper behind photographs, the green field) and from the translucent top bar, which blurs the wind behind it. Shadows appear only on what floats above the page: the details dialog and the gallery's buttons.

### Shadow Vocabulary
- **Dialog lift** (`box-shadow: 0 1px 2px oklch(0 0 0 / 0.06), 0 8px 24px oklch(0 0 0 / 0.12), 0 24px 64px oklch(0 0 0 / 0.18)`): the centred details dialog, over a 50% dark overlay.
- **Control lift** (`box-shadow: 0 1px 2px oklch(0 0 0 / 0.12), 0 4px 12px oklch(0 0 0 / 0.16)`): the round previous and next buttons over gallery photographs.

### Named Rules
**The Flat Page Rule.** Nothing that sits in the page flow carries a shadow. Only the dialog and controls laid over a photograph lift.

## Shapes

Corners are nearly square. Photographs (frame, row photos, thumbnails) take a 4px radius and a 1px inset outline in black at 10% so a light photo keeps its edge on cream. The details dialog is 2px; the phone drawer has 12px top corners and a 40×4px grip. The one filled button takes 8px. Round shapes are kept for controls over photographs: 44px circular gallery buttons and a pill counter. Rules carry the structure: 1px line between rows, 2px green above each island group.

## Components

### Buttons
Restrained and singular: one filled button, used only where the hand-off to Airbnb is final.
- **Shape:** gently rounded (8px), 44px tall.
- **Primary ("Book on Airbnb", details dialog):** green ground, cream text, Albert Sans 500, 24px side padding, the Airbnb icon on a cream disc before the label and a drawn arrow after it. Stretches full width in the phone drawer.
- **Hover:** the ground steps 14% toward ink; the arrow moves 3px right on fine pointers.
- **Close:** a 44px icon button (Tabler X, 20px), paper on hover, scales to 0.96 on press.

### Text actions
The register's actions are underlined text, 40px tall, weight 600.
- **See details:** green, underline at 35% green, offset 5px; the underline goes solid on hover.
- **Airbnb:** ink with an 18px Airbnb icon, underline in the line color, solid on hover.
- **Nav and footer links:** weight 500, underline transparent or line-colored at rest, solid on hover (200ms).

### Register row (signature)
One place per row: gold mark, the name in Gloock with its short place name in gold, the facts line in muted Albert Sans (location in ink, 500), the price in Gloock with "a night", then "See details" and "Airbnb". The row at the reading line (42% down the viewport) is the one active row: its name turns green, its mark goes to full opacity and scales to 1.15, and the frame shows its photograph. Every other name rests at ink 58% into cream, every other mark at 45% opacity. Hover and focus also make a row active.

### Photo frame
A sticky 4:5 frame on paper with every place's photograph stacked. The active photograph wipes up over the last (clip-path, 700ms, `cubic-bezier(0.16, 1, 0.3, 1)`) while settling from 1.06 to 1 scale (1200ms). A caption under it gives the name, location and price, and the summary.

### Details dialog and drawer
From 640px, a centred Radix dialog (960px max, two columns: gallery left, facts right) that grows out of the frame's photograph through a 520ms view transition; otherwise it rises from 0.96 (250ms in, 150ms out). Below 640px, a Vaul bottom drawer at up to 92% of the screen with a 16:9 gallery on top; the drawer scrolls, so Vaul's tall overscroll filler (its `::after`) is removed to leave no empty scroll space under the content. The text column holds the title, location, price, summary, facts with 20px Tabler line icons in green, the amenities in two columns under a label, check-in and check-out rows, and the primary button.

### Gallery
An Embla carousel filling the dialog's photo column: drag or swipe, arrow keys, and a bar along the foot with a pill counter ("2 / 3") on the left and two 44px round buttons on the right. Disabled ends stay focusable at 40% opacity; buttons scale to 0.94 on press.

### Booking field
The one green field: the display statement on the left, a short paragraph at 18px in cream (85% into green) and the check-in and check-out times on the right. Gold streamlines drift across it.

### Amihan wind field
A canvas of tapered gold streamlines curving from the north-east to the south-west, behind the intro (in gold on cream) and across the booking field (in light gold on green). Streamlines bend away from the pointer, fade to 12% behind the headings and text, run only while on screen, and draw one settled frame with no motion under reduced motion.

### Navigation
A sticky top bar: the Amihan lockup left; island anchors (Luzon, Visayas, Mindanao) and Booking right, weight 500, 28px apart. On phones only "Places" and "Booking" show. A 1px line closes the bar.

## Do's and Don'ts

### Do:
- **Do** let the place names lead: Gloock 400 at up to 56px, one name per row, read north to south by island group.
- **Do** keep one active row at a time, green with its mark lit, and rest the others at ink 58% into cream.
- **Do** set prices in Gloock with tabular figures, written as ₱2,400, followed by "a night".
- **Do** let each row lead with its own large photograph below 1024px instead of a shared frame.
- **Do** frame every photograph at 4px with the 1px inset black 10% outline, and keep it marked as a stand-in.
- **Do** use underlined text links for page actions and keep the single filled green button for the final "Book on Airbnb".
- **Do** give every motion a still, complete state under reduced motion.

### Don't:
- **Don't** fill anything with gold; gold is line work only.
- **Don't** add a second green field, or shadows to anything in the page flow.
- **Don't** use italics, negative letter-spacing, uppercase labels or label lines above headings.
- **Don't** show ratings, review counts, testimonials or Airbnb badges; none exist.
- **Don't** use the retired Alibio system (`design-system/tokens.json`, `components.css`), its EB Garamond and Jost pairing or its blue action color.
