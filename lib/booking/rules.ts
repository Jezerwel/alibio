// The Direct channel's rules (GLOSSARY.md, docs/adr/0002-0004). Pure: every function takes "now" or "today" as input.
import { addDays, addMonths, daysBetween, type IsoDate } from './dates';

/** a stay's nights: from check-in up to, not including, check-out */
export type Stay = { readonly checkIn: IsoDate; readonly checkOut: IsoDate };

/** how long a Booking request holds its nights before it expires */
export const HOLD_HOURS = 24;
/** when Staff are warned that a request is about to expire */
export const WARN_AFTER_HOURS = 20;
/** how far ahead a guest may ask */
export const MAX_MONTHS_AHEAD = 12;
/** Proof of identity of a guest who stayed is deleted this many days after check-out */
export const ID_KEEP_DAYS_AFTER_STAY = 30;
/** Proof of identity of a request that ended without a stay is deleted within this many hours */
export const ID_KEEP_HOURS_WITHOUT_STAY = 24;

export const nightsOf = (s: Stay) => daysBetween(s.checkIn, s.checkOut);

/** two stays share a night; back-to-back stays (one checks out the day the other checks in) do not */
export const overlaps = (a: Stay, b: Stay) => a.checkIn < b.checkOut && b.checkIn < a.checkOut;

/** every night of a stay, in order */
export function nightsList(s: Stay): IsoDate[] {
  const out: IsoDate[] = [];
  for (let d = s.checkIn; d < s.checkOut; d = addDays(d, 1)) out.push(d);
  return out;
}

export const estimatedTotal = (s: Stay, pricePerNight: number) => nightsOf(s) * pricePerNight;

/** the first night a guest may check in, and the last check-out date they may ask for */
export const bookingWindow = (today: IsoDate) => ({ firstCheckIn: addDays(today, 1), lastCheckOut: addMonths(today, MAX_MONTHS_AHEAD) });

export type StayProblem = 'order' | 'too-soon' | 'too-far' | 'taken' | 'guests';

/** why a guest cannot ask for these nights, or null when they can */
export function stayProblem(
  s: Stay,
  ctx: { today: IsoDate; guests: number; maxGuests: number; taken: readonly Stay[] },
): StayProblem | null {
  if (s.checkOut <= s.checkIn) return 'order';
  const w = bookingWindow(ctx.today);
  if (s.checkIn < w.firstCheckIn) return 'too-soon';
  if (s.checkOut > w.lastCheckOut) return 'too-far';
  if (!Number.isInteger(ctx.guests) || ctx.guests < 1 || ctx.guests > ctx.maxGuests) return 'guests';
  if (ctx.taken.some((t) => overlaps(s, t))) return 'taken';
  return null;
}

export const stayProblemText: Record<StayProblem, string> = {
  order: 'Choose a check-out date after the check-in date.',
  'too-soon': 'The earliest check-in is tomorrow.',
  'too-far': `You can ask up to ${MAX_MONTHS_AHEAD} months ahead.`,
  taken: 'Some of these nights are taken. Choose other dates.',
  guests: 'Choose a number of guests this place can take.',
};

/** the last check-out a guest can pick after this check-in: the first taken night after it, or the window's end */
export function lastCheckOutAfter(checkIn: IsoDate, taken: readonly Stay[], lastCheckOut: IsoDate): IsoDate {
  let limit = lastCheckOut;
  for (const t of taken) if (t.checkIn >= checkIn && t.checkIn < limit) limit = t.checkIn;
  return limit;
}

// --------------------------------------------------------------------------- the life of a direct stay

/** what the database stores (GLOSSARY: Booking request, Expired, Reservation, Awaiting payment) */
export type StoredStatus = 'requested' | 'declined' | 'expired' | 'awaiting_payment' | 'paid' | 'cancelled';

/** a stored request whose hold has run out is expired, whether or not a job has recorded it yet */
export function effectiveStatus(s: { status: StoredStatus; holdUntil: Date }, now: Date): StoredStatus {
  return s.status === 'requested' && s.holdUntil.getTime() <= now.getTime() ? 'expired' : s.status;
}

/** statuses whose nights are taken */
export const HOLDING: readonly StoredStatus[] = ['requested', 'awaiting_payment', 'paid'];

export const holdUntil = (createdAt: Date) => new Date(createdAt.getTime() + HOLD_HOURS * 3_600_000);

/** a waiting request that Staff should be warned about */
export const needsExpiryWarning = (createdAt: Date, now: Date) =>
  now.getTime() - createdAt.getTime() >= WARN_AFTER_HOURS * 3_600_000;

/** when a stay's Proof of identity must be gone (docs/adr/0004) */
export function idDeleteAfter(s: { status: StoredStatus; checkOut: IsoDate; closedAt: Date | null; holdUntil: Date }): Date | null {
  switch (s.status) {
    case 'requested':
      return null;
    case 'awaiting_payment': // accepted: the guest may still stay, so keep it as for a stay until Staff cancel
    case 'paid':
      return new Date(`${addDays(s.checkOut, ID_KEEP_DAYS_AFTER_STAY)}T00:00:00+08:00`);
    case 'expired':
      return new Date((s.closedAt ?? s.holdUntil).getTime() + ID_KEEP_HOURS_WITHOUT_STAY * 3_600_000);
    case 'declined':
    case 'cancelled':
      return new Date((s.closedAt ?? new Date(0)).getTime() + ID_KEEP_HOURS_WITHOUT_STAY * 3_600_000);
  }
}

export const statusLabel: Record<StoredStatus, string> = {
  requested: 'Waiting for you',
  expired: 'Expired',
  declined: 'Declined',
  awaiting_payment: 'Awaiting payment',
  paid: 'Paid',
  cancelled: 'Cancelled',
};
