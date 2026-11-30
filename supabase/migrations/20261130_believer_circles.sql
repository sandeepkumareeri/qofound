-- Qofound — Circle of 10 (Believer Circles)
-- Migration: 20261130_believer_circles
-- Run in the Supabase SQL editor. Also append to supabase/schema.sql for fresh installs.
-- Do NOT run against the live database here — the human applies it.

-- ------------------------------------------------------------------
-- 11. Believer circles (one per company)
-- ------------------------------------------------------------------
create table public.believer_circles (
  id uuid default gen_random_uuid() primary key,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft','open','closed')),
  seats_total int not null default 10 check (seats_total between 1 and 10),
  pool_percent numeric(4,2) not null default 5 check (pool_percent between 2 and 10),
  min_seats int not null default 6 check (min_seats between 1 and seats_total),
  perks text[] not null default '{}',
  founder_note text,
  checklist jsonb not null default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.believer_circles enable row level security;

-- Public: only open/closed circles of published companies.
create policy "Believer circles of published companies are public"
  on public.believer_circles for select
  using (
    status in ('open','closed')
    and exists (
      select 1 from public.companies c
      where c.id = company_id and c.published = true
    )
  );

-- Founders manage their own circle.
create policy "Founders manage their own believer circle"
  on public.believer_circles for all
  using (
    exists (
      select 1 from public.companies c
      where c.id = company_id and c.founder_id = auth.uid()
    )
  );

-- Trigger: cannot open a circle unless the company is published.
create or replace function public.require_published_to_open()
returns trigger as $$
begin
  if new.status = 'open' then
    if not exists (
      select 1 from public.companies c
      where c.id = new.company_id and c.published = true
    ) then
      raise exception 'Cannot open a believer circle unless the company is published';
    end if;
  end if;
  return new;
end;
$$ language plpgsql set search_path = public;

create trigger believer_circles_open_gate
before insert or update on public.believer_circles
for each row
execute procedure public.require_published_to_open();

-- Updated-at trigger.
create trigger set_believer_circles_updated_at
before update on public.believer_circles
for each row
execute procedure public.set_updated_at();

-- ------------------------------------------------------------------
-- 12. Circle terms (private, 1:1 with circle)
-- ------------------------------------------------------------------
create table public.circle_terms (
  circle_id uuid primary key references public.believer_circles(id) on delete cascade,
  seat_amount_inr int not null default 50000 check (seat_amount_inr between 10000 and 500000),
  instrument text not null default 'ccps' check (instrument in ('ccps','equity')),
  discount_percent int not null default 20 check (discount_percent between 0 and 50),
  updated_at timestamptz default now()
);

alter table public.circle_terms enable row level security;

-- (circle_terms policies are created after seat_requests below — they reference it.)

create trigger set_circle_terms_updated_at
before update on public.circle_terms
for each row
execute procedure public.set_updated_at();

-- ------------------------------------------------------------------
-- 13. Seat requests
-- ------------------------------------------------------------------
create table public.seat_requests (
  id uuid default gen_random_uuid() primary key,
  circle_id uuid not null references public.believer_circles(id) on delete cascade,
  believer_id uuid not null references public.profiles(id) on delete cascade,
  message text check (char_length(message) <= 1000),
  acknowledged_at timestamptz not null,
  status text not null default 'requested' check (status in ('requested','invited','declined','confirmed','withdrawn')),
  show_publicly boolean not null default false,
  seat_number int check (seat_number is null or seat_number > 0),
  allotment_attested_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (circle_id, believer_id),
  unique (circle_id, seat_number)
);

alter table public.seat_requests enable row level security;

-- circle_terms policies (need seat_requests to exist).
-- Private: founder, or a believer who has been invited/confirmed on this circle.
create policy "Circle terms are private"
  on public.circle_terms for select
  using (
    exists (
      select 1 from public.believer_circles bc
      join public.companies c on c.id = bc.company_id
      where bc.id = circle_id and c.founder_id = auth.uid()
    )
    or exists (
      select 1 from public.seat_requests sr
      join public.believer_circles bc on bc.id = sr.circle_id
      where bc.id = circle_id
        and sr.believer_id = auth.uid()
        and sr.status in ('invited','confirmed')
    )
  );

create policy "Founders manage circle terms"
  on public.circle_terms for all
  using (
    exists (
      select 1 from public.believer_circles bc
      join public.companies c on c.id = bc.company_id
      where bc.id = circle_id and c.founder_id = auth.uid()
    )
  );

-- Visible to the believer and the circle's founder.
create policy "Seat requests are visible to believer and founder"
  on public.seat_requests for select
  using (
    believer_id = auth.uid()
    or exists (
      select 1 from public.believer_circles bc
      join public.companies c on c.id = bc.company_id
      where bc.id = circle_id and c.founder_id = auth.uid()
    )
  );

-- Believers can request a seat on an open circle (not the founder).
create policy "Believers can request a seat"
  on public.seat_requests for insert
  with check (
    believer_id = auth.uid()
    and status = 'requested'
    and exists (
      select 1 from public.believer_circles bc
      where bc.id = circle_id and bc.status = 'open'
    )
    and not exists (
      select 1 from public.companies c
      where c.founder_id = auth.uid()
        and c.id = (select company_id from public.believer_circles where id = circle_id)
    )
  );

-- Believer (own row) or founder (their circle) can update.
create policy "Believer and founder can update seat requests"
  on public.seat_requests for update
  using (
    believer_id = auth.uid()
    or exists (
      select 1 from public.believer_circles bc
      join public.companies c on c.id = bc.company_id
      where bc.id = circle_id and c.founder_id = auth.uid()
    )
  );

-- Guard trigger: field-level + transition rules for seat_requests updates.
create or replace function public.guard_seat_request_update()
returns trigger as $$
declare
  caller_id uuid := auth.uid();
  is_founder boolean;
  is_believer boolean;
begin
  -- SQL editor / service role bypasses the guard (admin repair).
  if caller_id is null then
    return new;
  end if;

  select exists (
    select 1 from public.believer_circles bc
    join public.companies c on c.id = bc.company_id
    where bc.id = new.circle_id and c.founder_id = caller_id
  ) into is_founder;

  select (believer_id = caller_id) into is_believer
  from public.seat_requests where id = new.id;

  -- Believer (and not founder): only withdraw (requested/invited) and toggle show_publicly.
  if is_believer and not is_founder then
    if new.status is distinct from old.status then
      if not (old.status in ('requested','invited') and new.status = 'withdrawn') then
        raise exception 'Believers may only withdraw a seat request';
      end if;
    end if;
    if new.message is distinct from old.message
       or new.acknowledged_at is distinct from old.acknowledged_at
       or new.believer_id is distinct from old.believer_id
       or new.circle_id is distinct from old.circle_id
       or new.seat_number is distinct from old.seat_number
       or new.allotment_attested_at is distinct from old.allotment_attested_at
       or new.confirmed_at is distinct from old.confirmed_at then
      raise exception 'Believers may only change status (to withdrawn) and show_publicly';
    end if;
    return new;
  end if;

  -- Founder: restricted transitions and immutable fields.
  if is_founder then
    if new.message is distinct from old.message
       or new.believer_id is distinct from old.believer_id
       or new.show_publicly is distinct from old.show_publicly
       or new.acknowledged_at is distinct from old.acknowledged_at then
      raise exception 'Founders may not change message, believer, show_publicly or acknowledged_at';
    end if;

    -- Seat fields are set only by the confirm transition below.
    if not (new.status = 'confirmed' and old.status is distinct from 'confirmed') then
      if new.circle_id is distinct from old.circle_id
         or new.seat_number is distinct from old.seat_number
         or new.confirmed_at is distinct from old.confirmed_at
         or new.allotment_attested_at is distinct from old.allotment_attested_at then
        raise exception 'Seat number, confirmation and attestation are set only when confirming';
      end if;
    end if;

    if new.status is distinct from old.status then
      if old.status = 'confirmed' then
        raise exception 'A confirmed seat is final';
      end if;
      if not (
        (old.status = 'requested' and new.status in ('invited','declined'))
        or (old.status = 'invited' and new.status in ('declined','confirmed'))
      ) then
        raise exception 'Invalid seat request status transition';
      end if;

      if new.status = 'confirmed' then
        -- Checklist gate: allotment + certificates must be ticked.
        if not exists (
          select 1 from public.believer_circles bc
          where bc.id = new.circle_id
            and bc.checklist ? 'allotment'
            and bc.checklist ? 'certificates'
        ) then
          raise exception 'Confirm requires allotment and certificates checklist steps';
        end if;
        -- Per-seat attestation must be set.
        if new.allotment_attested_at is null then
          raise exception 'Confirm requires an allotment attestation';
        end if;
        -- Assign next free seat number.
        new.seat_number := (
          select coalesce(max(sr.seat_number), 0) + 1
          from public.seat_requests sr
          where sr.circle_id = new.circle_id and sr.status = 'confirmed'
        );
        new.confirmed_at := now();
        -- Reject if confirmed count would exceed seats_total.
        if (select seats_total from public.believer_circles where id = new.circle_id)
           <= (select count(*) from public.seat_requests
               where circle_id = new.circle_id and status = 'confirmed')
        then
          raise exception 'No seats left in this circle';
        end if;
      end if;
    end if;
    return new;
  end if;

  raise exception 'Not allowed to update this seat request';
end;
$$ language plpgsql security definer set search_path = public;

create trigger guard_seat_request_update_trigger
before update on public.seat_requests
for each row
execute procedure public.guard_seat_request_update();

create trigger set_seat_requests_updated_at
before update on public.seat_requests
for each row
execute procedure public.set_updated_at();

-- ------------------------------------------------------------------
-- 14. Public read function
-- ------------------------------------------------------------------
create or replace function public.circle_public_view(p_company_id uuid)
returns json
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_circle record;
  v_result json;
begin
  select bc.id, bc.status, bc.seats_total, bc.pool_percent, bc.min_seats,
         bc.perks, bc.founder_note
  into v_circle
  from public.believer_circles bc
  join public.companies c on c.id = bc.company_id
  where c.id = p_company_id
    and c.published = true
    and bc.status in ('open','closed')
  limit 1;

  if not found then
    return null;
  end if;

  select jsonb_build_object(
    'circle', jsonb_build_object(
      'id', v_circle.id,
      'status', v_circle.status,
      'seats_total', v_circle.seats_total,
      'pool_percent', v_circle.pool_percent,
      'min_seats', v_circle.min_seats,
      'perks', v_circle.perks,
      'founder_note', v_circle.founder_note
    ),
    'confirmed_count', (
      select count(*) from public.seat_requests sr
      where sr.circle_id = v_circle.id and sr.status = 'confirmed'
    ),
    'seats', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'seat_number', sr.seat_number,
        'display_name', case when sr.show_publicly then p.full_name else null end
      ) order by sr.seat_number), '[]'::jsonb)
      from public.seat_requests sr
      left join public.profiles p on p.id = sr.believer_id
      where sr.circle_id = v_circle.id and sr.status = 'confirmed'
    )
  )::text::json into v_result;

  return v_result;
end;
$$;

grant execute on function public.circle_public_view(uuid) to anon, authenticated;
