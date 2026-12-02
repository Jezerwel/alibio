'use client';

import { useEffect, useRef, useState } from 'react';
import { CondoDetails } from '@/components/CondoDetails';
import { directChannelOn, peso, type Property } from '@/lib/site';
import { MapFrame } from './MapFrame';
import { BookOnAirbnb, BookOnBookingCom, PlacePhoto, RequestToBook, byNorthToSouth, factsLine, islandOf, islands, markIcon } from './shared';

/** how the frame beside the index behaves: follows the pointer, also follows the scroll, or is the map */
export type FrameMode = 'hover' | 'reads' | 'map';

/** the row nearest a reading line just above the middle of the screen becomes the active one, on every scroll */
function useReadingLine(enabled: boolean, onRow: (slug: string) => void, onPast: (past: boolean) => void) {
  const rows = useRef(new Map<string, HTMLElement>());
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.42;
      let best = '', dist = Infinity;
      rows.current.forEach((el, slug) => {
        const r = el.getBoundingClientRect();
        const d = line < r.top ? r.top - line : line > r.bottom ? line - r.bottom : 0;
        if (d < dist) { dist = d; best = slug; }
      });
      if (best) onRow(best);
      const first = rows.current.get(byNorthToSouth[0].slug);
      if (first) onPast(first.getBoundingClientRect().top < 40);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [enabled, onRow, onPast]);
  return (slug: string) => (el: HTMLElement | null) => { if (el) rows.current.set(slug, el); else rows.current.delete(slug); };
}

const morphName = 'place-photo';

/** the place, short, for the display line: "Pampanga", "NAIA", "Antique" */
const placeOf = (p: Property) => p.location.split(',')[0];

/** the index of the seven places, north to south by island group; the frame shows the row in hand */
export function Register({ mode = 'hover' }: { mode?: FrameMode }) {
  const [active, setActive] = useState(byNorthToSouth[0].slug);
  const current = byNorthToSouth.find((p) => p.slug === active) ?? byNorthToSouth[0];
  const [past, setPast] = useState(false);
  const rowRef = useReadingLine(mode !== 'hover', setActive, setPast);
  const frame = useRef<HTMLDivElement>(null);

  /** where the details dialog's photo morphs from: the row's own photo where the list shows it (below 1024),
   *  otherwise the frame's */
  const photoOf = (p: Property) => {
    const own = document.querySelector<HTMLElement>(`.v2-row[data-slug="${p.slug}"] .v2-row__thumb img`);
    if (own && own.offsetParent) return own;
    return frame.current?.querySelector<HTMLElement>(`[data-slug="${p.slug}"] img`) ?? null;
  };

  return (
    <div className={`v2-index v2-index--${mode}`} data-band={past ? 'on' : undefined}>
      <div className="v2-index__list">
        {islands.map((island) => (
          <section key={island} className="v2-group" aria-labelledby={`v2-${island}`} id={island.toLowerCase()}>
            <h2 className="v2-group__name" id={`v2-${island}`}>{island}</h2>
            <ul className="v2-rows">
              {byNorthToSouth.filter((p) => islandOf(p) === island).map((p) => {
                const Icon = markIcon[p.mark];
                return (
                  <li key={p.slug} className="v2-row" data-slug={p.slug} ref={rowRef(p.slug)}
                    data-active={p.slug === active ? '' : undefined}
                    onPointerEnter={() => setActive(p.slug)} onFocus={() => setActive(p.slug)}>
                    <div className="v2-row__thumb" aria-hidden="true">
                      <PlacePhoto photo={p.photo} subject={p.name} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 40vw, 88px" />
                    </div>
                    <Icon className="v2-row__mark" size={28} stroke={1.25} aria-hidden />
                    <div className="v2-row__name">
                      <h3>{p.name} <span className="v2-row__place">{placeOf(p)}</span></h3>
                      <p className="v2-row__meta">{p.location !== placeOf(p) && <span>{p.location}</span>} <span data-assumed="">{factsLine(p)}</span></p>
                    </div>
                    <p className="v2-row__price"><span data-assumed="">{peso(p.pricePerNight)}</span><span>a night</span></p>
                    <div className="v2-row__actions">
                      {directChannelOn && <RequestToBook p={p} className="v2-request" />}
                      <CondoDetails condo={p}
                        morph={mode === 'reads' ? { name: morphName, from: () => photoOf(p) } : undefined}>
                        See details
                      </CondoDetails>
                      <BookOnAirbnb p={p} className="v2-book" label="Airbnb" />
                      <BookOnBookingCom p={p} className="v2-book" label="Booking.com" />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="v2-index__frame" aria-hidden="true"><div className="v2-index__stick" ref={frame}>
        {mode === 'map' ? <MapFrame active={current} /> : (
          <div className="v2-frame">
            {byNorthToSouth.map((p) => (
              <div key={p.slug} className="v2-frame__photo" data-slug={p.slug} data-on={p.slug === active ? '' : undefined}>
                <PlacePhoto photo={p.photo} subject={p.name} sizes="(max-width: 1023px) 140px, 400px" eager={p.slug === byNorthToSouth[0].slug} />
              </div>
            ))}
          </div>
        )}
        <div className="v2-frame__caption">
          <p className="v2-frame__name">{current.name}</p>
          <p className="v2-frame__where">{current.location}, <span data-assumed="">{peso(current.pricePerNight)}</span> a night</p>
          <p className="v2-frame__summary" data-assumed="">{current.summary}</p>
        </div>
      </div></div>
    </div>
  );
}
