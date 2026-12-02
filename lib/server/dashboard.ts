import 'server-only';
import { addDays, formatShort, manilaToday, type IsoDate } from '@/lib/booking/dates';
import { effectiveStatus, overlaps } from '@/lib/booking/rules';
import { refOf, type BlockRow, type StayRow } from './stays';
import { adminClient } from './supabase';

/** a direct stay as the Dashboard shows it; everything a Client Component needs and nothing more */
export type StayView = {
  id: string; ref: string; destination: string; checkIn: string; checkOut: string; guests: number; guestName: string;
  email: string; phone: string; arrivalTime: string | null; note: string | null; estimatedTotal: number;
  hasId: boolean; idDeleted: boolean; status: StayRow['status']; createdAt: string; holdUntil: string;
  paymentMessage: string | null; closeReason: string | null; closedAt: string | null; paidAt: string | null;
  /** Airbnb or Booking.com bookings that share nights with this stay, e.g. "Airbnb, 12 Mar to 14 Mar" */
  clashes: string[];
};

const view = (r: StayRow, now: Date): StayView => ({
  id: r.id, ref: refOf(r.id), destination: r.destination, checkIn: r.check_in, checkOut: r.check_out, guests: r.guests,
  guestName: r.guest_name, email: r.email, phone: r.phone, arrivalTime: r.arrival_time, note: r.note,
  estimatedTotal: r.estimated_total, hasId: !!r.id_path, idDeleted: !!r.id_deleted_at,
  status: effectiveStatus({ status: r.status, holdUntil: new Date(r.hold_until) }, now),
  createdAt: r.created_at, holdUntil: r.hold_until, paymentMessage: r.payment_message, closeReason: r.close_reason,
  closedAt: r.closed_at, paidAt: r.paid_at, clashes: [],
});

const channelName = { airbnb: 'Airbnb', booking_com: 'Booking.com' } as const;

/** A stay can share nights with another channel when that channel's calendar changes after the request came in
 *  (a request over nights already taken is refused). Staff get a warning, not a block: the other booking may be
 *  this very stay echoed back through our export feed. */
async function withClashes(stays: StayView[], today: IsoDate): Promise<StayView[]> {
  const open = stays.filter((s) => ['requested', 'awaiting_payment', 'paid'].includes(s.status) && s.checkOut > today);
  if (!open.length) return stays;
  const { data, error } = await adminClient().from('blocks').select('*').in('source', ['airbnb', 'booking_com'])
    .in('destination', [...new Set(open.map((s) => s.destination))]).gt('check_out', today);
  if (error) throw error;
  const blocks = data as BlockRow[];
  return stays.map((s) => {
    if (!open.includes(s)) return s;
    const stay = { checkIn: s.checkIn as IsoDate, checkOut: s.checkOut as IsoDate };
    const clashes = blocks.filter((b) => b.destination === s.destination && b.source !== 'staff'
      && overlaps(stay, { checkIn: b.check_in as IsoDate, checkOut: b.check_out as IsoDate }))
      .map((b) => `${channelName[b.source as keyof typeof channelName]}, ${formatShort(b.check_in as IsoDate)} to ${formatShort(b.check_out as IsoDate)}`);
    return clashes.length ? { ...s, clashes } : s;
  });
}

/** the Requests screen: what waits, what is owed, what is coming, and the last 30 days of the rest */
export async function requestLists(now = new Date()) {
  const today = manilaToday(now);
  const since = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  const { data, error } = await adminClient().from('stays').select('*')
    .or(`status.in.(requested,awaiting_payment),and(status.eq.paid,check_out.gte.${addDays(today, -30)}),created_at.gte.${since}`)
    .order('check_in');
  if (error) throw error;
  const all = await withClashes((data as StayRow[]).map((r) => view(r, now)), today);
  return {
    waiting: all.filter((s) => s.status === 'requested').sort((a, b) => a.holdUntil.localeCompare(b.holdUntil)),
    awaiting: all.filter((s) => s.status === 'awaiting_payment'),
    upcoming: all.filter((s) => s.status === 'paid' && s.checkOut >= today),
    closed: all.filter((s) => ['declined', 'expired', 'cancelled'].includes(s.status) || (s.status === 'paid' && s.checkOut < today))
      .sort((a, b) => (b.closedAt ?? b.createdAt).localeCompare(a.closedAt ?? a.createdAt)),
  };
}

export type CalendarEntry = {
  id: string; kind: 'direct' | 'requested' | 'airbnb' | 'booking_com' | 'staff';
  checkIn: string; checkOut: string; label: string; removable: boolean;
};

/** everything that takes a Destination's nights, from 30 days ago to 13 months ahead */
export async function calendarFor(destination: string, now = new Date()): Promise<CalendarEntry[]> {
  const today = manilaToday(now);
  const db = adminClient();
  const [stays, blocks] = await Promise.all([
    db.from('stays').select('*').eq('destination', destination).in('status', ['requested', 'awaiting_payment', 'paid'])
      .gte('check_out', addDays(today, -30)),
    db.from('blocks').select('*').eq('destination', destination).gte('check_out', addDays(today, -30)),
  ]);
  if (stays.error) throw stays.error;
  if (blocks.error) throw blocks.error;
  const entries: CalendarEntry[] = [
    ...(stays.data as StayRow[]).map((r) => view(r, now)).filter((s) => s.status !== 'expired').map((s) => ({
      id: s.id, kind: s.status === 'requested' ? 'requested' as const : 'direct' as const, checkIn: s.checkIn, checkOut: s.checkOut,
      label: `${s.guestName}, ${s.status === 'requested' ? 'request' : s.status === 'paid' ? 'paid' : 'awaiting payment'}`, removable: false,
    })),
    ...(blocks.data as BlockRow[]).map((b) => ({
      id: b.id, kind: b.source, checkIn: b.check_in, checkOut: b.check_out,
      label: b.source === 'staff' ? (b.summary || 'Blocked by staff') : b.summary || (b.source === 'airbnb' ? 'Airbnb' : 'Booking.com'),
      removable: b.source === 'staff',
    })),
  ];
  return entries.sort((a, b) => a.checkIn.localeCompare(b.checkIn));
}

export async function settingsData() {
  const db = adminClient();
  const [feeds, app, staff] = await Promise.all([
    db.from('destination_settings').select('*'),
    db.from('app_settings').select('payment_message').eq('id', true).single(),
    db.from('staff').select('user_id, email, created_at').order('created_at'),
  ]);
  if (feeds.error || app.error || staff.error) throw feeds.error ?? app.error ?? staff.error;
  return { feeds: feeds.data, paymentMessage: app.data.payment_message as string, staff: staff.data };
}

export async function paymentMessage() {
  const { data } = await adminClient().from('app_settings').select('payment_message').eq('id', true).single();
  return (data?.payment_message as string) ?? '';
}
