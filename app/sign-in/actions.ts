'use server';

import { z } from 'zod';
import { siteUrl } from '@/lib/server/mail';
import { sessionClient } from '@/lib/server/supabase';

export type SignInResult = { ok: boolean; message: string };

/** emails a sign-in link. Sign-up is off: only people Staff added can get one. The answer is the same either way, so the
 *  form does not reveal who is Staff. */
export async function sendSignInLink(email: string): Promise<SignInResult> {
  const parsed = z.email().safeParse(email.trim());
  if (!parsed.success) return { ok: false, message: 'Enter an email address like name@example.com.' };
  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard` },
  });
  if (error && error.status === 429) return { ok: false, message: 'Too many sign-in emails. Wait a minute and try again.' };
  if (error && !/signups not allowed|user not found/i.test(error.message)) console.error('[sign-in]', error.message);
  return { ok: true, message: `If ${parsed.data} is a staff address, a sign-in link is on its way. It works once, for an hour.` };
}
