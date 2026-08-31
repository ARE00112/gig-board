import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/app/components/ui/Card";
import { button } from "@/app/components/ui/button-styles";
import { formatRoundedPlus } from "@/lib/format";
import { FadeUp, RevealListItem } from "@/app/components/motion/FadeUp";
import { IconPost, IconApply, IconHire, IconBrowse } from "@/app/components/icons";
import { getRole } from "@/lib/role";
import { buildQuery } from "@/lib/query";
import {
  CATEGORY_LABELS,
  CATEGORY_THEME,
  FILTERABLE_CATEGORIES,
  type JobCategory,
} from "@/lib/categorize";
import { HeroCollage } from "@/app/components/HeroCollage";
import { GigGallery } from "@/app/components/GigGallery";
import { GigPhotoCard } from "@/app/components/GigPhotoCard";
import { HeroParallax } from "@/app/components/HeroParallax";
import { HeroCursorGlow } from "@/app/components/HeroCursorGlow";
import { HowItWorksScroller } from "@/app/components/HowItWorksScroller";

const POSTER_STEPS = [
  {
    id: "post-step-post",
    icon: <IconPost className="h-8 w-8 text-[#A3C765]" />,
    title: "Post a Gig",
    body: "Describe the work, set a budget, and publish it in under a minute.",
    bullets: [
      "Set a title, description, and budget",
      "Published instantly to the board",
      "Edit or delete it anytime",
    ],
  },
  {
    id: "post-step-review",
    icon: <IconApply className="h-8 w-8 text-[#A3C765]" />,
    title: "Review Applicants",
    body: "Freelancers apply directly with a message — no bidding wars, no noise.",
    bullets: [
      "See every applicant's message in one place",
      "No bidding wars — just direct pitches",
      "Accept whenever you're ready",
    ],
  },
  {
    id: "post-step-hire",
    icon: <IconHire className="h-8 w-8 text-[#A3C765]" />,
    title: "Hire & Get It Done",
    body: "Accept the best fit and the gig moves to in progress automatically.",
    bullets: [
      "Gig status updates to in progress automatically",
      "Other applicants are marked accordingly",
      "Track everything from your dashboard",
    ],
  },
];

const SEEKER_STEPS = [
  {
    id: "seek-step-browse",
    icon: <IconBrowse className="h-8 w-8 text-[#A3C765]" />,
    title: "Browse Open Gigs",
    body: "Search and filter thousands of real gigs by category and budget.",
    bullets: [
      "Filter by category, budget, and keyword",
      "See real competition and applicant counts",
      "New gigs added constantly",
    ],
  },
  {
    id: "seek-step-apply",
    icon: <IconApply className="h-8 w-8 text-[#A3C765]" />,
    title: "Apply Directly",
    body: "Send a pitch message straight to the poster — no bidding wars, no fees.",
    bullets: [
      "Write a short message pitching your fit",
      "One application per gig, no spam",
      "Track every application from your dashboard",
    ],
  },
  {
    id: "seek-step-hire",
    icon: <IconHire className="h-8 w-8 text-[#A3C765]" />,
    title: "Get Hired",
    body: "The poster reviews applicants directly and accepts the best fit.",
    bullets: [
      "Poster reviews your message directly",
      "Get notified the moment you're accepted",
      "Start the work once you're hired",
    ],
  },
];

const STEP_GROUPS = [
  { key: "poster", label: "For Posters", steps: POSTER_STEPS },
  { key: "seeker", label: "For Seekers", steps: SEEKER_STEPS },
];

const SORTS = [
  { label: "Newest", value: "new" },
  { label: "Fewest Applicants", value: "applicants" },
  { label: "Highest Budget", value: "budget" },
];

function str(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : "";
}

// Places items into the grid so no two of the same category land directly
// beside each other OR directly above/below each other (checked against the
// widest layout, 3 columns) — otherwise same-category cards now share the
// same locally-hosted photo and look duplicated. Greedy placement: shuffles
// the pool, then for each slot picks the first remaining item that doesn't
// clash with its left or above neighbor, relaxing the constraint only if no
// such item is left (unavoidable once one category dominates the page).
function interleaveByCategory<T extends { category: string }>(items: T[], columns = 3): T[] {
  const pool = items
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);

  const result: T[] = [];
  while (pool.length > 0) {
    const position = result.length;
    const col = position % columns;
    const leftCategory = col > 0 ? result[position - 1].category : null;
    const aboveCategory = position >= columns ? result[position - columns].category : null;

    let index = pool.findIndex(
      (item) => item.category !== leftCategory && item.category !== aboveCategory,
    );
    if (index === -1) index = pool.findIndex((item) => item.category !== leftCategory);
    if (index === -1) index = 0;

    result.push(pool[index]);
    pool.splice(index, 1);
  }
  return result;
}

const PAGE_SIZE = 24;

export default async function HomePage(props: PageProps<"/">) {
  const sp = await props.searchParams;
  const qRaw = str(sp.q).trim();
  const q = qRaw.replace(/[,()]/g, " ").trim();
  const categoryFilter = str(sp.category);
  const maxBudgetStr = str(sp.maxBudget);
  const maxBudget = maxBudgetStr ? Number(maxBudgetStr) : null;
  const sort = str(sp.sort) || "new";
  const page = Math.max(1, Number(str(sp.page)) || 1);

  const supabase = await createClient();

  let listQuery = supabase
    .from("gigs")
    .select("id, title, description, budget, status, category, created_at", { count: "exact" });

  if (categoryFilter) listQuery = listQuery.eq("category", categoryFilter);
  if (maxBudget != null) listQuery = listQuery.lte("budget", maxBudget);
  if (q) listQuery = listQuery.or(`title.ilike.%${q}%,description.ilike.%${q}%`);

  listQuery =
    sort === "budget"
      ? listQuery.order("budget", { ascending: false, nullsFirst: false })
      : listQuery.order("created_at", { ascending: false });

  const from = (page - 1) * PAGE_SIZE;
  listQuery = listQuery.range(from, from + PAGE_SIZE - 1);

  const [
    { data: gigs, count: matchCount },
    { count: totalCountRaw },
    { count: openCountRaw },
    { data: applicationCountRaw },
    userResult,
    ...categoryCountResults
  ] = await Promise.all([
    listQuery,
    supabase.from("gigs").select("*", { count: "exact", head: true }),
    supabase.from("gigs").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.rpc("applications_count"),
    supabase.auth.getUser(),
    ...FILTERABLE_CATEGORIES.map((cat) =>
      supabase.from("gigs").select("*", { count: "exact", head: true }).eq("category", cat),
    ),
  ]);

  const totalCount = totalCountRaw ?? 0;
  const openCount = openCountRaw ?? 0;
  const applicationCount = applicationCountRaw ?? 0;

  const user = userResult.data.user;
  const role = getRole(user);

  const categoryCounts = new Map<JobCategory, number>();
  FILTERABLE_CATEGORIES.forEach((cat, i) => {
    categoryCounts.set(cat, categoryCountResults[i].count ?? 0);
  });

  const visibleGigs = gigs ?? [];
  const visibleGigIds = visibleGigs.map((gig) => gig.id);

  const { data: pendingApps } = visibleGigIds.length
    ? await supabase
        .from("applications")
        .select("gig_id")
        .eq("status", "pending")
        .in("gig_id", visibleGigIds)
    : { data: [] as { gig_id: string }[] };

  const pendingCountByGig = new Map<string, number>();
  for (const app of pendingApps ?? []) {
    pendingCountByGig.set(app.gig_id, (pendingCountByGig.get(app.gig_id) ?? 0) + 1);
  }

  if (sort === "applicants") {
    visibleGigs.sort(
      (a, b) => (pendingCountByGig.get(a.id) ?? 0) - (pendingCountByGig.get(b.id) ?? 0),
    );
  }

  const displayGigs = interleaveByCategory(visibleGigs);

  const activeCategories = FILTERABLE_CATEGORIES.filter(
    (category) => (categoryCounts.get(category) ?? 0) > 0,
  );

  const totalMatches = matchCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalMatches / PAGE_SIZE));

  const spotlightResults = await Promise.all(
    FILTERABLE_CATEGORIES.map((cat) =>
      supabase
        .from("gigs")
        .select("id, title, budget, created_at, category")
        .eq("category", cat)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ),
  );
  const spotlightGigs = spotlightResults
    .map((result) => result.data)
    .filter((gig): gig is NonNullable<typeof gig> => gig != null);
  const previewGigs = spotlightGigs.slice(0, 4);

  return (
    <div>
      <section className="relative left-1/2 right-1/2 -mx-[50vw] -mt-12 w-screen overflow-hidden bg-gradient-to-br from-ink via-ink to-ink-2 py-24 text-white sm:-mt-16 sm:py-36">
        <HeroCursorGlow />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <FadeUp className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <h1 className="text-pretty font-display text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="text-[#A3C765]">Real Gigs.</span>{" "}
              <span className="text-white">Real Freelancers.</span>
            </h1>
            <p className="mt-8 max-w-md text-lg text-white/70">
              Post work, review real applicants, and hire with confidence —
              no bidding wars, no middlemen, no noise.
            </p>

            {user ? (
              (role === "poster" || role === "seeker") && (
                <div className="mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
                  {role === "poster" ? (
                    <Link href="/gigs/new" className={button({ variant: "light" })}>
                      Post a Gig
                    </Link>
                  ) : (
                    <a href="#gigs" className={button({ variant: "light" })}>
                      Browse Open Gigs
                    </a>
                  )}
                </div>
              )
            ) : (
              <div className="mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link href="/signup?role=poster" className={button({ variant: "light" })}>
                  Hire a Freelancer
                </Link>
                <Link
                  href="/signup?role=seeker"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Earn Money Freelancing
                </Link>
              </div>
            )}
          </FadeUp>

          <FadeUp delay={0.15} className="mt-16 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/50 lg:justify-start">
            <span>
              <span className="font-mono font-semibold text-[#A3C765]">{formatRoundedPlus(totalCount)}</span> gigs posted
            </span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span>
              <span className="font-mono font-semibold text-[#A3C765]">{formatRoundedPlus(applicationCount)}</span> applications sent
            </span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span>{openCount} open right now</span>
          </FadeUp>
        </div>

        <div className="hidden lg:block">
          <HeroParallax>
            <HeroCollage gigs={previewGigs} />
          </HeroParallax>
        </div>
        </div>
        </div>
      </section>

      <div id="gigs" className="mt-10 scroll-mt-24">
        <form action="/" className="flex flex-col gap-1.5 rounded-xl bg-white p-1.5 shadow-[0_1px_2px_rgba(10,23,39,0.06)] ring-1 ring-border sm:flex-row">
          <input type="hidden" name="sort" value={sort === "new" ? "" : sort} />
          <input type="hidden" name="maxBudget" value={maxBudgetStr} />
          <input
            type="search"
            name="q"
            defaultValue={str(sp.q)}
            placeholder="Try “React developer” or “logo design”…"
            autoComplete="off"
            className="flex-1 rounded-lg px-4 py-3 text-sm text-ink outline-none placeholder:text-zinc-400"
          />
          <select
            name="category"
            defaultValue={categoryFilter}
            className="rounded-lg border-t border-line-soft bg-white px-4 py-3 text-sm text-fg-muted sm:border-t-0 sm:border-l"
          >
            <option value="">All Categories</option>
            {activeCategories.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <button type="submit" className={button({ size: "md", className: "sm:px-6" })}>
            Search Gigs
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm sm:justify-start">
          <span className="text-fg-muted">Hot right now</span>
          {activeCategories.slice(0, 5).map((category) => (
            <Link
              key={category}
              href={buildQuery(sp, { category, page: undefined })}
              className="rounded-full bg-canvas px-3 py-1 text-ink hover:bg-primary-tint"
            >
              {CATEGORY_LABELS[category]}
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <div className="mb-4 flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:text-left">
            <div>
              <h2 className="font-display text-lg font-bold">
                {totalMatches.toLocaleString("en-US")} {totalMatches === 1 ? "Gig" : "Gigs"} Found
              </h2>
              <p className="text-sm text-fg-muted">
                {q
                  ? `Results for "${qRaw}"`
                  : `Showing ${visibleGigs.length ? from + 1 : 0}–${from + visibleGigs.length} of ${totalMatches.toLocaleString("en-US")}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm sm:ml-auto sm:justify-start">
              <span className="text-fg-muted">Sort</span>
              {SORTS.map((option) => (
                <Link
                  key={option.value}
                  href={buildQuery(sp, {
                    sort: option.value === "new" ? undefined : option.value,
                    page: undefined,
                  })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    sort === option.value
                      ? "bg-ink text-white"
                      : "border border-border text-ink hover:bg-canvas"
                  }`}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {visibleGigs.length === 0 ? (
            <Card className="py-14 text-center">
              <h3 className="font-semibold">No gigs match these filters</h3>
              <p className="mt-1.5 text-sm text-fg-muted">
                Try widening your search or clearing a filter.
              </p>
              <Link href="/#gigs" className={button({ className: "mt-4" })}>
                Clear Filters
              </Link>
            </Card>
          ) : (
            <ul className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayGigs.map((gig, index) => {
                const category = gig.category as JobCategory;
                const pending = pendingCountByGig.get(gig.id) ?? 0;

                return (
                  <RevealListItem key={gig.id} index={index}>
                    <GigPhotoCard gig={gig} category={category} pending={pending} />
                  </RevealListItem>
                );
              })}
            </ul>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm sm:justify-between">
              {page > 1 ? (
                <Link
                  href={buildQuery(sp, { page: String(page - 1) })}
                  className={button({ variant: "secondary", size: "sm" })}
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="font-mono text-xs text-fg-muted">
                Page {page} of {totalPages.toLocaleString("en-US")}
              </span>
              {page < totalPages ? (
                <Link
                  href={buildQuery(sp, { page: String(page + 1) })}
                  className={button({ variant: "secondary", size: "sm" })}
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}
        </div>
      </div>

      <section className="mt-28">
        <h2 className="text-center font-display text-2xl font-bold tracking-tight sm:text-3xl">
          How It Works
        </h2>
        <div className="mt-6">
          <HowItWorksScroller groups={STEP_GROUPS} defaultGroupKey={role ?? "poster"} />
        </div>
      </section>

      <section className="mt-20">
        <h2 className="text-center font-display text-2xl font-bold tracking-tight sm:text-left">
          Browse by Category
        </h2>
        <p className="mt-1 text-center text-fg-muted sm:text-left">
          Live counts, updated as gigs are posted.
        </p>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
          {activeCategories.map((category) => {
            const theme = CATEGORY_THEME[category];
            return (
              <Link
                key={category}
                href={buildQuery(sp, { category, page: undefined })}
                className={`group flex w-56 flex-shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br p-5 ${theme.from} ${theme.to} transition-transform duration-300 hover:-translate-y-1`}
              >
                <span className={`font-mono text-xs font-semibold uppercase tracking-wide ${theme.text}`}>
                  {categoryCounts.get(category)} {categoryCounts.get(category) === 1 ? "gig" : "gigs"}
                </span>
                <div className="mt-8">
                  <h3 className="font-display text-lg font-bold text-ink">
                    {CATEGORY_LABELS[category]}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-ink/70 group-hover:text-ink">
                    Browse gigs
                    <svg viewBox="0 0 12 12" className="h-3 w-3 -rotate-90 fill-none stroke-current">
                      <path d="M2 4l4 4 4-4" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <GigGallery gigs={spotlightGigs} />

      <FadeUp>
        <section className="relative left-1/2 right-1/2 -mx-[50vw] -mb-12 w-screen bg-ink py-14 text-center text-white sm:-mb-16">
          <div className="mx-auto max-w-2xl px-4 sm:px-6">
            <h2 className="text-pretty font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {role === "poster"
                ? "Ready to Find Your Next Hire?"
                : role === "seeker"
                  ? "Ready to Find Your Next Gig?"
                  : "Ready to Get Started?"}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/60">
              {role === "poster"
                ? "Post a gig and start reviewing applicants today."
                : role === "seeker"
                  ? "Browse open gigs and apply to the ones that fit you best."
                  : "Join Gig Board as a poster or a seeker and get started in minutes."}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {role === "poster" ? (
                <Link href="/gigs/new" className={button({ variant: "light" })}>
                  Post a Gig
                </Link>
              ) : role === "seeker" ? (
                <a href="#gigs" className={button({ variant: "light" })}>
                  Browse Open Gigs
                </a>
              ) : (
                <Link href="/signup" className={button({ variant: "light" })}>
                  Sign Up Free
                </Link>
              )}
            </div>
          </div>
        </section>
      </FadeUp>
    </div>
  );
}
