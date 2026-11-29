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
  product_status text check (product_status in ('prototype','beta','launched')),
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
