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

create policy "Posters can insert their own gigs"
  on gigs for insert
  with check (
    auth.uid() = owner_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'poster'
  );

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

create policy "Seekers can apply to gigs they don't own"
  on applications for insert
  with check (
    auth.uid() = applicant_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'seeker'
    and auth.uid() not in (select owner_id from gigs where gigs.id = applications.gig_id)
  );

create policy "Gig owners can update application status"
  on applications for update
  using (
    auth.uid() in (select owner_id from gigs where gigs.id = applications.gig_id)
  );

-- The policy above only restricts *which rows* an owner can update (by gig
-- ownership); it doesn't restrict *which columns* they can set. Without this
-- trigger, an owner could reassign applicant_id/gig_id on an application
-- belonging to one of their own gigs, fabricating a fake application/status
-- attributed to a real user who never applied.
create or replace function prevent_application_reassignment()
returns trigger as $$
begin
  if new.applicant_id is distinct from old.applicant_id
     or new.gig_id is distinct from old.gig_id then
    raise exception 'applicant_id and gig_id cannot be changed after an application is created';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger applications_prevent_reassignment
  before update on applications
  for each row
  execute function prevent_application_reassignment();
