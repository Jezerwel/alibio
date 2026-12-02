'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { destinationBySlug } from '@/lib/site';
import { parseIsoDate } from '@/lib/booking/dates';
import { requestAccepted, requestDeclined, stayCancelled, type Mail } from '@/lib/booking/messages';
import { effectiveStatus } from '@/lib/booking/rules';
import { sendMail, siteUrl } from '@/lib/server/mail';
import { deleteProofOfIdentity } from '@/lib/server/housekeeping';
import { requireStaff } from '@/lib/server/staff';
import { summaryOf, type StayRow } from '@/lib/server/stays';
import { syncCalendars } from '@/lib/server/sync';
import { adminClient, sessionClient } from '@/lib/server/supabase';

export type ActionResult = { ok: boolean; message: string };
const ok = (message: string): ActionResult => ({ ok: true, message });
const no = (message: string): ActionResult => ({ ok: false, message });

async function loadStay(id: string): Promise<StayRow | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { data } = await adminClient().from('stays').select('*').eq('id', id).maybeSingle();
  return (data as StayRow) ?? null;
}

/** moves a stay from one status to the next only if it is still in the status the Staff member saw */
async function move(id: string, from: StayRow['status'][], patch: Record<string, unknown>) {
  const { data, error } = await adminClient().from('stays').update(patch).eq('id', id).in('status', from).select('*').maybeSingle();
  if (error) throw new Error(error.message);
  return data as StayRow | null;
}

async function tell(row: StayRow, mail: Mail) {
  const sent = await sendMail(row.email, mail);
  return sent ? '' : ' The email to the guest did not go out: contact them directly.';
}

export async function acceptRequest(id: string, paymentMessage: string): Promise<ActionResult> {
  const staff = await requireStaff();
  const row = await loadStay(id);
  if (!row) return no('This request no longer exists.');
  if (!paymentMessage.trim()) return no('Write the payment message before you accept.');
  if (effectiveStatus({ status: row.status, holdUntil: new Date(row.hold_until) }, new Date()) !== 'requested') {
    return no('This request has expired or was already decided. Its nights may no longer be held.');
  }
  const now = new Date().toISOString();
  const moved = await move(id, ['requested'], {
    status: 'awaiting_payment', decided_at: now, decided_by: staff.userId, payment_message: paymentMessage.trim(),
  });
  if (!moved) return no('Someone else decided on this request first.');
  const warn = await tell(moved, requestAccepted(summaryOf(moved), paymentMessage));
  revalidatePath('/dashboard', 'layout');
  return ok(`Accepted. ${moved.guest_name} has the payment details.${warn}`);
}

export async function declineRequest(id: string, reason: string): Promise<ActionResult> {
  const staff = await requireStaff();
  const now = new Date().toISOString();
  const moved = await move(id, ['requested'], {
    status: 'declined', decided_at: now, decided_by: staff.userId, closed_at: now, close_reason: reason.trim() || null,
  });
  if (!moved) return no('This request was already decided or has expired.');
  const idGone = await deleteProofOfIdentity(moved); // docs/adr/0004: no stay, no reason to keep it
  const warn = await tell(moved, requestDeclined(summaryOf(moved), reason, idGone));
  revalidatePath('/dashboard', 'layout');
  return ok(`Declined. We told ${moved.guest_name}.${warn}`);
}

export async function markPaid(id: string): Promise<ActionResult> {
  await requireStaff();
  const moved = await move(id, ['awaiting_payment'], { status: 'paid', paid_at: new Date().toISOString() });
  if (!moved) return no('This stay is not awaiting payment any more.');
  revalidatePath('/dashboard', 'layout');
  return ok(`Marked paid: ${moved.guest_name}.`);
}

export async function cancelStay(id: string, reason: string): Promise<ActionResult> {
  await requireStaff();
  const now = new Date().toISOString();
  const moved = await move(id, ['awaiting_payment', 'paid'], { status: 'cancelled', closed_at: now, close_reason: reason.trim() || null });
  if (!moved) return no('This stay was already cancelled or is not a reservation.');
  await deleteProofOfIdentity(moved);
  const warn = await tell(moved, stayCancelled(summaryOf(moved), reason));
  revalidatePath('/dashboard', 'layout');
  return ok(`Cancelled. The nights are free again.${warn}`);
}

// ------------------------------------------------------------------ Blocked dates

export async function addBlock(destination: string, checkIn: string, checkOut: string, note: string): Promise<ActionResult> {
  const staff = await requireStaff();
  const a = parseIsoDate(checkIn), b = parseIsoDate(checkOut);
  if (!destinationBySlug(destination)) return no('Choose a place.');
  if (!a || !b || b <= a) return no('Choose the first and the last night to block.');
  const { error } = await adminClient().rpc('add_staff_block', {
    p_destination: destination, p_check_in: a, p_check_out: b, p_summary: note.trim().slice(0, 120), p_by: staff.userId,
  });
  if (error) return no(error.message.includes('nights_taken') ? 'A direct stay holds some of these nights. Choose other nights.' : 'Could not block these nights.');
  revalidatePath('/dashboard', 'layout');
  return ok('Blocked. Airbnb and Booking.com see it at their next calendar import.');
}

export async function removeBlock(id: string): Promise<ActionResult> {
  await requireStaff();
  if (!z.uuid().safeParse(id).success) return no('Unknown block.');
  const { data } = await adminClient().from('blocks').delete().eq('id', id).eq('source', 'staff').select('id');
  if (!data?.length) return no('Only nights blocked here can be unblocked here.');
  revalidatePath('/dashboard', 'layout');
  return ok('Unblocked.');
}

// ------------------------------------------------------------------ Settings

const icalUrl = z.union([z.literal(''), z.url({ protocol: /^https$/, error: 'Use the https:// link the channel gives you.' })]);

export async function saveFeeds(destination: string, airbnb: string, bookingCom: string): Promise<ActionResult> {
  await requireStaff();
  if (!destinationBySlug(destination)) return no('Unknown place.');
  const a = icalUrl.safeParse(airbnb.trim()), b = icalUrl.safeParse(bookingCom.trim());
  if (!a.success || !b.success) return no('Use the https:// calendar links that Airbnb and Booking.com give you.');
  const { error } = await adminClient().from('destination_settings')
    .update({ airbnb_ical_url: a.data || null, booking_com_ical_url: b.data || null, last_sync_error: null }).eq('destination', destination);
  if (error) return no('Could not save the links.');
  revalidatePath('/dashboard', 'layout');
  return ok('Saved. Sync now to read them.');
}

export async function syncNow(): Promise<ActionResult> {
  await requireStaff();
  const results = await syncCalendars();
  revalidatePath('/dashboard', 'layout');
  if (!results.length) return no('No calendar links yet. Add them per place first.');
  const failed = results.filter((r) => !r.ok).length;
  return failed ? no(`${failed} of ${results.length} calendars could not be read. See the places below.`) : ok(`Read ${results.length} calendars.`);
}

export async function savePaymentMessage(message: string): Promise<ActionResult> {
  await requireStaff();
  if (message.trim().length < 20) return no('Write the payment details guests need.');
  const { error } = await adminClient().from('app_settings').update({ payment_message: message.trim().slice(0, 4000) }).eq('id', true);
  if (error) return no('Could not save the message.');
  revalidatePath('/dashboard', 'layout');
  return ok('Saved. New acceptances start from this message.');
}

export async function addStaff(email: string): Promise<ActionResult> {
  await requireStaff();
  const parsed = z.email().safeParse(email.trim().toLowerCase());
  if (!parsed.success) return no('Enter an email address like name@example.com.');
  const db = adminClient();
  const created = await db.auth.admin.createUser({ email: parsed.data, email_confirm: true });
  let userId = created.data.user?.id;
  if (!userId) {
    // already a user of this project: find them
    const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
    userId = list?.users.find((u) => u.email?.toLowerCase() === parsed.data)?.id;
  }
  if (!userId) return no('Could not add this person.');
  const { error } = await db.from('staff').upsert({ user_id: userId, email: parsed.data });
  if (error) return no('Could not add this person.');
  await sendMail(parsed.data, {
    subject: 'You can now use the Amihan Dashboard',
    text: `You have been added as Amihan staff.\n\nSign in with this email address at:\n${siteUrl()}/sign-in\n\nAmihan Group of Properties`,
  });
  revalidatePath('/dashboard', 'layout');
  return ok(`Added ${parsed.data}. We emailed them how to sign in.`);
}

export async function removeStaff(userId: string): Promise<ActionResult> {
  const me = await requireStaff();
  if (userId === me.userId) return no('You cannot remove yourself. Ask another staff member.');
  const { data } = await adminClient().from('staff').delete().eq('user_id', userId).select('email');
  if (!data?.length) return no('Not found.');
  revalidatePath('/dashboard', 'layout');
  return ok(`Removed ${data[0].email}.`);
}

export async function signOutAction() {
  await (await sessionClient()).auth.signOut();
  redirect('/sign-in');
}
