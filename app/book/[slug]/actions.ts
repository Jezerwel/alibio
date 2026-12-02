'use server';

import { createHash, randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { z } from 'zod';
import { destinationBySlug } from '@/lib/site';
import { manilaToday, parseIsoDate } from '@/lib/booking/dates';
import { requestReceived, staffNewRequest } from '@/lib/booking/messages';
import { estimatedTotal, stayProblem, stayProblemText } from '@/lib/booking/rules';
import { sendMail, siteUrl } from '@/lib/server/mail';
import { staffEmails } from '@/lib/server/staff';
import { refOf, summaryOf, takenStays, type StayRow } from '@/lib/server/stays';
import { adminClient } from '@/lib/server/supabase';

export type Field = 'dates' | 'guests' | 'name' | 'email' | 'phone' | 'arrival' | 'note' | 'id' | 'consent' | 'check';

export type RequestResult =
  | { ok: true; ref: string; email: string }
  | { ok: false; message: string; fields: Partial<Record<Field, string>> };

const MAX_ID_BYTES = 4 * 1024 * 1024;
const REQUESTS_PER_HOUR = 5;

const schema = z.object({
  slug: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.coerce.number().int(),
  name: z.string().trim().min(2, 'Enter your full name.').max(120, 'Use at most 120 characters.'),
  email: z.string().trim().max(254).pipe(z.email('Enter an email address like name@example.com.')),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a phone number, for example +63 917 123 4567.'),
  arrival: z.string().trim().max(40).optional().default(''),
  note: z.string().trim().max(1000, 'Use at most 1,000 characters.').optional().default(''),
  consent: z.literal('on', { error: 'Agree to how we use your ID to send the request.' }),
});

/** the file's real type from its first bytes, whatever its name says */
function sniff(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return { ext: 'pdf', type: 'application/pdf' };
  if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

async function turnstileOk(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== 'production';
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  }).catch(() => null);
  const json = res ? ((await res.json().catch(() => null)) as { success?: boolean } | null) : null;
  return json?.success === true;
}

const fail = (message: string, fields: Partial<Record<Field, string>> = {}): RequestResult => ({ ok: false, message, fields });

export async function submitRequest(form: FormData): Promise<RequestResult> {
  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string')) as Record<string, string>;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Partial<Record<Field, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]) as Field;
      if (!fields[key]) fields[key] = issue.message;
    }
    return fail('Some details need a look.', fields);
  }
  const v = parsed.data;
  const place = destinationBySlug(v.slug);
  const checkIn = parseIsoDate(v.checkIn);
  const checkOut = parseIsoDate(v.checkOut);
  if (!place) return fail('This place is not on the site.');
  if (!checkIn || !checkOut) return fail('Choose your dates.', { dates: 'Choose a check-in and a check-out date.' });

  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
  if (!(await turnstileOk(String(form.get('cf-turnstile-response') ?? ''), ip))) {
    return fail('We could not check that you are a person. Wait a moment and try again.', { check: 'Try the check again.' });
  }

  const db = adminClient();
  const ipHash = createHash('sha256').update(`${process.env.CRON_SECRET ?? ''}:${ip}`).digest('hex');
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await db.from('request_attempts').select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('at', since);
  if ((count ?? 0) >= REQUESTS_PER_HOUR) {
    return fail('Too many requests from this connection. Try again in an hour, or email us.');
  }
  await db.from('request_attempts').insert({ ip_hash: ipHash });

  const now = new Date();
  const stay = { checkIn, checkOut };
  const problem = stayProblem(stay, { today: manilaToday(now), guests: v.guests, maxGuests: place.guests, taken: await takenStays(place.slug, now) });
  if (problem) return fail(stayProblemText[problem], problem === 'guests' ? { guests: stayProblemText[problem] } : { dates: stayProblemText[problem] });

  const file = form.get('id');
  if (!(file instanceof File) || file.size === 0) return fail('Add a photo of your ID.', { id: 'Add a photo or PDF of a government ID.' });
  if (file.size > MAX_ID_BYTES) return fail('The ID file is too large.', { id: 'Use a file of up to 4 MB.' });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return fail('We cannot read that ID file.', { id: 'Send a JPG, PNG, WebP or PDF file.' });

  const idPath = `${place.slug}/${randomUUID()}.${kind.ext}`;
  const upload = await db.storage.from('proof-of-identity').upload(idPath, bytes, { contentType: kind.type, upsert: false });
  if (upload.error) {
    console.error('[request] upload failed', upload.error.message);
    return fail('We could not save your ID. Try again in a moment.');
  }

  const { data, error } = await db.rpc('create_booking_request', {
    p_destination: place.slug, p_check_in: checkIn, p_check_out: checkOut, p_guests: v.guests, p_guest_name: v.name,
    p_email: v.email, p_phone: v.phone, p_arrival_time: v.arrival, p_note: v.note,
    p_estimated_total: estimatedTotal(stay, place.pricePerNight), p_id_path: idPath,
  });
  if (error || !data) {
    await db.storage.from('proof-of-identity').remove([idPath]);
    if (error?.message.includes('nights_taken')) return fail(stayProblemText.taken, { dates: stayProblemText.taken });
    console.error('[request] insert failed', error?.message);
    return fail('We could not send your request. Try again in a moment.');
  }

  const row = data as StayRow;
  const summary = summaryOf(row);
  await Promise.all([
    sendMail(row.email, requestReceived(summary)),
    staffEmails().then((to) => sendMail(to, staffNewRequest(summary, `${siteUrl()}/dashboard`), row.email)),
  ]);
  return { ok: true, ref: refOf(row.id), email: row.email };
}
