# Gig Board

A freelance gig marketplace. Posters describe work and set a budget, seekers
browse and apply directly, and the poster accepts one applicant to fill the
gig — no bidding wars, no middlemen.

**Live demo:** https://gigboardprodman.vercel.app

## Demo accounts

Login is required to post a gig or apply to one. Use these seeded accounts to
try both sides of the flow (password is the same for all three):

| Role   | Email                          | Password       |
| ------ | ------------------------------- | -------------- |
| Poster | `demo.poster@gigboard.test`     | `DemoPass123!` |
| Seeker | `demo.seeker@gigboard.test`     | `DemoPass123!` |
| Seeker | `demo.seeker2@gigboard.test`    | `DemoPass123!` |

## Features

- **Auth**: email/password sign up, log in, log out (Supabase Auth), with a
  hard poster/seeker role split enforced both in the UI and at the database
  level via row-level security.
- **CRUD**: create, read, update, and delete gig postings.
- **Business flow**: post a gig → seekers apply directly with a message → the
  owner reviews applicants and accepts one → the gig moves to "in progress"
  and the other applications are auto-rejected.
- **Dashboard**: real-time stats and charts (status breakdowns, monthly
  trends, category breakdowns) computed from live data, scoped to the
  logged-in user's own gigs or applications.
- Browse/search/filter gigs by category and budget, sorted by newest, budget,
  or fewest applicants.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, with Supabase for
authentication and the Postgres database, and `motion` for animation.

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
7. Optional — seed sample data (requires your anon key to allow sign-ups):
   ```
   node scripts/seed.mjs
   ```
   This creates the three demo accounts above plus a couple dozen sample gigs
   and applications so the board isn't empty.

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
