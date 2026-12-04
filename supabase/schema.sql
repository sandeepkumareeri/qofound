-- Qofound database schema
-- Run this in your Supabase project SQL editor.
-- See .env.example for the credentials you need.

-- ------------------------------------------------------------------
-- 1. Profiles (extends Supabase Auth users)
-- ------------------------------------------------------------------
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  role text check (role in ('founder', 'believer', 'admin')) default 'believer',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

-- Emails are private: other users (and anonymous visitors) can only read
-- non-sensitive columns. The service role (server-side) can still read email.
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, role, created_at) on public.profiles to anon, authenticated;

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- No client-side INSERT policy: profiles are created by the
-- on_auth_user_created trigger below (security definer), so a user can
-- never choose their own role (e.g. admin) at sign-up.

-- Role changes are restricted: only admins (or trusted contexts with no
-- end-user session, such as the SQL editor / service role) may change `role`.
create or replace function public.protect_profile_role()
returns trigger as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not exists (
       select 1 from public.profiles
       where id = auth.uid() and role = 'admin'
     ) then
    raise exception 'Only admins can change a profile role';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger protect_profile_role_trigger
before update on public.profiles
for each row
execute procedure public.protect_profile_role();

-- Create the profile automatically on sign-up. Only 'founder' and
-- 'believer' can be requested; everything else falls back to 'believer'.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    case when requested_role in ('founder', 'believer')
         then requested_role else 'believer' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- ------------------------------------------------------------------
-- 2. Companies (Company Passport core)
-- ------------------------------------------------------------------
create table public.companies (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null,
  one_line text,
  description text,
  industry text,
  country text,
  city text,
  stage text check (stage in ('idea','building','beta','launched','growing')),
  product_status text check (product_status in ('prototype','mvp','beta','launched')),
  website text,
  logo_url text,
  founded_year integer,
  founder_id uuid references public.profiles(id) on delete set null,
  team jsonb default '[]'::jsonb,
  problem text,
  solution text,
  product text,
  market text,
  business_model text,
  funding_history_declaration text default 'No external equity investment has been received.',
  first_believer_round boolean default false,
  first_believer_round_details text,
  roadmap jsonb default '[]'::jsonb,
  is_pilot boolean default false,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.companies enable row level security;

-- Anyone can read published company passports.
create policy "Published companies are public"
  on public.companies for select
  using (published = true);

-- Founders can insert companies they will own.
create policy "Founders can create companies"
  on public.companies for insert
  with check (auth.uid() = founder_id);

-- Founders can view their own companies (including unpublished drafts).
create policy "Founders can view their own companies"
  on public.companies for select
  using (auth.uid() = founder_id);

-- Founders can update their own companies.
create policy "Founders can update their own companies"
  on public.companies for update
  using (auth.uid() = founder_id);

-- ------------------------------------------------------------------
-- 3. Company members (team)
-- ------------------------------------------------------------------
create table public.company_members (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  role text default 'member',
  created_at timestamptz default now(),
  unique (company_id, profile_id)
);

alter table public.company_members enable row level security;

create policy "Company members are public for published companies"
  on public.company_members for select
  using (
    exists (
      select 1 from public.companies
      where id = company_id and published = true
    )
  );

create policy "Company founders manage members"
  on public.company_members for all
  using (
    exists (
      select 1 from public.companies
      where id = company_id and founder_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- 4. Milestones (progress)
-- ------------------------------------------------------------------
create table public.milestones (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  title text not null,
  description text,
  date date,
  status text check (status in ('planned','achieved')) default 'planned',
  evidence_links jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table public.milestones enable row level security;

create policy "Milestones of published companies are public"
  on public.milestones for select
  using (
    exists (
      select 1 from public.companies
      where id = company_id and published = true
    )
  );

create policy "Company founders manage milestones"
  on public.milestones for all
  using (
    exists (
      select 1 from public.companies
      where id = company_id and founder_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- 5. Evidence (supporting documents)
-- ------------------------------------------------------------------
create table public.evidence (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  title text not null,
  description text,
  file_url text,
  file_type text,
  label text check (label in ('founder_submitted','reviewed','independently_verified')) default 'founder_submitted',
  uploaded_by uuid references public.profiles(id) on delete set null,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz default now()
);

alter table public.evidence enable row level security;

create policy "Evidence of published companies is public"
  on public.evidence for select
  using (
    exists (
      select 1 from public.companies
      where id = company_id and published = true
    )
  );

create policy "Company founders manage evidence"
  on public.evidence for all
  using (
    exists (
      select 1 from public.companies
      where id = company_id and founder_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- 6. Company updates (news feed)
-- ------------------------------------------------------------------
create table public.company_updates (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references public.companies(id) on delete cascade not null,
  title text not null,
  body text,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.company_updates enable row level security;

create policy "Published company updates are public"
  on public.company_updates for select
  using (
    published_at is not null
    and exists (
      select 1 from public.companies
      where id = company_id and published = true
    )
  );

create policy "Company founders manage updates"
  on public.company_updates for all
  using (
    exists (
      select 1 from public.companies
      where id = company_id and founder_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- 7. Follows & watchlists (believer side)
-- ------------------------------------------------------------------
create table public.follows (
  id uuid default gen_random_uuid() primary key,
  believer_id uuid references public.profiles(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique (believer_id, company_id)
);

alter table public.follows enable row level security;

create policy "Follows are public"
  on public.follows for select using (true);

create policy "Authenticated users manage their own follows"
  on public.follows for all
  using (auth.uid() = believer_id)
  with check (auth.uid() = believer_id);

create table public.watchlists (
  id uuid default gen_random_uuid() primary key,
  believer_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  created_at timestamptz default now()
);

alter table public.watchlists enable row level security;

create policy "Watchlists are public"
  on public.watchlists for select using (true);

create policy "Authenticated users manage their own watchlists"
  on public.watchlists for all
  using (auth.uid() = believer_id)
  with check (auth.uid() = believer_id);

create table public.watchlist_items (
  id uuid default gen_random_uuid() primary key,
  watchlist_id uuid references public.watchlists(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique (watchlist_id, company_id)
);

alter table public.watchlist_items enable row level security;

create policy "Watchlist items are public"
  on public.watchlist_items for select using (true);

create policy "Authenticated users manage their own watchlist items"
  on public.watchlist_items for all
  using (
    exists (
      select 1 from public.watchlists
      where id = watchlist_id and believer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.watchlists
      where id = watchlist_id and believer_id = auth.uid()
    )
  );

-- ------------------------------------------------------------------
-- 8. Audit log
-- ------------------------------------------------------------------
create table public.audit_log (
  id uuid default gen_random_uuid() primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.audit_log enable row level security;

create policy "Audit log is append-only for authenticated users"
  on public.audit_log for insert
  with check (auth.uid() = actor_id or actor_id is null);

create policy "Admins can read the audit log"
  on public.audit_log for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ------------------------------------------------------------------
-- 9. Storage: private evidence bucket (signed URLs for downloads)
-- ------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('evidence', 'evidence', false)
on conflict (id) do nothing;

-- Intentionally NO policies on storage.objects for this bucket: with RLS on
-- and no policy, anon/authenticated clients cannot read, upload or delete.
-- All access goes through server actions using the service-role key, after
-- an ownership check (see src/lib/actions/evidence.ts).

-- Evidence labels: only admins may set 'reviewed' or 'independently_verified'.
-- Founders manage evidence via RLS, so this must be enforced in the database.
create or replace function public.protect_evidence_label()
returns trigger as $$
begin
  if auth.uid() is not null
     and not exists (
       select 1 from public.profiles
       where id = auth.uid() and role = 'admin'
     ) then
    if tg_op = 'INSERT' then
      new.label := 'founder_submitted';
      new.verified_by := null;
      new.verified_at := null;
    elsif new.label is distinct from old.label
       or new.verified_by is distinct from old.verified_by
       or new.verified_at is distinct from old.verified_at then
      raise exception 'Only admins can change an evidence label';
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger protect_evidence_label_trigger
before insert or update on public.evidence
for each row
execute procedure public.protect_evidence_label();

-- ------------------------------------------------------------------
-- 10. Updated-at trigger for companies
-- ------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_companies_updated_at
before update on public.companies
for each row
execute procedure public.set_updated_at();
-- ------------------------------------------------------------------
-- 11. Believer circles (Circle of 10) — migration 20261130_believer_circles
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
