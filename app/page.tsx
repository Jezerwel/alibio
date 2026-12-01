// type: place (Amihan Group of Properties: six condo residences and a beach resort, every one booked on Airbnb)
// deal: hero place (printed), nav plain words, footer footer-columns, rhythm colour-band (the close on .ground-brand,
// the brand's deep green #1e3a2b), buttons arrow, mark: the client's logo (brand board, redrawn as SVG),
// the offer as rooms (row, six), the place as tall-small (#resort), type moment not used (seven places, no one street)
// palette: the client's own (start.mjs brand: cream, deep green, gold from the brand board); type garamond
// (EB Garamond / Jost), the kit pairing nearest the board's classical serif; display tracking 0 (ui.bans)
// moments: word-highlight in #booking
import { SiteHeader } from '@/components/SiteHeader';
import { ActionBar, Booking, Destinations, Hero, Residences, Resort, SiteFooter } from '@/components/Sections';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <Hero />
        <Destinations />
        <Resort />
        <Residences />
        <Booking />
      </main>
      <SiteFooter />
      <ActionBar />
    </>
  );
}
