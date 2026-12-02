import 'server-only';
import { destinationBySlug, peso } from '@/lib/site';
import { addMonths, daysBetween, manilaToday, type IsoDate } from '@/lib/booking/dates';
import type { StaySummary } from '@/lib/booking/messages';
import type { Stay, StoredStatus } from '@/lib/booking/rules';
import { adminClient } from './supabase';

/** a row of public.stays */
export type StayRow = {
  id: string; destination: string; check_in: IsoDate; check_out: IsoDate; guests: number; guest_name: string;
  email: string; phone: string; arrival_time: string | null; note: string | null; estimated_total: number;
  id_path: string | null; id_deleted_at: string | null; consent_at: string; status: StoredStatus; created_at: string;
  hold_until: string; decided_at: string | null; payment_message: string | null; paid_at: string | null;
  closed_at: string | null; close_reason: string | null; expiry_warned_at: string | null; guest_told_expired_at: string | null;
};

export type BlockRow = {
  id: string; destination: string; source: 'airbnb' | 'booking_com' | 'staff'; uid: string;
  check_in: IsoDate; check_out: IsoDate; summary: string; created_at: string;
};

/** the short reference a guest and Staff can quote: the first 8 characters of the id */
export const refOf = (id: string) => id.slice(0, 8).toUpperCase();

export function summaryOf(r: StayRow): StaySummary {
  const p = destinationBySlug(r.destination);
  return {
    ref: refOf(r.id),
    placeName: p?.name ?? r.destination,
    placeWhere: p?.location ?? '',
    checkIn: r.check_in,
    checkOut: r.check_out,
    nights: daysBetween(r.check_in, r.check_out),
    guests: r.guests,
    guestName: r.guest_name,
    estimatedTotal: peso(r.estimated_total),
  };
}

/** every taken night of a Destination from today on, as stays: holding direct stays and every block. Dates only:
 *  nothing about who is staying leaves the server. */
export async function takenStays(destination: string, now = new Date()): Promise<Stay[]> {
  const today = manilaToday(now);
  const until = addMonths(today, 13);
  const db = adminClient();
  const [stays, blocks] = await Promise.all([
    db.from('stays').select('check_in, check_out, status, hold_until').eq('destination', destination)
      .in('status', ['requested', 'awaiting_payment', 'paid']).gt('check_out', today).lt('check_in', until),
    db.from('blocks').select('check_in, check_out').eq('destination', destination).gt('check_out', today).lt('check_in', until),
  ]);
  if (stays.error) throw stays.error;
  if (blocks.error) throw blocks.error;
  const live = stays.data.filter((s) => s.status !== 'requested' || new Date(s.hold_until) > now);
  return [...live, ...blocks.data].map((s) => ({ checkIn: s.check_in as IsoDate, checkOut: s.check_out as IsoDate }));
}
