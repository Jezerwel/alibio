// Adds a Staff member, for the first one (after that, Staff add each other in Dashboard > Settings).
//   node --env-file=.env.local scripts/add-staff.mjs name@example.com
// It needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY of the project you mean (local or production).
import { createClient } from '@supabase/supabase-js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: node --env-file=.env.local scripts/add-staff.mjs name@example.com');
  process.exit(1);
}
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const created = await db.auth.admin.createUser({ email, email_confirm: true });
let id = created.data.user?.id;
if (!id) {
  const { data } = await db.auth.admin.listUsers({ perPage: 1000 });
  id = data?.users.find((u) => u.email?.toLowerCase() === email)?.id;
}
if (!id) { console.error('Could not create or find the user:', created.error?.message); process.exit(1); }
const { error } = await db.from('staff').upsert({ user_id: id, email });
if (error) { console.error(error.message); process.exit(1); }
console.log(`${email} is Staff. They sign in at /sign-in.`);
