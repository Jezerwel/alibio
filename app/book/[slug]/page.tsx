import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SiteShell } from '@/components/SiteShell';
import { RequestForm } from '@/components/booking/RequestForm';
import { destinationBySlug, directChannelOn } from '@/lib/site';
import { manilaToday } from '@/lib/booking/dates';
import { takenStays } from '@/lib/server/stays';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = destinationBySlug((await params).slug);
  return p ? { title: `Request to book ${p.name}, ${p.location} | Amihan`, description: `Choose your nights at ${p.name} and send a booking request to Amihan.` } : {};
}

export default async function BookPage({ params }: Props) {
  const place = destinationBySlug((await params).slug);
  if (!place || !directChannelOn) notFound();
  await connection(); // availability changes by the minute: never prerender this page
  const now = new Date();
  const taken = await takenStays(place.slug, now);
  return (
    <SiteShell>
      <RequestForm
        place={{
          slug: place.slug, name: place.name, location: place.location, kind: place.kind, guests: place.guests,
          pricePerNight: place.pricePerNight, airbnbUrl: place.airbnbUrl, bookingComUrl: place.bookingComUrl,
          photo: place.photo, layout: place.layout,
        }}
        taken={taken}
        today={manilaToday(now)}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''}
      />
    </SiteShell>
  );
}
