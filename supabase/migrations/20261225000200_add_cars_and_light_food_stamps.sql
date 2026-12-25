alter table public.cars_and_light_rsvps
  add column if not exists food_stamp_code text,
  add column if not exists food_stamp_sent_at timestamptz,
  add column if not exists food_stamp_redeemed_at timestamptz;

update public.cars_and_light_rsvps
set food_stamp_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
where food_stamp_code is null;

alter table public.cars_and_light_rsvps
  alter column food_stamp_code set not null;

create unique index if not exists cars_and_light_rsvps_food_stamp_code_key
  on public.cars_and_light_rsvps (food_stamp_code);
