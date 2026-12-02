import { describe, expect, it } from 'vitest';
import { manilaToday, parseIsoDate, type IsoDate } from './dates';
import { emitIcal, parseIcal } from './ical';
import {
  effectiveStatus, estimatedTotal, holdUntil, idDeleteAfter, lastCheckOutAfter, nightsList, nightsOf, overlaps, stayProblem,
} from './rules';

const d = (s: string) => parseIsoDate(s) as IsoDate;
const stay = (a: string, b: string) => ({ checkIn: d(a), checkOut: d(b) });

describe('nights', () => {
  it('a stay takes check-in up to, not including, check-out', () => {
    expect(nightsOf(stay('2026-03-12', '2026-03-15'))).toBe(3);
    expect(nightsList(stay('2026-03-12', '2026-03-15'))).toEqual(['2026-03-12', '2026-03-13', '2026-03-14']);
  });
  it('back-to-back stays do not overlap; shared nights do', () => {
    expect(overlaps(stay('2026-03-12', '2026-03-15'), stay('2026-03-15', '2026-03-17'))).toBe(false);
    expect(overlaps(stay('2026-03-12', '2026-03-15'), stay('2026-03-14', '2026-03-16'))).toBe(true);
    expect(overlaps(stay('2026-03-14', '2026-03-16'), stay('2026-03-12', '2026-03-20'))).toBe(true);
  });
  it('the estimated total is nights times the nightly price', () => {
    expect(estimatedTotal(stay('2026-03-12', '2026-03-15'), 4300)).toBe(12900);
  });
  it('today is the Manila date, eight hours ahead of UTC', () => {
    expect(manilaToday(new Date('2026-03-11T15:59:00Z'))).toBe('2026-03-11');
    expect(manilaToday(new Date('2026-03-11T16:00:00Z'))).toBe('2026-03-12');
  });
  it('rejects impossible dates', () => {
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('12/03/2026')).toBeNull();
  });
});

describe('what a guest may ask for', () => {
  const ctx = { today: d('2026-03-01'), guests: 2, maxGuests: 4, taken: [stay('2026-03-12', '2026-03-15')] };
  it('accepts free nights from tomorrow', () => {
    expect(stayProblem(stay('2026-03-02', '2026-03-05'), ctx)).toBeNull();
    expect(stayProblem(stay('2026-03-15', '2026-03-18'), ctx)).toBeNull();
  });
  it('refuses today, the wrong order, too far, too many guests and taken nights', () => {
    expect(stayProblem(stay('2026-03-01', '2026-03-03'), ctx)).toBe('too-soon');
    expect(stayProblem(stay('2026-03-05', '2026-03-05'), ctx)).toBe('order');
    expect(stayProblem(stay('2027-02-27', '2027-03-02'), ctx)).toBe('too-far');
    expect(stayProblem(stay('2026-03-02', '2026-03-05'), { ...ctx, guests: 5 })).toBe('guests');
    expect(stayProblem(stay('2026-03-10', '2026-03-13'), ctx)).toBe('taken');
  });
  it('the last check-out after a check-in is the next taken night, which can be a check-out day', () => {
    expect(lastCheckOutAfter(d('2026-03-05'), ctx.taken, d('2027-03-01'))).toBe('2026-03-12');
    expect(lastCheckOutAfter(d('2026-03-15'), ctx.taken, d('2027-03-01'))).toBe('2027-03-01');
  });
});

describe('the life of a request', () => {
  const created = new Date('2026-03-01T10:00:00Z');
  it('holds its nights for 24 hours, then counts as expired', () => {
    const r = { status: 'requested' as const, holdUntil: holdUntil(created) };
    expect(effectiveStatus(r, new Date('2026-03-02T09:59:00Z'))).toBe('requested');
    expect(effectiveStatus(r, new Date('2026-03-02T10:00:00Z'))).toBe('expired');
    expect(effectiveStatus({ ...r, status: 'paid' }, new Date('2027-01-01'))).toBe('paid');
  });
  it('deletes Proof of identity 30 days after a stay, and a day after a request that ended', () => {
    const base = { checkOut: d('2026-03-15'), holdUntil: holdUntil(created) };
    expect(idDeleteAfter({ ...base, status: 'requested', closedAt: null })).toBeNull();
    expect(idDeleteAfter({ ...base, status: 'paid', closedAt: null })?.toISOString()).toBe('2026-04-13T16:00:00.000Z');
    // accepted but not paid yet: the guest may still stay, so the ID is kept as for a stay, never forever
    expect(idDeleteAfter({ ...base, status: 'awaiting_payment', closedAt: null })?.toISOString()).toBe('2026-04-13T16:00:00.000Z');
    expect(idDeleteAfter({ ...base, status: 'declined', closedAt: new Date('2026-03-01T12:00:00Z') })?.toISOString())
      .toBe('2026-03-02T12:00:00.000Z');
  });
});

describe('iCal', () => {
  const airbnb = [
    'BEGIN:VCALENDAR', 'PRODID:-//Airbnb Inc//Hosting Calendar 0.8.8//EN',
    'BEGIN:VEVENT', 'DTEND;VALUE=DATE:20260315', 'DTSTART;VALUE=DATE:20260312', 'UID:1418fb94e984-abc@airbnb.com',
    'SUMMARY:Reserved', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART:20260320T060000Z', 'DTEND:20260322T030000Z', 'UID:x@booking.com',
    'SUMMARY:CLOSED - Not avail', ' able', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20260401', 'UID:one-night', 'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  it('reads whole-day events, UTC times and folded lines', () => {
    expect(parseIcal(airbnb)).toEqual([
      { uid: '1418fb94e984-abc@airbnb.com', checkIn: '2026-03-12', checkOut: '2026-03-15', summary: 'Reserved' },
      { uid: 'x@booking.com', checkIn: '2026-03-20', checkOut: '2026-03-22', summary: 'CLOSED - Not available' },
      { uid: 'one-night', checkIn: '2026-04-01', checkOut: '2026-04-02', summary: '' },
    ]);
  });
  it('writes a feed that reads back the same', () => {
    const events = [{ uid: 'stay-1@amihan', checkIn: d('2026-03-12'), checkOut: d('2026-03-15'), summary: 'Direct, Amihan; reserved' }];
    const text = emitIcal('Saint Dominique', events, new Date('2026-03-01T00:00:00Z'));
    expect(text).toContain('DTSTART;VALUE=DATE:20260312');
    expect(text.split('\r\n').every((l) => l.length <= 75)).toBe(true);
    expect(parseIcal(text)).toEqual(events);
  });
});
