import 'server-only';
import { manilaToday } from '@/lib/booking/dates';
import { parseIcal } from '@/lib/booking/ical';
import { adminClient } from './supabase';

type Source = 'airbnb' | 'booking_com';
export type SyncResult = { destination: string; source: Source; ok: boolean; events?: number; error?: string };

async function fetchFeed(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: 'no-store', headers: { accept: 'text/calendar' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('not an iCal feed');
  return text;
}

/** reads every configured channel feed and replaces that channel's blocks. A feed that fails keeps its old blocks:
 *  an outage must never free nights that are taken. */
export async function syncCalendars(now = new Date()): Promise<SyncResult[]> {
  const db = adminClient();
  const { data, error } = await db.from('destination_settings').select('destination, airbnb_ical_url, booking_com_ical_url');
  if (error) throw error;
  const today = manilaToday(now);
  const jobs = data.flatMap((row) =>
    ([['airbnb', row.airbnb_ical_url], ['booking_com', row.booking_com_ical_url]] as const)
      .filter(([, url]) => !!url)
      .map(async ([source, url]): Promise<SyncResult> => {
        try {
          const events = parseIcal(await fetchFeed(url!)).filter((e) => e.checkOut > today);
          const { error: e } = await db.rpc('replace_channel_blocks', { p_destination: row.destination, p_source: source, p_events: events });
          if (e) throw new Error(e.message);
          return { destination: row.destination, source, ok: true, events: events.length };
        } catch (e) {
          const message = e instanceof Error ? e.message : String(e);
          await db.from('destination_settings').update({ last_sync_error: `${source === 'airbnb' ? 'Airbnb' : 'Booking.com'}: ${message}` })
            .eq('destination', row.destination);
          return { destination: row.destination, source, ok: false, error: message };
        }
      }),
  );
  return Promise.all(jobs);
}
