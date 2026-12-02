// The register page shell: `/` uses it plain; /o1, /o2 and /o3 turn on one overdrive each for comparison.
import { display, rootFaces, text } from '@/components/fonts';
import { Register, type FrameMode } from '@/components/variants/Register';
import { WindField } from '@/components/variants/WindField';
import { directChannelOn, lowestPrice, peso, site, withBase } from '@/lib/site';
import '@/components/variants/v2.css';

export function RegisterPage({ mode = 'hover', wind = false }: { mode?: FrameMode; wind?: boolean }) {
  return (
    <div className={`v2 v2--${mode}${wind ? ' v2--wind' : ''} ${display.variable} ${text.variable}`}>
      {/* the faces on :root as well, for the details dialog and drawer, which portal out of this element */}
      <style>{rootFaces}</style>
      <header className="v2-top">
        <div className="v2-wrap v2-top__bar">
          <a href="#top" className="v2-logo" aria-label={site.name}>
            <img src={withBase('/assets/brand/amihan-lockup.svg')} alt="" width={180} height={46} />
          </a>
          <nav aria-label="Main" className="v2-nav">
            <a className="v2-nav__phone" href="#luzon">Places</a>
            <a href="#luzon">Luzon</a>
            <a href="#visayas">Visayas</a>
            <a href="#mindanao">Mindanao</a>
            <a href="#booking">Booking</a>
          </nav>
        </div>
      </header>

      {/* the sections sit in a div: the kit's system.css sizes every `main > section` to a screen */}
      <main id="top"><div className="v2-wrap">
        <div className="v2-intro">
          {wind && <WindField tone="cream" className="v2-wind v2-wind--intro" avoid="h1, p" />}
          <h1>Seven places to stay in the Philippines</h1>
          <p>
            A beach resort and six condo residences, from Pampanga in the north to Davao in the south, from{' '}
            <span data-assumed="">{peso(lowestPrice)}</span> a night. {directChannelOn ? 'Ask us directly, or book on Airbnb.' : 'Every one is booked on Airbnb.'}
          </p>
        </div>
        <Register mode={mode} />
      </div></main>

      <section className="v2-booking" id="booking" aria-labelledby="v2-booking-h">
        {wind && <WindField tone="green" className="v2-wind" avoid="h2, .v2-booking__text" />}
        <div className="v2-wrap v2-booking__grid">
          <h2 id="v2-booking-h">{directChannelOn ? 'Ask us directly, or book on Airbnb' : 'Booked and paid on Airbnb'}</h2>
          <div className="v2-booking__text">
            {directChannelOn ? <p>
              Choose your nights on a place&rsquo;s page and send us a request. We hold the nights for 24 hours and reply
              by email. Once we accept, we send the payment details; you pay nothing before that. Every place is
              also listed on Airbnb, where you book and pay through Airbnb.
            </p> : <p>
              Every Amihan property is listed on Airbnb. You book, pay and message the host there, and Airbnb pays
              the host only after check-in.
            </p>}
            <dl>
              <div><dt>Check-in</dt><dd>{site.checkIn}</dd></div>
              <div><dt>Check-out</dt><dd>{site.checkOut}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <footer className="v2-footer">
        <div className="v2-wrap v2-footer__grid">
          <img className="v2-footer__logo" src={withBase('/assets/brand/amihan-logo.svg')} alt={site.name} width={900} height={500} />
          <p className="v2-footer__tagline">{site.tagline}</p>
          <ul className="v2-footer__links">
            {directChannelOn && <li><a href="/privacy">Privacy</a></li>}
            <li><a href="https://www.airbnb.com/help" target="_blank" rel="noopener">Airbnb help</a></li>
            <li><a href={`mailto:${site.email}`}>Email us</a></li>
            <li><a href={withBase('/credits')}>Photographs via Wikimedia Commons</a></li>
          </ul>
          <p className="v2-footer__legal">&copy; 2026 {site.name}</p>
        </div>
      </footer>
    </div>
  );
}
