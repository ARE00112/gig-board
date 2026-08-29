# Gig Board

A freelance gig board. Users post gigs, freelancers apply, and the poster
accepts one applicant to fill the gig.

## Features

- **Auth**: email/password sign up, log in, log out (Supabase Auth).
- **CRUD**: create, read, update, and delete gig postings.
- **Business flow**: post a gig → freelancers apply → the owner reviews
  applicants and accepts one → the gig moves to "in progress" and the other
  applications are auto-rejected.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, with Supabase for
authentication and the Postgres database.

## Setup

1. **Create a Supabase project** at [supabase.com](https://supabase.com) (free
   tier is enough).
2. In the Supabase dashboard, go to **Authentication → Providers → Email**
   and turn **off** "Confirm email" (for quick testing without an inbox — you
   can leave it on if you also handle the confirmation email flow).
3. In the Supabase dashboard SQL editor, run the contents of
   [`supabase/schema.sql`](./supabase/schema.sql) to create the `gigs` and
   `applications` tables and their row-level-security policies.
4. Copy `.env.local.example` to `.env.local` and fill in your project's URL
   and anon key (Project Settings → API):
   ```
   cp .env.local.example .env.local
   ```
5. Install dependencies and run the dev server:
   ```
   npm install
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000).

## Test flow

1. Sign up as user A, post a gig.
2. Sign up as user B (a different browser or an incognito window), open the
   gig, and apply.
3. Log back in as user A, open the gig, and accept user B's application —
   the gig status changes to "in progress".

## Project structure

- `app/` — pages (App Router)
- `lib/actions/` — server actions (auth, gig CRUD, applications)
- `lib/supabase/` — Supabase client helpers (browser + server)
- `proxy.ts` — refreshes the Supabase session cookie on each request
- `supabase/schema.sql` — database schema + RLS policies
