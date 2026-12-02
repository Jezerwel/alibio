import 'server-only';
import { redirect } from 'next/navigation';
import { adminClient, sessionClient } from './supabase';

export type StaffMember = { userId: string; email: string };

/** the signed-in person when they are Staff, otherwise null */
export async function currentStaff(): Promise<StaffMember | null> {
  const { data } = await (await sessionClient()).auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: row } = await adminClient().from('staff').select('user_id, email').eq('user_id', user.id).maybeSingle();
  return row ? { userId: row.user_id, email: row.email } : null;
}

/** every Dashboard page and action starts here: no Staff, no data */
export async function requireStaff(): Promise<StaffMember> {
  const staff = await currentStaff();
  if (!staff) redirect('/sign-in');
  return staff;
}

export async function staffEmails(): Promise<string[]> {
  const { data } = await adminClient().from('staff').select('email');
  return (data ?? []).map((r) => r.email);
}
