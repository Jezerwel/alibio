import 'server-only';
import { requestExpired, staffExpiringSoon } from '@/lib/booking/messages';
import { idDeleteAfter, needsExpiryWarning } from '@/lib/booking/rules';
import { sendMail, siteUrl } from './mail';
import { staffEmails } from './staff';
import { summaryOf, type StayRow } from './stays';
import { adminClient } from './supabase';

export type HousekeepingResult = { expired: number; warned: number; idsDeleted: number };

/** the timed work of the Direct channel: record expired requests and tell their guests, warn Staff about requests
 *  close to expiring, and delete Proof of identity that is due (docs/adr/0004) */
export async function housekeeping(now = new Date()): Promise<HousekeepingResult> {
  const db = adminClient();
  await db.rpc('expire_requests');

  // guests whose request expired and who have not been told
  const { data: expired } = await db.from('stays').select('*').eq('status', 'expired').is('guest_told_expired_at', null);
  for (const row of (expired ?? []) as StayRow[]) {
    if (await sendMail(row.email, requestExpired(summaryOf(row)))) {
      await db.from('stays').update({ guest_told_expired_at: now.toISOString() }).eq('id', row.id);
    }
  }

  // Staff: requests that expire within 4 hours
  const { data: waiting } = await db.from('stays').select('*').eq('status', 'requested').is('expiry_warned_at', null);
  const due = ((waiting ?? []) as StayRow[]).filter((r) => needsExpiryWarning(new Date(r.created_at), now));
  if (due.length) {
    const to = await staffEmails();
    for (const row of due) {
      await sendMail(to, staffExpiringSoon(summaryOf(row), `${siteUrl()}/dashboard`), row.email);
      await db.from('stays').update({ expiry_warned_at: now.toISOString() }).eq('id', row.id);
    }
  }

  // Proof of identity that is due for deletion
  const { data: withId } = await db.from('stays').select('*').not('id_path', 'is', null);
  let idsDeleted = 0;
  for (const row of (withId ?? []) as StayRow[]) {
    const after = idDeleteAfter({
      status: row.status, checkOut: row.check_out, holdUntil: new Date(row.hold_until),
      closedAt: row.closed_at ? new Date(row.closed_at) : null,
    });
    if (!after || after > now) continue;
    if (await deleteProofOfIdentity(row, now)) idsDeleted++;
  }

  return { expired: expired?.length ?? 0, warned: due.length, idsDeleted };
}

/** deletes a stay's Proof of identity file and records when; false (and the file stays) if storage refused,
 *  in which case the next housekeeping run tries again */
export async function deleteProofOfIdentity(row: Pick<StayRow, 'id' | 'id_path'>, now = new Date()): Promise<boolean> {
  if (!row.id_path) return true;
  const db = adminClient();
  const { error } = await db.storage.from('proof-of-identity').remove([row.id_path]);
  if (error) { console.error('[id] could not delete an ID', row.id, error.message); return false; }
  await db.from('stays').update({ id_path: null, id_deleted_at: now.toISOString() }).eq('id', row.id);
  return true;
}
