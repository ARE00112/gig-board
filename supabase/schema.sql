-- Run this once in the Supabase SQL editor for your project.

create extension if not exists "pgcrypto";

create table if not exists gigs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null,
  budget numeric,
  status text not null default 'open' check (status in ('open','in_progress','completed')),
  created_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references gigs(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  message text,
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  unique (gig_id, applicant_id)
);

alter table gigs enable row level security;
alter table applications enable row level security;

create policy "Gigs are viewable by everyone"
  on gigs for select
  using (true);

create policy "Users can insert their own gigs"
  on gigs for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their own gigs"
  on gigs for update
  using (auth.uid() = owner_id);

create policy "Owners can delete their own gigs"
  on gigs for delete
  using (auth.uid() = owner_id);

create policy "Applicants and gig owners can view applications"
  on applications for select
  using (
    auth.uid() = applicant_id
    or auth.uid() in (select owner_id from gigs where gigs.id = applications.gig_id)
  );

create policy "Users can apply to gigs they don't own"
  on applications for insert
  with check (
    auth.uid() = applicant_id
    and auth.uid() not in (select owner_id from gigs where gigs.id = applications.gig_id)
  );

create policy "Gig owners can update application status"
  on applications for update
  using (
    auth.uid() in (select owner_id from gigs where gigs.id = applications.gig_id)
  );
