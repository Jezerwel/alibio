import { timingSafeEqual } from 'node:crypto';
import { destinationBySlug } from '@/lib/site';
import { manilaToday, type IsoDate } from '@/lib/booking/dates';
import { emitIcal, type CalendarEvent } from '@/lib/booking/ical';
import { adminClient } from '@/lib/server/supabase';

// A Destination's own feed, for Airbnb and Booking.com to import (docs/adr/0003): the nights held on the Direct
// channel and the nights Staff blocked. Not the other channels' blocks, which would echo back to them. No names.
export async function GET(_: Request, { params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const place = destinationBySlug(slug);
  const db = adminClient();
  const { data: setting } = await db.from('destination_settings').select('export_token').eq('destination', slug).maybeSingle();
  const want = Buffer.from(setting?.export_token ?? '');
  const got = Buffer.from(token.replace(/\.ics$/, ''));
  if (!place || !want.length || want.length !== got.length || !timingSafeEqual(want, got)) return new Response('Not found', { status: 404 });

  const now = new Date();
  const today = manilaToday(now);
  const [stays, blocks] = await Promise.all([
    db.from('stays').select('id, check_in, check_out, status, hold_until').eq('destination', slug)
      .in('status', ['requested', 'awaiting_payment', 'paid']).gt('check_out', today),
    db.from('blocks').select('id, check_in, check_out').eq('destination', slug).eq('source', 'staff').gt('check_out', today),
  ]);
  if (stays.error || blocks.error) return new Response('Unavailable', { status: 503 });

  const events: CalendarEvent[] = [
    ...stays.data.filter((s) => s.status !== 'requested' || new Date(s.hold_until) > now).map((s) => ({
      uid: `${s.id}@amihan-direct`, checkIn: s.check_in as IsoDate, checkOut: s.check_out as IsoDate, summary: 'Amihan direct stay',
    })),
    ...blocks.data.map((b) => ({ uid: `${b.id}@amihan-block`, checkIn: b.check_in as IsoDate, checkOut: b.check_out as IsoDate, summary: 'Blocked' })),
  ];
  return new Response(emitIcal(`${place.name}, ${place.location}`, events, now), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'no-store' },
  });
}
