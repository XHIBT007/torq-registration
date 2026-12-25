alter table public.cars_and_light_rsvps
  alter column food_stamp_code drop not null,
  add column if not exists confirmation_sent_at timestamptz;

with ranked_stamps as (
  select id,
         row_number() over (order by created_at asc, id asc) as stamp_rank
  from public.cars_and_light_rsvps
  where food_stamp_code is not null
)
update public.cars_and_light_rsvps as rsvp
set food_stamp_code = null,
    food_stamp_sent_at = null,
    food_stamp_redeemed_at = null
from ranked_stamps
where ranked_stamps.id = rsvp.id
  and ranked_stamps.stamp_rank > 300;

create or replace function public.register_cars_and_light_rsvp(p_name text, p_email text)
returns table (
  id uuid,
  name text,
  email text,
  food_stamp_code text,
  food_stamp_sent_at timestamptz,
  confirmation_sent_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  saved_rsvp public.cars_and_light_rsvps%rowtype;
  assigned_code text;
begin
  perform pg_advisory_xact_lock(731946, 300);

  select rsvp.*
    into saved_rsvp
  from public.cars_and_light_rsvps as rsvp
  where rsvp.email = lower(trim(p_email));

  if found then
    return query select saved_rsvp.id, saved_rsvp.name, saved_rsvp.email,
      saved_rsvp.food_stamp_code, saved_rsvp.food_stamp_sent_at,
      saved_rsvp.confirmation_sent_at, saved_rsvp.created_at;
    return;
  end if;

  if (select count(*) from public.cars_and_light_rsvps as existing_rsvp where existing_rsvp.food_stamp_code is not null) < 300 then
    assigned_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  else
    assigned_code := null;
  end if;

  insert into public.cars_and_light_rsvps (name, email, food_stamp_code)
  values (trim(p_name), lower(trim(p_email)), assigned_code)
  returning * into saved_rsvp;

  return query select saved_rsvp.id, saved_rsvp.name, saved_rsvp.email,
    saved_rsvp.food_stamp_code, saved_rsvp.food_stamp_sent_at,
    saved_rsvp.confirmation_sent_at, saved_rsvp.created_at;
end;
$$;

revoke all on function public.register_cars_and_light_rsvp(text, text) from public, anon, authenticated;
grant execute on function public.register_cars_and_light_rsvp(text, text) to service_role;
