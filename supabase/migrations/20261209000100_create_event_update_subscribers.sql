create table if not exists public.event_update_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.event_update_subscribers enable row level security;
revoke all on table public.event_update_subscribers from anon, authenticated;
grant all on table public.event_update_subscribers to service_role;
