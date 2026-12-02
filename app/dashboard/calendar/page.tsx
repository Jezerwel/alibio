import { connection } from 'next/server';
import { CalendarBoard } from '@/components/dashboard/CalendarBoard';
import { destinationBySlug, destinations } from '@/lib/site';
import { manilaToday } from '@/lib/booking/dates';
import { calendarFor } from '@/lib/server/dashboard';

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  await connection();
  const requested = (await searchParams).place;
  const place = destinationBySlug(requested ?? '') ?? destinations[0];
  const now = new Date();
  const entries = await calendarFor(place.slug, now);
  return (
    <div className="dash__page">
      <h1 className="dash__h1">Calendar</h1>
      <CalendarBoard
        key={place.slug}
        places={destinations.map((p) => ({ slug: p.slug, label: `${p.name}, ${p.location}` }))}
        place={place.slug}
        entries={entries}
        today={manilaToday(now)}
      />
    </div>
  );
}
