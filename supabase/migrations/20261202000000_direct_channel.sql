-- The Direct channel, the Dashboard and the calendar sync (GLOSSARY.md, docs/adr/0001-0004).
-- Every table has row-level security on and no policies: the public API cannot read or write them. The Next.js
-- server reaches them with the secret key, and only after it has checked that the caller is Staff (lib/server/staff.ts).

create extension if not exists btree_gist with schema extensions;

-- ------------------------------------------------------------------ direct stays: Booking requests and Reservations
create type public.stay_status as enum ('requested', 'declined', 'expired', 'awaiting_payment', 'paid', 'cancelled');

create table public.stays (
  id uuid primary key default gen_random_uuid(),
  destination text not null,
  check_in date not null,
  check_out date not null,
  nights daterange generated always as (daterange(check_in, check_out, '[)')) stored,
  guests int not null check (guests between 1 and 20),
  guest_name text not null check (char_length(guest_name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) <= 40),
  arrival_time text check (char_length(arrival_time) <= 40),
  note text check (char_length(note) <= 1000),
  estimated_total int not null check (estimated_total >= 0),
  -- Proof of identity: the object in the private bucket, null once deleted
  id_path text,
  id_deleted_at timestamptz,
  consent_at timestamptz not null,
  status public.stay_status not null default 'requested',
  created_at timestamptz not null default now(),
  hold_until timestamptz not null default now() + interval '24 hours',
  decided_at timestamptz,
  decided_by uuid references auth.users on delete set null,
  payment_message text,
  paid_at timestamptz,
  -- when it was declined, expired or cancelled
  closed_at timestamptz,
  close_reason text,
  expiry_warned_at timestamptz,
  guest_told_expired_at timestamptz,
  check (check_out > check_in),
  -- the guard against double booking on the Direct channel: no two holding stays share a night
  constraint stays_no_shared_nights exclude using gist (destination with =, nights with &&)
    where (status in ('requested', 'awaiting_payment', 'paid'))
);
create index stays_by_status on public.stays (status, created_at);
create index stays_by_destination on public.stays (destination, check_in);

-- ------------------------------------------------------------------ Blocked dates from the other channels and from Staff
create table public.blocks (
  id uuid primary key default gen_random_uuid(),
  destination text not null,
  source text not null check (source in ('airbnb', 'booking_com', 'staff')),
  uid text not null default gen_random_uuid()::text,
  check_in date not null,
  check_out date not null,
  nights daterange generated always as (daterange(check_in, check_out, '[)')) stored,
  summary text not null default '',
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  check (check_out > check_in),
  unique (destination, source, uid)
);
create index blocks_by_destination on public.blocks using gist (destination, nights);

-- ------------------------------------------------------------------ per Destination: its calendar links
create table public.destination_settings (
  destination text primary key,
  airbnb_ical_url text,
  booking_com_ical_url text,
  -- the secret in this Destination's own feed URL (/api/ical/<destination>/<token>)
  export_token text not null default encode(extensions.gen_random_bytes(18), 'hex'),
  last_synced_at timestamptz,
  last_sync_error text
);
insert into public.destination_settings (destination) values
  ('sol-del-mar'), ('saint-dominique'), ('smdc-pampanga'), ('smdc-quezon-city'),
  ('coastal-coast'), ('megaworld-naia'), ('megaworld-davao');

create table public.app_settings (
  id boolean primary key default true check (id),
  payment_message text not null default ''
);
insert into public.app_settings (payment_message) values (
  E'Thank you, we have accepted your request.\n\nTo confirm the stay, please pay the total within 48 hours:\n\nGCash: [number, name]\nBank transfer: [bank, account name, account number]\n\nReply to this email with a photo of the receipt. We will send the check-in details once the payment arrives.'
);

-- ------------------------------------------------------------------ Staff and the request form's rate limit
create table public.staff (
  user_id uuid primary key references auth.users on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table public.request_attempts (
  ip_hash text not null,
  at timestamptz not null default now()
);
create index request_attempts_by_ip on public.request_attempts (ip_hash, at);

alter table public.stays enable row level security;
alter table public.blocks enable row level security;
alter table public.destination_settings enable row level security;
alter table public.app_settings enable row level security;
alter table public.staff enable row level security;
alter table public.request_attempts enable row level security;

-- ------------------------------------------------------------------ functions the server calls
-- a request older than its hold is expired; recorded here so the exclusion constraint frees its nights
create function public.expire_requests() returns setof public.stays
language sql as $$
  update public.stays set status = 'expired', closed_at = hold_until
  where status = 'requested' and hold_until <= now()
  returning *;
$$;

-- a Booking request, all or nothing: expire stale holds, refuse nights another channel or Staff blocked,
-- and let the exclusion constraint refuse nights another direct stay holds
create function public.create_booking_request(
  p_destination text, p_check_in date, p_check_out date, p_guests int, p_guest_name text, p_email text,
  p_phone text, p_arrival_time text, p_note text, p_estimated_total int, p_id_path text
) returns public.stays
language plpgsql as $$
declare
  result public.stays;
begin
  perform public.expire_requests();
  if exists (
    select 1 from public.blocks
    where destination = p_destination and nights && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'nights_taken' using errcode = 'P0001';
  end if;
  insert into public.stays (destination, check_in, check_out, guests, guest_name, email, phone, arrival_time, note,
    estimated_total, id_path, consent_at)
  values (p_destination, p_check_in, p_check_out, p_guests, p_guest_name, p_email, p_phone, nullif(p_arrival_time, ''),
    nullif(p_note, ''), p_estimated_total, p_id_path, now())
  returning * into result;
  return result;
exception
  when exclusion_violation then raise exception 'nights_taken' using errcode = 'P0001';
end;
$$;

-- a Staff block, refused where a direct stay holds a night
create function public.add_staff_block(p_destination text, p_check_in date, p_check_out date, p_summary text, p_by uuid)
returns public.blocks
language plpgsql as $$
declare
  result public.blocks;
begin
  perform public.expire_requests();
  if exists (
    select 1 from public.stays
    where destination = p_destination and status in ('requested', 'awaiting_payment', 'paid')
      and nights && daterange(p_check_in, p_check_out, '[)')
  ) then
    raise exception 'nights_taken' using errcode = 'P0001';
  end if;
  insert into public.blocks (destination, source, check_in, check_out, summary, created_by)
  values (p_destination, 'staff', p_check_in, p_check_out, coalesce(p_summary, ''), p_by)
  returning * into result;
  return result;
end;
$$;

-- one channel's feed replaces that channel's blocks for one Destination, in one transaction
create function public.replace_channel_blocks(p_destination text, p_source text, p_events jsonb)
returns int
language plpgsql as $$
declare
  n int;
begin
  if p_source not in ('airbnb', 'booking_com') then raise exception 'bad source'; end if;
  delete from public.blocks where destination = p_destination and source = p_source;
  insert into public.blocks (destination, source, uid, check_in, check_out, summary)
  select p_destination, p_source, e->>'uid', (e->>'checkIn')::date, (e->>'checkOut')::date, coalesce(e->>'summary', '')
  from jsonb_array_elements(p_events) e
  on conflict (destination, source, uid) do nothing;
  get diagnostics n = row_count;
  update public.destination_settings set last_synced_at = now(), last_sync_error = null where destination = p_destination;
  return n;
end;
$$;

revoke all on function public.expire_requests() from public, anon, authenticated;
revoke all on function public.create_booking_request(text, date, date, int, text, text, text, text, text, int, text) from public, anon, authenticated;
revoke all on function public.add_staff_block(text, date, date, text, uuid) from public, anon, authenticated;
revoke all on function public.replace_channel_blocks(text, text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------------ Proof of identity: a private bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proof-of-identity', 'proof-of-identity', false, 4718592, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
