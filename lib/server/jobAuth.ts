import 'server-only';
import { timingSafeEqual } from 'node:crypto';

/** the job routes answer only to Postgres's pg_cron call, which carries CRON_SECRET (supabase/migrations/*_jobs.sql) */
export function isJobCall(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  if (!secret || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
