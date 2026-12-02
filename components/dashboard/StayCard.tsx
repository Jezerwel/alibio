'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconId, IconMail, IconPhone } from '@tabler/icons-react';
import { acceptRequest, cancelStay, declineRequest, markPaid, type ActionResult } from '@/app/dashboard/actions';
import { daysBetween, formatDate, type IsoDate } from '@/lib/booking/dates';
import { statusLabel } from '@/lib/booking/rules';
import { peso } from '@/lib/site';
import type { StayView } from '@/lib/server/dashboard';
import { Sheet } from './Sheet';

/** "in 5 h 20 min" until the hold runs out */
function timeLeft(until: string, now: number) {
  const m = Math.max(0, Math.round((new Date(until).getTime() - now) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

/** another channel has a booking on some of these nights: check it before saying yes */
const clashAdvice: Partial<Record<StayView['status'], string>> = {
  requested: 'Check it before you accept.',
  awaiting_payment: 'Check it before the guest pays.',
  paid: 'Check it with the other channel and the guest.',
};

function Clashes({ clashes, status }: { clashes: string[]; status: StayView['status'] }) {
  return (
    <div className="stay__clash" role="note">
      <p>Shares nights with {clashes.length === 1 ? 'a booking' : 'bookings'} on another channel. {clashAdvice[status]}</p>
      <ul>{clashes.map((c) => <li key={c}>{c}</li>)}</ul>
    </div>
  );
}

type Panel = null | 'accept' | 'decline' | 'cancel';

export function StayCard({ stay, placeName, defaultPayment, now }: {
  stay: StayView; placeName: string; defaultPayment: string; now: number;
}) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [text, setText] = useState('');
  const [pending, start] = useTransition();
  const nights = daysBetween(stay.checkIn as IsoDate, stay.checkOut as IsoDate);
  const urgent = stay.status === 'requested' && new Date(stay.holdUntil).getTime() - now < 4 * 3_600_000;

  const run = (job: () => Promise<ActionResult>) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); setPanel(null); router.refresh(); } else toast.error(res.message);
  });
  const open = (p: Panel) => { setText(p === 'accept' ? defaultPayment : ''); setPanel(p); };

  return (
    <article className="stay" aria-labelledby={`s-${stay.id}`}>
      <div className="stay__head">
        <h3 id={`s-${stay.id}`}>{stay.guestName}</h3>
        {stay.status === 'requested' ? (
          <p className={urgent ? 'stay__clock stay__clock--urgent' : 'stay__clock'}>Expires in {timeLeft(stay.holdUntil, now)}</p>
        ) : (
          <p className="stay__status">{statusLabel[stay.status]}</p>
        )}
      </div>
      <p className="stay__place">{placeName}</p>
      {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
      <p className="stay__dates">
        {formatDate(stay.checkIn as IsoDate)} to {formatDate(stay.checkOut as IsoDate)}
        <span>{nights} {nights === 1 ? 'night' : 'nights'}, {stay.guests} {stay.guests === 1 ? 'guest' : 'guests'}, {peso(stay.estimatedTotal)}</span>
      </p>
      <ul className="stay__contact">
        <li><a href={`mailto:${stay.email}`}><IconMail size={18} stroke={1.6} aria-hidden />{stay.email}</a></li>
        <li><a href={`tel:${stay.phone.replace(/[^+\d]/g, '')}`}><IconPhone size={18} stroke={1.6} aria-hidden />{stay.phone}</a></li>
        <li>
          {stay.hasId ? (
            <a href={`/dashboard/id/${stay.id}`} target="_blank" rel="noopener noreferrer"><IconId size={18} stroke={1.6} aria-hidden />View ID</a>
          ) : (
            <span className="stay__muted"><IconId size={18} stroke={1.6} aria-hidden />{stay.idDeleted ? 'ID deleted' : 'No ID'}</span>
          )}
        </li>
      </ul>
      {(stay.arrivalTime || stay.note) && (
        <dl className="stay__extra">
          {stay.arrivalTime && <div><dt>Arrival</dt><dd>{stay.arrivalTime}</dd></div>}
          {stay.note && <div><dt>Note</dt><dd>{stay.note}</dd></div>}
        </dl>
      )}
      {stay.closeReason && <p className="stay__muted">Reason given: {stay.closeReason}</p>}
      <p className="stay__ref">Ref {stay.ref}, received {new Date(stay.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })}</p>

      {stay.status === 'requested' && (
        <div className="stay__actions">
          <button className="dash-btn dash-btn--primary" onClick={() => open('accept')}>Accept</button>
          <button className="dash-btn" onClick={() => open('decline')}>Decline</button>
        </div>
      )}
      {stay.status === 'awaiting_payment' && (
        <div className="stay__actions">
          <button className="dash-btn dash-btn--primary" disabled={pending} onClick={() => run(() => markPaid(stay.id))}>Mark paid</button>
          <button className="dash-btn" onClick={() => open('cancel')}>Cancel stay</button>
        </div>
      )}
      {stay.status === 'paid' && (
        <div className="stay__actions">
          <button className="dash-btn" onClick={() => open('cancel')}>Cancel stay</button>
        </div>
      )}

      <Sheet open={panel === 'accept'} onOpenChange={(o) => !o && setPanel(null)} title={`Accept ${stay.guestName}`}>
        <form className="sheet__body" onSubmit={(e) => { e.preventDefault(); run(() => acceptRequest(stay.id, text)); }}>
          <p>{placeName}, {formatDate(stay.checkIn as IsoDate)} to {formatDate(stay.checkOut as IsoDate)}. The guest gets this message, then the stay&rsquo;s details. They have 48 hours to pay.</p>
          {stay.clashes.length > 0 && <Clashes clashes={stay.clashes} status={stay.status} />}
          <label htmlFor={`pm-${stay.id}`} className="sheet__label">Payment message</label>
          <textarea id={`pm-${stay.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={9} required />
          <div className="sheet__actions">
            <button type="submit" className="dash-btn dash-btn--primary" disabled={pending}>{pending ? 'Sending…' : 'Accept and send'}</button>
            <button type="button" className="dash-btn" onClick={() => setPanel(null)}>Back</button>
          </div>
        </form>
      </Sheet>

      <Sheet open={panel === 'decline' || panel === 'cancel'} onOpenChange={(o) => !o && setPanel(null)}
        title={panel === 'cancel' ? `Cancel ${stay.guestName}'s stay` : `Decline ${stay.guestName}`}>
        <form className="sheet__body" onSubmit={(e) => {
          e.preventDefault();
          run(() => (panel === 'cancel' ? cancelStay(stay.id, text) : declineRequest(stay.id, text)));
        }}>
          <p>The nights become free again and we email the guest. We delete their ID now.</p>
          <label htmlFor={`rs-${stay.id}`} className="sheet__label">Message to the guest <span>(optional)</span></label>
          <textarea id={`rs-${stay.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={4} />
          <div className="sheet__actions">
            <button type="submit" className="dash-btn dash-btn--danger" disabled={pending}>
              {pending ? 'Sending…' : panel === 'cancel' ? 'Cancel the stay' : 'Decline'}
            </button>
            <button type="button" className="dash-btn" onClick={() => setPanel(null)}>Back</button>
          </div>
        </form>
      </Sheet>
    </article>
  );
}
