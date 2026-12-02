'use client';

// One place's nights across every Channel, and Staff blocks. Pick nights on the calendar to block them.
import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { addBlock, removeBlock } from '@/app/dashboard/actions';
import { addDays, daysBetween, formatShort, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import type { CalendarEntry } from '@/lib/server/dashboard';

const KINDS: { kind: CalendarEntry['kind']; label: string }[] = [
  { kind: 'direct', label: 'Direct' },
  { kind: 'requested', label: 'Request' },
  { kind: 'airbnb', label: 'Airbnb' },
  { kind: 'booking_com', label: 'Booking.com' },
  { kind: 'staff', label: 'Blocked' },
];

export function CalendarBoard({ places, place, entries, today }: {
  places: { slug: string; label: string }[]; place: string; entries: CalendarEntry[]; today: IsoDate;
}) {
  const router = useRouter();
  const [from, setFrom] = useState<IsoDate>();
  const [to, setTo] = useState<IsoDate>();
  const [note, setNote] = useState('');
  const [pending, start] = useTransition();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  /** the entry of each night, so a day knows its colour */
  const byNight = useMemo(() => {
    const m = new Map<string, CalendarEntry>();
    for (const e of entries) for (let d = e.checkIn as IsoDate; d < e.checkOut; d = addDays(d, 1)) if (!m.has(d)) m.set(d, e);
    return m;
  }, [entries]);
  const modifiers = Object.fromEntries(
    KINDS.map(({ kind }) => [kind, (date: Date) => byNight.get(fromLocalDate(date))?.kind === kind]),
  );

  const run = (job: () => Promise<{ ok: boolean; message: string }>) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); setFrom(undefined); setTo(undefined); setNote(''); router.refresh(); }
    else toast.error(res.message);
  });

  const upcoming = entries.filter((e) => e.checkOut > today);
  // a block is chosen by its first and last night; it ends the morning after the last night
  const lastNight = to ?? from;
  const count = from && lastNight ? daysBetween(from, lastNight) + 1 : 0;

  return (
    <div className="cal">
      <label className="cal__place">
        <span className="sheet__label">Place</span>
        <select value={place} onChange={(e) => router.push(`/dashboard/calendar?place=${e.target.value}`)}>
          {places.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
        </select>
      </label>

      <ul className="cal__legend" aria-label="Colours">
        {KINDS.map(({ kind, label }) => <li key={kind}><i className={`cal__swatch cal__swatch--${kind}`} aria-hidden />{label}</li>)}
      </ul>

      <div className="cal__grid book" data-calendar-ready={ready}>
        <DayPicker
          mode="range"
          numberOfMonths={2}
          weekStartsOn={1}
          defaultMonth={toLocalDate(today)}
          startMonth={toLocalDate(addDays(today, -31))}
          selected={from ? { from: toLocalDate(from), to: to ? toLocalDate(to) : undefined } : undefined}
          onSelect={(_, trigger) => {
            const d = fromLocalDate(trigger);
            if (byNight.has(d)) return;
            if (!from || to || d < from) { setFrom(d); setTo(undefined); }
            else setTo(d);
          }}
          disabled={(date: Date) => byNight.has(fromLocalDate(date)) || fromLocalDate(date) < today}
          modifiers={modifiers}
          modifiersClassNames={Object.fromEntries(KINDS.map(({ kind }) => [kind, `cal-${kind}`]))}
        />
      </div>

      <div className="cal__block" aria-live="polite">
        {lastNight ? (
          <form className="cal__block-form" onSubmit={(e) => { e.preventDefault(); run(() => addBlock(place, from!, addDays(lastNight, 1), note)); }}>
            <p><strong>Block {count} {count === 1 ? 'night' : 'nights'}</strong>: {formatShort(from!)}{lastNight !== from ? ` to ${formatShort(lastNight)}` : ''}</p>
            <input aria-label="Reason (only staff see it)" placeholder="Reason, for example owner visit" value={note} maxLength={120}
              onChange={(e) => setNote(e.target.value)} />
            <div className="sheet__actions">
              <button className="dash-btn dash-btn--primary" disabled={pending}>{pending ? 'Blocking…' : 'Block these nights'}</button>
              <button type="button" className="dash-btn" onClick={() => { setFrom(undefined); setTo(undefined); }}>Clear</button>
            </div>
          </form>
        ) : (
          <p className="dash__empty">Tap a free night, then the last night, to block them.</p>
        )}
      </div>

      <section className="dash__section" aria-labelledby="h-upcoming">
        <h2 id="h-upcoming">From today</h2>
        {upcoming.length ? (
          <ul className="cal__list">
            {upcoming.map((e) => (
              <li key={`${e.kind}-${e.id}`}>
                <i className={`cal__swatch cal__swatch--${e.kind}`} aria-hidden />
                <span className="cal__when">{formatShort(e.checkIn as IsoDate)} to {formatShort(e.checkOut as IsoDate)}</span>
                <span className="cal__what">{e.label}</span>
                {e.removable && (
                  <button className="book__text-button" disabled={pending} onClick={() => run(() => removeBlock(e.id))}>Unblock</button>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="dash__empty">Every night is free.</p>}
      </section>
    </div>
  );
}
