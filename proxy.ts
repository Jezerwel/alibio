import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Keeps a signed-in Staff member's session fresh: Supabase rotates the refresh token, and only a proxy (or a route or
// action) can write the new cookie. Access checks happen in the Dashboard itself (lib/server/staff.ts requireStaff).
export async function proxy(request: NextRequest) {
  // no Supabase yet (lib/site.ts directChannelOn): the Dashboard, sign-in and feeds do not exist
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return NextResponse.rewrite(new URL('/not-found-direct-channel-off', request.url));
  if (!request.nextUrl.pathname.startsWith('/dashboard') && request.nextUrl.pathname !== '/sign-in') return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ['/dashboard/:path*', '/sign-in', '/auth/:path*', '/api/ical/:path*', '/api/jobs/:path*'] };
