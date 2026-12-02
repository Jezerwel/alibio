import { isJobCall } from '@/lib/server/jobAuth';
import { syncCalendars } from '@/lib/server/sync';

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!isJobCall(request)) return new Response('Not found', { status: 404 });
  return Response.json({ results: await syncCalendars() });
}
