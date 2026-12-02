import { isJobCall } from '@/lib/server/jobAuth';
import { housekeeping } from '@/lib/server/housekeeping';

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!isJobCall(request)) return new Response('Not found', { status: 404 });
  return Response.json(await housekeeping());
}
