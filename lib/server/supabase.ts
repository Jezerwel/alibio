import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const need = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set (see .env.example)`);
  return v;
};

export const supabaseUrl = () => need('NEXT_PUBLIC_SUPABASE_URL');

/** the secret-key client: bypasses row-level security. Use it only after the caller is checked (requireStaff) or for
 *  the guest's own request, which goes through create_booking_request. */
export function adminClient() {
  return createClient(supabaseUrl(), need('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** the signed-in person's client: used for Supabase Auth only (sign-in, session, sign-out) */
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), need('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // a Server Component cannot set cookies; proxy.ts refreshes the session before it renders
        try { for (const { name, value, options } of list) store.set(name, value, options); } catch {}
      },
    },
  });
}
