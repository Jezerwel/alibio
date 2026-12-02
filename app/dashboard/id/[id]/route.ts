import { NextResponse } from 'next/server';
import { z } from 'zod';
import { currentStaff } from '@/lib/server/staff';
import { adminClient } from '@/lib/server/supabase';

// Opens a guest's Proof of identity for Staff: a signed link that works for 60 seconds, never a public URL.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentStaff())) return NextResponse.redirect(new URL('/sign-in', request.url));
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response('Not found', { status: 404 });
  const db = adminClient();
  const { data } = await db.from('stays').select('id_path').eq('id', id).maybeSingle();
  if (!data?.id_path) return new Response('This ID has been deleted.', { status: 410 });
  const { data: signed, error } = await db.storage.from('proof-of-identity').createSignedUrl(data.id_path, 60);
  if (error || !signed) return new Response('Unavailable', { status: 503 });
  return NextResponse.redirect(signed.signedUrl, { headers: { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}
