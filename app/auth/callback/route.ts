import { NextResponse, type NextRequest } from 'next/server';
import { sessionClient } from '@/lib/server/supabase';

// The sign-in link lands here with a one-time code; the session cookie is set, then the Dashboard opens.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next');
  const target = next?.startsWith('/dashboard') ? next : '/dashboard';
  if (code) {
    const { error } = await (await sessionClient()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(target, url.origin));
  }
  return NextResponse.redirect(new URL('/sign-in?link=expired', url.origin));
}
