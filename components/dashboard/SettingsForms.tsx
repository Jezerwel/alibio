'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconCheck, IconCopy } from '@tabler/icons-react';
import { addStaff, removeStaff, savePaymentMessage, saveFeeds, syncNow, type ActionResult } from '@/app/dashboard/actions';

function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (job: () => Promise<ActionResult>, after?: () => void) => start(async () => {
    const res = await job();
    if (res.ok) { toast.success(res.message); after?.(); router.refresh(); } else toast.error(res.message);
  });
  return { pending, run };
}

export function SyncButton() {
  const { pending, run } = useAction();
  return <button className="dash-btn" disabled={pending} onClick={() => run(syncNow)}>{pending ? 'Reading…' : 'Sync now'}</button>;
}

function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copy">
      <input readOnly value={value} aria-label={label} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="dash-btn dash-btn--icon" aria-label={copied ? 'Copied' : `Copy ${label}`}
        onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
        {copied ? <IconCheck size={18} stroke={2} aria-hidden /> : <IconCopy size={18} stroke={1.75} aria-hidden />}
      </button>
    </div>
  );
}

export function FeedRow({ slug, label, airbnb, bookingCom, exportUrl, lastSynced, error }: {
  slug: string; label: string; airbnb: string; bookingCom: string; exportUrl: string; lastSynced: string | null; error: string | null;
}) {
  const { pending, run } = useAction();
  const [a, setA] = useState(airbnb);
  const [b, setB] = useState(bookingCom);
  const dirty = a !== airbnb || b !== bookingCom;
  return (
    <form className="feed" onSubmit={(e) => { e.preventDefault(); run(() => saveFeeds(slug, a, b)); }}>
      <h3>{label}</h3>
      <p className={error ? 'feed__state feed__state--error' : 'feed__state'}>
        {error ?? (lastSynced ? `Read ${new Date(lastSynced).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })}` : 'Not read yet')}
      </p>
      <div className="book__field">
        <label htmlFor={`a-${slug}`}>Airbnb calendar link</label>
        <input id={`a-${slug}`} type="url" inputMode="url" placeholder="https://www.airbnb.com/calendar/ical/….ics" value={a} onChange={(e) => setA(e.target.value)} />
      </div>
      <div className="book__field">
        <label htmlFor={`b-${slug}`}>Booking.com calendar link</label>
        <input id={`b-${slug}`} type="url" inputMode="url" placeholder="https://ical.booking.com/v1/export?t=…" value={b} onChange={(e) => setB(e.target.value)} />
      </div>
      <div className="book__field">
        <span className="feed__label">Amihan link, to import on Airbnb and Booking.com</span>
        <CopyField value={exportUrl} label={`Amihan calendar link for ${label}`} />
      </div>
      {dirty && <div className="sheet__actions"><button className="dash-btn dash-btn--primary" disabled={pending}>{pending ? 'Saving…' : 'Save links'}</button></div>}
    </form>
  );
}

export function PaymentForm({ initial }: { initial: string }) {
  const { pending, run } = useAction();
  const [text, setText] = useState(initial);
  return (
    <form className="feed" onSubmit={(e) => { e.preventDefault(); run(() => savePaymentMessage(text)); }}>
      <textarea aria-label="Payment message" rows={10} value={text} onChange={(e) => setText(e.target.value)} />
      {text !== initial && <div className="sheet__actions"><button className="dash-btn dash-btn--primary" disabled={pending}>{pending ? 'Saving…' : 'Save message'}</button></div>}
    </form>
  );
}

export function StaffList({ staff, me }: { staff: { userId: string; email: string }[]; me: string }) {
  const { pending, run } = useAction();
  const [email, setEmail] = useState('');
  return (
    <div className="feed">
      <ul className="staff">
        {staff.map((s) => (
          <li key={s.userId}>
            <span>{s.email}{s.userId === me ? ' (you)' : ''}</span>
            {s.userId !== me && <button className="book__text-button" disabled={pending} onClick={() => run(() => removeStaff(s.userId))}>Remove</button>}
          </li>
        ))}
      </ul>
      <form className="staff__add" onSubmit={(e) => { e.preventDefault(); run(() => addStaff(email), () => setEmail('')); }}>
        <input type="email" required aria-label="Email of the person to add" placeholder="name@example.com" autoCapitalize="none"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="dash-btn dash-btn--primary" disabled={pending}>Add staff</button>
      </form>
    </div>
  );
}
