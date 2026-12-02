'use client';

// The Direct channel's request form (GLOSSARY: Booking request). The calendar only offers nights that are free; the
// server checks everything again (app/book/[slug]/actions.ts).
import { useEffect, useMemo, useRef, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { Turnstile } from '@marsidev/react-turnstile';
import { IconFileText, IconMinus, IconPlus, IconUpload, IconX } from '@tabler/icons-react';
import { formatDate, formatShort, fromLocalDate, toLocalDate, type IsoDate } from '@/lib/booking/dates';
import { HOLD_HOURS, bookingWindow, lastCheckOutAfter, nightsOf, type Stay } from '@/lib/booking/rules';
import { peso, srcSet, withBase, type Photo } from '@/lib/site';
import { submitRequest, type Field, type RequestResult } from '@/app/book/[slug]/actions';

export type PlaceForRequest = {
  slug: string; name: string; location: string; kind: 'resort' | 'residence'; guests: number; pricePerNight: number;
  airbnbUrl: string; bookingComUrl?: string; photo: Photo; layout: string;
};

const ARRIVALS = ['14:00 to 16:00', '16:00 to 18:00', '18:00 to 20:00', '20:00 to 22:00', 'After 22:00', 'Not sure yet'];
const MAX_SIDE = 2000;

/** a phone photo can be 5 to 12 MB; a 2000-pixel JPEG of an ID is still sharp and stays far under the 4 MB limit */
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
  if (!blob) throw new Error('encode');
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

function useWide(query: string) {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [query]);
  return wide;
}

export function RequestForm({ place, taken, today, turnstileSiteKey }: {
  place: PlaceForRequest; taken: Stay[]; today: IsoDate; turnstileSiteKey: string;
}) {
  const { firstCheckIn, lastCheckOut } = bookingWindow(today);
  const [checkIn, setCheckIn] = useState<IsoDate>();
  const [checkOut, setCheckOut] = useState<IsoDate>();
  const [guests, setGuests] = useState(Math.min(2, place.guests));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const tokenRef = useRef('');
  const takeToken = (t: string) => { tokenRef.current = t; };
  /** the person check usually finishes while the guest types; if not, wait for it rather than fail */
  const waitForToken = async () => {
    for (let i = 0; i < 50 && turnstileSiteKey && !tokenRef.current; i++) await new Promise((r) => setTimeout(r, 200));
    return tokenRef.current;
  };
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<Extract<RequestResult, { ok: true }> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const twoMonths = useWide('(min-width: 760px)');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const isTaken = useMemo(() => {
    const set = new Set<string>();
    for (const t of taken) for (let d = toLocalDate(t.checkIn); fromLocalDate(d) < t.checkOut; d.setDate(d.getDate() + 1)) set.add(fromLocalDate(d));
    return (d: IsoDate) => set.has(d);
  }, [taken]);
  const canCheckIn = (d: IsoDate) => d >= firstCheckIn && d < lastCheckOut && !isTaken(d);
  const choosingOut = !!checkIn && !checkOut;
  const limit = checkIn ? lastCheckOutAfter(checkIn, taken, lastCheckOut) : lastCheckOut;
  const stay = checkIn && checkOut ? { checkIn, checkOut } : null;
  const nights = stay ? nightsOf(stay) : 0;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = (date: Date) => {
    const d = fromLocalDate(date);
    if (!checkIn || checkOut || d <= checkIn) {
      if (canCheckIn(d)) { setCheckIn(d); setCheckOut(undefined); }
    } else if (d <= limit) {
      setCheckOut(d);
    }
    setErrors((e) => ({ ...e, dates: undefined }));
  };

  const chooseFile = async (f: File | undefined) => {
    setErrors((e) => ({ ...e, id: undefined }));
    if (!f) return;
    if (f.type === 'application/pdf') {
      if (f.size > 4 * 1024 * 1024) { setErrors((e) => ({ ...e, id: 'Use a PDF of up to 4 MB, or a photo.' })); return; }
      setFile(f); setPreview(null); return;
    }
    setReading(true);
    try {
      const small = await shrinkPhoto(f);
      setFile(small);
      setPreview(URL.createObjectURL(small));
    } catch {
      setErrors((e) => ({ ...e, id: 'We cannot read this photo. Send a JPG, PNG or PDF.' }));
    } finally {
      setReading(false);
    }
  };

  const focusFirstError = (fields: Partial<Record<Field, string>>) => {
    const first = (['dates', 'guests', 'name', 'email', 'phone', 'id', 'consent', 'check'] as Field[]).find((k) => fields[k]);
    if (first) document.getElementById(`f-${first}`)?.focus({ preventScroll: false });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const local: Partial<Record<Field, string>> = {};
    if (!stay) local.dates = 'Choose a check-in and a check-out date.';
    if (!file) local.id = 'Add a photo or PDF of a government ID.';
    if (!form.checkValidity()) {
      for (const el of Array.from(form.elements) as HTMLInputElement[]) {
        if (el.name && !el.validity.valid) local[el.name as Field] ??= el.validationMessage;
      }
    }
    if (Object.keys(local).length) {
      setErrors(local); setMessage('Some details need a look.'); focusFirstError(local); return;
    }
    const data = new FormData(form);
    data.set('slug', place.slug);
    data.set('checkIn', stay!.checkIn);
    data.set('checkOut', stay!.checkOut);
    data.set('guests', String(guests));
    data.set('id', file!);
    setPending(true); setMessage('');
    try {
      data.set('cf-turnstile-response', await waitForToken());
      const res = await submitRequest(data);
      if (res.ok) { setSent(res); window.scrollTo({ top: 0 }); return; }
      setErrors(res.fields); setMessage(res.message); focusFirstError(res.fields);
    } catch {
      setMessage('We could not reach the server. Check your connection and try again.');
    } finally {
      setPending(false);
    }
  };

  if (sent && stay) {
    return (
      <div className="v2-wrap book book--sent">
        <div className="book__sent" role="status">
          <p className="book__eyebrow">Reference {sent.ref}</p>
          <h1>We have your request</h1>
          <p className="book__lead">
            We hold {formatDate(stay.checkIn)} to {formatDate(stay.checkOut)} at {place.name} for you for {HOLD_HOURS} hours,
            and we reply to <strong>{sent.email}</strong> before then.
          </p>
          <ul className="book__next">
            <li>We check your request and your ID.</li>
            <li>If we accept, we email you the payment details. You pay nothing before that.</li>
            <li>Once your payment arrives, we send the check-in details.</li>
          </ul>
          <a className="v2-request" href="/#luzon">See all places</a>
        </div>
      </div>
    );
  }

  const err = (k: Field) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `e-${k}` } : {});
  const errorText = (k: Field) => errors[k] && <p className="book__error" id={`e-${k}`}>{errors[k]}</p>;
  const total = stay ? peso(nights * place.pricePerNight) : null;
  const submitLabel = pending ? 'Sending…' : 'Send request';

  return (
    <div className="v2-wrap book">
      <div className="book__head">
        <h1>Request to book {place.name}</h1>
        <p>{place.location}, {place.layout.toLowerCase()}, up to {place.guests} guests</p>
      </div>

      <div className="book__grid">
        <form id="request-form" ref={formRef} className="book__form" onSubmit={onSubmit} noValidate aria-busy={pending}>
          {message && <p className="book__alert" role="alert">{message}</p>}

          <section className="book__section" aria-labelledby="h-dates">
            <h2 id="h-dates">Dates</h2>
            <div id="f-dates" tabIndex={-1} className="book__calendar" data-calendar-ready={ready} {...(errors.dates ? { 'aria-describedby': 'e-dates' } : {})}>
              <DayPicker
                mode="range"
                numberOfMonths={twoMonths ? 2 : 1}
                pagedNavigation
                weekStartsOn={1}
                startMonth={toLocalDate(firstCheckIn)}
                endMonth={toLocalDate(lastCheckOut)}
                selected={checkIn ? { from: toLocalDate(checkIn), to: checkOut ? toLocalDate(checkOut) : undefined } : undefined}
                onSelect={(_, trigger) => pick(trigger)}
                disabled={(date: Date) => {
                  const d = fromLocalDate(date);
                  if (choosingOut && d > checkIn!) return d > limit;
                  return !canCheckIn(d);
                }}
                modifiers={{ taken: (date: Date) => isTaken(fromLocalDate(date)) }}
                modifiersClassNames={{ taken: 'rdp-taken' }}
              />
            </div>
            <div className="book__hint" aria-live="polite">
              {!checkIn && <p>Choose your check-in date. Crossed-out nights are taken.</p>}
              {choosingOut && <p>Now choose your check-out date, up to {formatShort(limit)}.</p>}
              {stay && (
                <p>
                  <strong>{nights} {nights === 1 ? 'night' : 'nights'}</strong>, {formatShort(stay.checkIn)} to {formatShort(stay.checkOut)}
                </p>
              )}
              {checkIn && (
                <button type="button" className="book__text-button" onClick={() => { setCheckIn(undefined); setCheckOut(undefined); }}>
                  Clear dates
                </button>
              )}
            </div>
            {errorText('dates')}
          </section>

          <section className="book__section" aria-labelledby="h-guests">
            <h2 id="h-guests">Guests</h2>
            <div className="book__stepper" id="f-guests" tabIndex={-1}>
              <button type="button" aria-label="One guest fewer" disabled={guests <= 1} onClick={() => setGuests((g) => g - 1)}>
                <IconMinus size={20} stroke={1.75} aria-hidden />
              </button>
              <output aria-live="polite">{guests} {guests === 1 ? 'guest' : 'guests'}</output>
              <button type="button" aria-label="One guest more" disabled={guests >= place.guests} onClick={() => setGuests((g) => g + 1)}>
                <IconPlus size={20} stroke={1.75} aria-hidden />
              </button>
            </div>
            <p className="book__help">This place takes up to {place.guests}.</p>
            {errorText('guests')}
          </section>

          <section className="book__section" aria-labelledby="h-you">
            <h2 id="h-you">Your details</h2>
            <div className="book__fields">
              <div className="book__field book__field--wide">
                <label htmlFor="f-name">Full name, as on your ID</label>
                <input id="f-name" name="name" required minLength={2} maxLength={120} autoComplete="name" {...err('name')} />
                {errorText('name')}
              </div>
              <div className="book__field">
                <label htmlFor="f-email">Email</label>
                <input id="f-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} {...err('email')} />
                {errorText('email')}
              </div>
              <div className="book__field">
                <label htmlFor="f-phone">Mobile number</label>
                <input id="f-phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="+63 917 123 4567"
                  pattern="\+?[0-9 ()\-]{7,20}" {...err('phone')} />
                {errorText('phone')}
              </div>
              <div className="book__field">
                <label htmlFor="f-arrival">Arrival time <span>(optional)</span></label>
                <select id="f-arrival" name="arrival" defaultValue="">
                  <option value="">Choose a time</option>
                  {ARRIVALS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="book__field book__field--wide">
                <label htmlFor="f-note">Anything we should know <span>(optional)</span></label>
                <textarea id="f-note" name="note" rows={3} maxLength={1000} enterKeyHint="done" {...err('note')} />
                {errorText('note')}
              </div>
            </div>
          </section>

          <section className="book__section" aria-labelledby="h-id">
            <h2 id="h-id">Your ID</h2>
            <p className="book__help">
              A photo of a government ID (passport, driver&rsquo;s licence, UMID, national ID) of the person booking. We use it only to
              decide on this request and to check you in.
            </p>
            {file ? (
              <div className="book__file">
                {preview ? <img src={preview} alt="Your ID, as you chose it" /> : <IconFileText size={32} stroke={1.5} aria-hidden />}
                <span className="book__file-name">{file.name}</span>
                <button type="button" className="book__text-button" onClick={() => { setFile(null); setPreview(null); }}>
                  <IconX size={16} stroke={2} aria-hidden /> Remove
                </button>
              </div>
            ) : (
              <label className="book__drop" htmlFor="f-id" data-reading={reading ? '' : undefined}>
                <IconUpload size={24} stroke={1.5} aria-hidden />
                <span>{reading ? 'Reading the photo…' : 'Take a photo or choose a file'}</span>
                <span className="book__drop-sub">JPG, PNG or PDF</span>
              </label>
            )}
            <input id="f-id" className="book__file-input" type="file" accept="image/*,application/pdf"
              onChange={(e) => { chooseFile(e.target.files?.[0]); e.target.value = ''; }} {...err('id')} />
            {errorText('id')}
          </section>

          <section className="book__section book__section--last" aria-label="Consent">
            <label className="book__check">
              <input id="f-consent" type="checkbox" name="consent" required {...err('consent')} />
              <span>
                I agree that Amihan keeps my ID to decide on this request and to check me in, and deletes it 30 days after my stay,
                or within a day if the request does not go ahead. <a href="/privacy" target="_blank">Privacy notice</a>
              </span>
            </label>
            {errorText('consent')}
            {turnstileSiteKey && (
              <div id="f-check" tabIndex={-1} className="book__turnstile">
                <Turnstile siteKey={turnstileSiteKey} onSuccess={takeToken} onExpire={() => takeToken('')}
                  options={{ size: 'flexible', appearance: 'interaction-only', theme: 'light' }} />
              </div>
            )}
            {errorText('check')}
          </section>
        </form>

        <aside className="book__aside" aria-label="Your stay">
          <div className="book__card">
            <img className="book__photo" src={withBase(`/assets/img/photo-${place.photo.id}-500.webp`)} srcSet={srcSet(place.photo)}
              sizes="360px" width={place.photo.width} height={place.photo.height} alt="" />
            <p className="book__place">{place.name}</p>
            <dl className="book__sum">
              <div><dt>Check-in</dt><dd>{checkIn ? formatDate(checkIn) : 'Choose a date'}</dd></div>
              <div><dt>Check-out</dt><dd>{checkOut ? formatDate(checkOut) : '–'}</dd></div>
              <div><dt>Guests</dt><dd>{guests}</dd></div>
              <div><dt>{stay ? `${peso(place.pricePerNight)} × ${nights} ${nights === 1 ? 'night' : 'nights'}` : 'A night'}</dt>
                <dd>{stay ? total : peso(place.pricePerNight)}</dd></div>
            </dl>
            <p className="book__total"><span>Estimated total</span><span>{total ?? '–'}</span></p>
            <button type="submit" form="request-form" className="book__submit" disabled={pending} aria-busy={pending}>{submitLabel}</button>
            <p className="book__fine">You pay nothing now. We reply within {HOLD_HOURS} hours, and we confirm the final amount when we accept.</p>
            <p className="book__also">
              Or book on <a href={place.airbnbUrl} target="_blank" rel="noopener">Airbnb</a>
              {place.bookingComUrl && <> or <a href={place.bookingComUrl} target="_blank" rel="noopener">Booking.com</a></>}
            </p>
          </div>
        </aside>
      </div>

      <div className="book__bar" aria-hidden={false}>
        <div className="book__bar-text">
          {stay ? (
            <><strong>{total}</strong><span>{nights} {nights === 1 ? 'night' : 'nights'}, {formatShort(stay.checkIn)} to {formatShort(stay.checkOut)}</span></>
          ) : (
            <><strong>{peso(place.pricePerNight)}</strong><span>a night</span></>
          )}
        </div>
        <button type="submit" form="request-form" className="book__submit" disabled={pending} aria-busy={pending}>{submitLabel}</button>
      </div>
    </div>
  );
}
