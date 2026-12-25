create table if not exists public.cars_and_light_rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null unique check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

alter table public.cars_and_light_rsvps enable row level security;
revoke all on table public.cars_and_light_rsvps from anon, authenticated;
grant all on table public.cars_and_light_rsvps to service_role;
