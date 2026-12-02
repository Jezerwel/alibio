-- The timed jobs: Postgres calls the site's protected job routes every 15 minutes (pg_cron + pg_net), whatever plan
-- Vercel is on. Each environment stores two Vault secrets: `site_url` (where the site runs) and `cron_secret` (the
-- site's CRON_SECRET). Without them the jobs do nothing. See README "Timed jobs".
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create function public.call_site_job(p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  site text;
  secret text;
begin
  select decrypted_secret into site from vault.decrypted_secrets where name = 'site_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'cron_secret';
  if site is null or secret is null then return; end if;
  perform net.http_post(
    url := site || p_path,
    headers := jsonb_build_object('Authorization', 'Bearer ' || secret, 'Content-Type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
end;
$$;
revoke all on function public.call_site_job(text) from public, anon, authenticated;

select cron.schedule('amihan-sync-calendars', '*/15 * * * *', $$select public.call_site_job('/api/jobs/sync')$$);
select cron.schedule('amihan-housekeeping', '*/15 * * * *', $$select public.call_site_job('/api/jobs/housekeeping')$$);
