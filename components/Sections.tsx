import type { ComponentType, CSSProperties } from 'react';
import {
  IconBeach, IconBuildingChurch, IconBuildingSkyscraper, IconMountain, IconPlane, IconRipple,
} from '@tabler/icons-react';
import { Arrow } from './Arrow';
import { CondoDetails } from './CondoDetails';
import {
  destinations, lowestPrice, mapSearch, peso, residences, resort, site, srcSet, type Mark, type Property,
} from '@/lib/site';
import { withBase } from '@/lib/site';

const cssVars = (v: Record<string, string>) => v as CSSProperties;

type IconProps = { size?: number; stroke?: number; 'aria-hidden'?: boolean };
/** the line icon the brand board puts beside each destination */
const markIcon: Record<Mark, ComponentType<IconProps>> = {
  resort: IconBeach, church: IconBuildingChurch, tower: IconBuildingSkyscraper,
  wave: IconRipple, plane: IconPlane, mountain: IconMountain,
};

function BookOnAirbnb({ p, className = 'tile__book link' }: { p: Property; className?: string }) {
  return (
    <a className={className} href={p.airbnbUrl} target="_blank" rel="noopener">
      <img className="ic" data-icon="airbnb" src={withBase("/assets/icons/airbnb.svg")} alt="" width={20} height={20} loading="lazy" />
      Book on Airbnb
    </a>
  );
}

export function Hero() {
  return (
    <section className="hero hero--place" data-enter="" aria-labelledby="hero-h">
      <picture className="hero__bg" data-phone-fill="">
        <source media="(max-width: 639px)" srcSet={withBase("/assets/img/photo-f194508631-780x975.webp 780w")} sizes="100vw" />
        <img
          src={withBase("/assets/img/photo-f194508631.webp")}
          srcSet={withBase("/assets/img/photo-f194508631-500.webp 500w, /assets/img/photo-f194508631-960.webp 960w, /assets/img/photo-f194508631-1280.webp 1280w, /assets/img/photo-f194508631.webp 1920w")}
          sizes="100vw" width={1920} height={1444}
          alt="A bedroom with a made double bed and a glass wall open to the sea"
          style={cssVars({ '--ly-pos': '50% 55%' })}
          fetchPriority="high" decoding="async" data-source="stand-in" data-subject="a bedroom with a sea view"
        />
      </picture>
      <div className="wrap"><div className="hero-text">
        <div className="hero__text">
          <h1 id="hero-h">Condos and a resort in the Philippines</h1>
          <p className="hero__lead">Seven places from Boracay to Davao, booked by the night on Airbnb.</p>
          <div className="btn-row"><a className="btn btn--primary" href="#residences">{site.mainAction}<Arrow /></a></div>
        </div>
      </div></div>
    </section>
  );
}

export function Destinations() {
  return (
    <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
      <div className="wrap">
        <div className="section-head"><h2 id="visit-h">Property destinations</h2></div>
        <div className="grid grid--top">
          <ul className="visit__rows destinations span-6">
            {destinations.map((p) => {
              const Icon = markIcon[p.mark];
              return (
                <li key={p.slug}>
                  <span className="destination">
                    <Icon size={24} stroke={1.5} aria-hidden />
                    <span><span className="destination__name">{p.name}</span><span className="visually-hidden">, </span><span className="destination__where">{p.location}</span></span>
                  </span>
                  <a className="link" href={mapSearch(p)} target="_blank" rel="noopener"
                    aria-label={`See the area around ${p.name} in ${p.location}`}>See the area</a>
                </li>
              );
            })}
          </ul>
          <figure className="pl-photo pl-photo--end span-6 start-7" style={cssVars({ '--pl-r': '1' })}>
            <img src={withBase("/assets/img/photo-f89903251-960.webp")}
              srcSet={withBase("/assets/img/photo-f89903251-500.webp 500w, /assets/img/photo-f89903251-960.webp 960w")}
              sizes="(max-width: 1023px) 100vw, 588px" width={960} height={750}
              alt="Outrigger boats on a dark sand shore in Antique, an island on the horizon"
              loading="lazy" decoding="async" data-source="stand-in" data-subject="the coast of Antique" />
          </figure>
        </div>
      </div>
    </section>
  );
}

export function Resort() {
  return (
    <section className="section" id="resort" aria-labelledby="resort-h">
      <div className="wrap">
        <div className="grid grid--top resort">
          <div className="resort__text span-6">
            <div className="section-head">
              <h2 id="resort-h">{resort.name}</h2>
              <p>Beachfront rooms in {resort.location}, from <span data-assumed="">{peso(resort.pricePerNight)}</span> a night with breakfast.</p>
            </div>
            <div className="tile__actions">
              <CondoDetails condo={resort}>See details</CondoDetails>
              <BookOnAirbnb p={resort} />
            </div>
            <figure className="resort__small">
              <img src={withBase(`/assets/img/photo-${resort.photo.id}-960.webp`)} srcSet={srcSet(resort.photo)}
                sizes="(max-width: 1023px) 50vw, 400px" width={resort.photo.width} height={resort.photo.height}
                alt={resort.photo.alt} loading="lazy" decoding="async" data-source="stand-in" data-subject="a resort room" />
            </figure>
          </div>
          <figure className="resort__tall span-6 start-7">
            <img src={withBase("/assets/img/photo-f167857107.webp")}
              srcSet={withBase("/assets/img/photo-f167857107-500.webp 500w, /assets/img/photo-f167857107-960.webp 960w, /assets/img/photo-f167857107.webp 1280w")}
              sizes="(max-width: 1023px) 100vw, 1100px" width={1280} height={853}
              alt="A long pebble beach under a blue sky on the west coast of Antique, trees at the water's edge"
              loading="lazy" decoding="async" data-source="stand-in" data-subject="the beach in Antique" />
          </figure>
        </div>
      </div>
    </section>
  );
}

function ResidenceTile({ p }: { p: Property }) {
  return (
    <article className="tile condo" id={`p-${p.slug}`}>
      <div className="tile__media">
        <img src={withBase(`/assets/img/photo-${p.photo.id}-960.webp`)} srcSet={srcSet(p.photo)}
          sizes="(max-width: 639px) 280px, (max-width: 1023px) 33vw, 384px"
          width={p.photo.width} height={p.photo.height} alt={p.photo.alt}
          loading="lazy" decoding="async" data-source="stand-in" data-subject={p.name} />
      </div>
      <h3 className="tile__name">{p.name}</h3>
      <p className="tile__price"><span data-assumed="">{peso(p.pricePerNight)}</span> a night</p>
      <p className="tile__facts">{p.location}<br /><span data-assumed="">{p.layout}, {p.areaM2} m², {p.guests} guests</span></p>
      <div className="tile__actions">
        <CondoDetails condo={p}>See details</CondoDetails>
        <BookOnAirbnb p={p} />
      </div>
    </article>
  );
}

export function Residences() {
  const first = residences.slice(0, 3), second = residences.slice(3);
  return (
    <section className="section g2 g2m" id="residences" aria-labelledby="residences-h">
      <div className="wrap">
        <div className="group">
          <div className="section-head"><h2 id="residences-h">Residences and prices</h2></div>
          <div className="grid homes__trio">{first.map((p) => <ResidenceTile key={p.slug} p={p} />)}</div>
        </div>
        <div className="grid homes__trio">{second.map((p) => <ResidenceTile key={p.slug} p={p} />)}</div>
      </div>
    </section>
  );
}

export function Booking() {
  return (
    <section className="section statement" id="booking" data-moment="word-highlight" aria-label="Booking">
      <div className="wrap">
        <p className="t-label">Booking</p>
        <p className="mo-wh__text">
          Every Amihan property is listed on Airbnb. You book, pay and message the host there, and Airbnb pays the
          host only after <strong>check-in</strong>.
        </p>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer closing ground-brand" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--photo">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Book a stay at an Amihan property</h2>
              <p className="t-lead">Seven places, from <span data-assumed="">{peso(lowestPrice)}</span> a night on Airbnb.</p>
            </div>
            <a className="btn btn--primary" href="#residences">{site.mainAction}<Arrow /></a>
          </div>
          <div className="close__media">
            <img src={withBase("/assets/img/photo-f148634125.webp")}
              srcSet={withBase("/assets/img/photo-f148634125-500.webp 500w, /assets/img/photo-f148634125-960.webp 960w, /assets/img/photo-f148634125.webp 1280w")}
              sizes="(max-width: 639px) 160vw, 1200px" width={1280} height={960}
              alt="High-rise towers of Davao City against green hills under a clear sky"
              loading="lazy" decoding="async" data-source="stand-in" data-subject="Davao City"
              style={cssVars({ '--pos': '50% 55%' })} />
          </div>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo footer__logo" href="#top">
                <img className="logo-primary" src={withBase("/assets/brand/amihan-logo-cream.svg")} alt={site.name} width={900} height={500} />
              </a>
              <p className="footer__lede">{site.tagline}</p>
            </div>
            <div className="span-2 footer__col"><h3>Destinations</h3><ul><li><a href="#visit">All seven places</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Stay</h3><ul>
              <li><a href="#resort">Sol del Mar Resort</a></li>
              <li><a href="#residences">Residences</a></li>
            </ul></div>
            <div className="span-2 footer__col"><h3>Booking</h3><ul>
              <li><a href="#booking">How booking works</a></li>
              <li><a href="https://www.airbnb.com/help" target="_blank" rel="noopener">Airbnb help</a></li>
            </ul></div>
            <div className="span-2 footer__col"><h3>Contact</h3><ul><li><a href={`mailto:${site.email}`}>Email us</a></li></ul></div>
          </div>
          <div className="footer__legal">
            <span>&copy; 2026 {site.name}</span>
            <div className="socials"></div>
            <a className="credits" href={withBase("/credits.html")}>Photographs via Wikimedia Commons</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ActionBar() {
  return (
    <nav className="actionbar" aria-label="Quick actions">
      <a className="btn btn--primary" href="#residences">{site.mainAction}</a>
    </nav>
  );
}
