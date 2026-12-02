// Shared pieces for the three landing-page variants (/v1, /v2, /v3). Every fact comes from lib/site.ts;
// the island group is geography, derived here so lib/site.ts stays untouched.
import type { ComponentType } from 'react';
import {
  IconBeach, IconBuildingChurch, IconBuildingSkyscraper, IconMountain, IconPlane, IconRipple,
} from '@tabler/icons-react';
import { destinations, srcSet, withBase, type Mark, type Photo, type Property } from '@/lib/site';

export type Island = 'Luzon' | 'Visayas' | 'Mindanao';

const islandBySlug: Record<string, Island> = {
  'smdc-pampanga': 'Luzon', 'smdc-quezon-city': 'Luzon', 'megaworld-naia': 'Luzon',
  'coastal-coast': 'Visayas', 'sol-del-mar': 'Visayas', 'saint-dominique': 'Visayas',
  'megaworld-davao': 'Mindanao',
};
export const islandOf = (p: Property): Island => islandBySlug[p.slug] ?? 'Luzon';

/** the seven places from north to south */
const northToSouth = ['smdc-pampanga', 'smdc-quezon-city', 'megaworld-naia', 'coastal-coast', 'sol-del-mar', 'saint-dominique', 'megaworld-davao'];
export const byNorthToSouth: readonly Property[] = [...destinations].sort(
  (a, b) => northToSouth.indexOf(a.slug) - northToSouth.indexOf(b.slug),
);

export const islands: readonly Island[] = ['Luzon', 'Visayas', 'Mindanao'];

/** a place by the sea: the resort and any residence with the beach amenity */
export const isBeach = (p: Property) => p.kind === 'resort' || p.amenities.includes('beach');

type IconProps = { size?: number; stroke?: number; 'aria-hidden'?: boolean; className?: string };
export const markIcon: Record<Mark, ComponentType<IconProps>> = {
  resort: IconBeach, church: IconBuildingChurch, tower: IconBuildingSkyscraper,
  wave: IconRipple, plane: IconPlane, mountain: IconMountain,
};

/** the layout, size and guests in one line: "Studio, 24 m², up to 2 guests" */
export const factsLine = (p: Property) =>
  [p.layout, p.areaM2 ? `${p.areaM2} m²` : null, `up to ${p.guests} guests`].filter(Boolean).join(', ');

export function BookOnAirbnb({ p, className, label = 'Book on Airbnb' }: { p: Property; className?: string; label?: string }) {
  return (
    <a className={className} href={p.airbnbUrl} target="_blank" rel="noopener"
      aria-label={`Book ${p.name} in ${p.location} on Airbnb`}>
      <img src={withBase('/assets/icons/airbnb.svg')} alt="" width={18} height={18} loading="lazy" />
      {label}
    </a>
  );
}

/** the place's Booking.com page, only when it has one */
export function BookOnBookingCom({ p, className, label = 'Book on Booking.com' }: { p: Property; className?: string; label?: string }) {
  if (!p.bookingComUrl) return null;
  return (
    <a className={className} href={p.bookingComUrl} target="_blank" rel="noopener"
      aria-label={`Book ${p.name} in ${p.location} on Booking.com`}>
      <img src={withBase('/assets/icons/booking-com.svg')} alt="" width={18} height={18} loading="lazy" />
      {label}
    </a>
  );
}

/** the Direct channel: the place's request page on this site */
export const requestPath = (p: Pick<Property, 'slug'>) => `/book/${p.slug}`;

export function RequestToBook({ p, className, label = 'Request to book' }: { p: Property; className?: string; label?: string }) {
  return (
    <a className={className} href={requestPath(p)} aria-label={`Request to book ${p.name} in ${p.location}`}>
      {label}
    </a>
  );
}

/** a place's stand-in photograph at its published widths */
export function PlacePhoto({ photo, sizes, className, subject, eager = false }: {
  photo: Photo; sizes: string; className?: string; subject: string; eager?: boolean;
}) {
  return (
    <img className={className} src={withBase(`/assets/img/photo-${photo.id}-960.webp`)} srcSet={srcSet(photo)}
      sizes={sizes} width={photo.width} height={photo.height} alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'} decoding="async" data-source="stand-in" data-subject={subject} />
  );
}
