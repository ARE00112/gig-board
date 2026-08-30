import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { InteractiveCard } from "@/app/components/ui/InteractiveCard";
import { Card } from "@/app/components/ui/Card";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { button } from "@/app/components/ui/button-styles";
import { formatCurrency, formatDate } from "@/lib/format";
import { FadeUp, RevealListItem } from "@/app/components/motion/FadeUp";
import { IconPost, IconApply, IconHire } from "@/app/components/icons";
import { getRole } from "@/lib/role";
import { buildQuery } from "@/lib/query";
import {
  categorize,
  CATEGORY_LABELS,
  CATEGORY_THEME,
  FILTERABLE_CATEGORIES,
  type JobCategory,
} from "@/lib/categorize";
import { HeroCollage } from "@/app/components/HeroCollage";
import { CategoryIcon } from "@/app/components/CategoryIcon";
import { GigGallery } from "@/app/components/GigGallery";

const STEPS = [
  {
    id: "step-post",
    icon: IconPost,
    title: "Post a Gig",
    body: "Describe the work, set a budget, and publish it in under a minute.",
    bullets: [
      "Set a title, description, and budget",
      "Published instantly to the board",
      "Edit or delete it anytime",
    ],
  },
  {
    id: "step-apply",
    icon: IconApply,
    title: "Review Applicants",
    body: "Freelancers apply directly with a message — no bidding wars, no noise.",
    bullets: [
      "See every applicant's message in one place",
      "No bidding wars — just direct pitches",
      "Accept whenever you're ready",
    ],
  },
  {
    id: "step-hire",
    icon: IconHire,
    title: "Hire & Get It Done",
    body: "Accept the best fit and the gig moves to in progress automatically.",
    bullets: [
      "Gig status updates to in progress automatically",
      "Other applicants are marked accordingly",
      "Track everything from your dashboard",
    ],
  },
];

const BUDGET_PRESETS = [
  { label: "Any Budget", value: "" },
  { label: "Under $250", value: "250" },
  { label: "Under $500", value: "500" },
  { label: "Under $1,000", value: "1000" },
  { label: "Under $2,000", value: "2000" },
];

const SORTS = [
  { label: "Newest", value: "new" },
  { label: "Fewest Applicants", value: "applicants" },
  { label: "Highest Budget", value: "budget" },
];

function str(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : "";
}

function CompetitionBars({ count }: { count: number }) {
  const filled = Math.min(6, count + 1);
  const color = count < 2 ? "bg-money" : count < 5 ? "bg-amber" : "bg-red-600";
  return (
    <div className="flex items-end gap-0.5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <span
          key={i}
          className={`w-1 rounded-sm ${i < filled ? color : "bg-border"}`}
          style={{ height: `${6 + i * 2}px` }}
        />
      ))}
    </div>
  );
}

export default async function HomePage(props: PageProps<"/">) {
  const sp = await props.searchParams;
  const q = str(sp.q).toLowerCase();
  const categoryFilter = str(sp.category);
  const maxBudgetStr = str(sp.maxBudget);
  const maxBudget = maxBudgetStr ? Number(maxBudgetStr) : null;
  const sort = str(sp.sort) || "new";

  const supabase = await createClient();

  const [{ data: gigs }, { data: pendingApps }, { count: applicationCount }, userResult] =
    await Promise.all([
      supabase
        .from("gigs")
        .select("id, title, description, budget, status, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("applications").select("gig_id").eq("status", "pending"),
      supabase.from("applications").select("*", { count: "exact", head: true }),
      supabase.auth.getUser(),
    ]);

  const user = userResult.data.user;
  const role = getRole(user);

  const pendingCountByGig = new Map<string, number>();
  for (const app of pendingApps ?? []) {
    pendingCountByGig.set(app.gig_id, (pendingCountByGig.get(app.gig_id) ?? 0) + 1);
  }

  const allGigs = gigs ?? [];
  const openCount = allGigs.filter((gig) => gig.status === "open").length;
  const totalCount = allGigs.length;

  const categoryCounts = new Map<JobCategory, number>();
  const categoryByGig = new Map<string, JobCategory>();
  for (const gig of allGigs) {
    const category = categorize(gig.title, gig.description);
    categoryByGig.set(gig.id, category);
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  }

  let visibleGigs = allGigs;
  if (categoryFilter) {
    visibleGigs = visibleGigs.filter((gig) => categoryByGig.get(gig.id) === categoryFilter);
  }
  if (maxBudget != null) {
    visibleGigs = visibleGigs.filter((gig) => gig.budget != null && gig.budget <= maxBudget);
  }
  if (q) {
    visibleGigs = visibleGigs.filter((gig) =>
      `${gig.title} ${gig.description}`.toLowerCase().includes(q),
    );
  }

  const sorters: Record<string, (a: (typeof allGigs)[number], b: (typeof allGigs)[number]) => number> = {
    new: (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    applicants: (a, b) => (pendingCountByGig.get(a.id) ?? 0) - (pendingCountByGig.get(b.id) ?? 0),
    budget: (a, b) => (b.budget ?? 0) - (a.budget ?? 0),
  };
  visibleGigs = [...visibleGigs].sort(sorters[sort] ?? sorters.new);

  const activeCategories = FILTERABLE_CATEGORIES.filter(
    (category) => (categoryCounts.get(category) ?? 0) > 0,
  );

  const seenCategories = new Set<JobCategory>();
  const spotlightGigs = allGigs
    .filter((gig) => {
      const category = categoryByGig.get(gig.id) ?? "general";
      if (seenCategories.has(category)) return false;
      seenCategories.add(category);
      return true;
    })
    .slice(0, 6)
    .map((gig) => ({
      id: gig.id,
      title: gig.title,
      budget: gig.budget,
      created_at: gig.created_at,
      category: categoryByGig.get(gig.id) ?? ("general" as JobCategory),
    }));
  const previewGigs = spotlightGigs.slice(0, 4);

  return (
    <div>
      <section className="relative left-1/2 right-1/2 -mx-[50vw] w-screen overflow-hidden bg-gradient-to-br from-ink via-ink to-ink-2 py-12 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/40 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <FadeUp>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8FB4FF] ring-1 ring-inset ring-primary/40">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {totalCount} Gigs Posted
            </span>
            <h1 className="mt-4 text-pretty font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-7xl">
              <span className="block text-[#5B8CFF]">Real Gigs.</span>
              <span className="block text-white">Real Freelancers.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/70">
              Post work, review real applicants, and hire with confidence —
              no bidding wars, no middlemen, no noise.
            </p>

            {user ? (
              (role === "poster" || role === "seeker") && (
                <div className="mt-6 flex flex-wrap gap-3">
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
              <div className="mt-6 flex flex-wrap gap-3">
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

            <form action="/" className="mt-6 flex flex-col gap-1.5 rounded-xl bg-white p-1.5 shadow-2xl sm:flex-row">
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
                className="rounded-lg border-t border-zinc-100 bg-white px-4 py-3 text-sm text-fg-muted sm:border-t-0 sm:border-l"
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

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-white/50">Hot right now</span>
              {activeCategories.slice(0, 5).map((category) => (
                <Link
                  key={category}
                  href={buildQuery(sp, { category })}
                  className="rounded-full bg-white/10 px-3 py-1 text-white/90 hover:bg-white/20"
                >
                  {CATEGORY_LABELS[category]}
                </Link>
              ))}
            </div>
          </FadeUp>

          <FadeUp delay={0.15} className="mt-10 flex flex-wrap gap-3">
            <div className="rounded-lg border border-white/15 px-5 py-3.5">
              <span className="block font-mono text-3xl font-bold text-[#5B8CFF]">{totalCount}</span>
              <span className="text-xs font-medium uppercase tracking-wide text-white/50">Gigs Posted</span>
            </div>
            <div className="rounded-lg border border-white/15 px-5 py-3.5">
              <span className="block font-mono text-3xl font-bold text-[#5B8CFF]">{applicationCount ?? 0}</span>
              <span className="text-xs font-medium uppercase tracking-wide text-white/50">Applications Sent</span>
            </div>
            <div className="flex items-center rounded-lg border border-white/15 px-5 py-3.5 text-sm text-white/70">
              {openCount} gigs are open right now — apply in minutes
            </div>
          </FadeUp>
        </div>

        <div className="relative hidden lg:block">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-4 -left-8 flex flex-col items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-white/20"
            style={{ writingMode: "vertical-rl" }}
          >
            <span>Post · Apply · Hire · Repeat</span>
          </div>
          <HeroCollage gigs={previewGigs} />
        </div>
        </div>
        </div>
      </section>

      <div id="gigs" className="mt-10 grid scroll-mt-24 gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <Card innerClassName="p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line-soft px-4 py-3.5">
              <h3 className="text-sm font-bold">Filters</h3>
              <Link href="/#gigs" className="text-xs font-semibold text-primary hover:underline">
                Clear All
              </Link>
            </div>

            <div className="border-b border-line-soft px-4 py-4">
              <h4 className="mb-3 font-mono text-[11px] uppercase tracking-wide text-fg-muted">
                Category
              </h4>
              <ul className="flex flex-col gap-1">
                <li>
                  <Link
                    href={buildQuery(sp, { category: undefined })}
                    className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm ${
                      !categoryFilter
                        ? "bg-primary-tint font-medium text-primary-600"
                        : "text-ink hover:bg-canvas"
                    }`}
                  >
                    All
                    <span className="font-mono text-xs text-fg-muted">{totalCount}</span>
                  </Link>
                </li>
                {activeCategories.map((category) => (
                  <li key={category}>
                    <Link
                      href={buildQuery(sp, { category })}
                      className={`flex items-center justify-between rounded-md px-2 py-1.5 text-sm ${
                        categoryFilter === category
                          ? "bg-primary-tint font-medium text-primary-600"
                          : "text-ink hover:bg-canvas"
                      }`}
                    >
                      {CATEGORY_LABELS[category]}
                      <span className="font-mono text-xs text-fg-muted">
                        {categoryCounts.get(category)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-4 py-4">
              <h4 className="mb-3 font-mono text-[11px] uppercase tracking-wide text-fg-muted">
                Budget
              </h4>
              <ul className="flex flex-col gap-1">
                {BUDGET_PRESETS.map((preset) => (
                  <li key={preset.label}>
                    <Link
                      href={buildQuery(sp, { maxBudget: preset.value || undefined })}
                      className={`block rounded-md px-2 py-1.5 text-sm ${
                        maxBudgetStr === preset.value
                          ? "bg-primary-tint font-medium text-primary-600"
                          : "text-ink hover:bg-canvas"
                      }`}
                    >
                      {preset.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">
                {visibleGigs.length} {visibleGigs.length === 1 ? "Gig" : "Gigs"} Found
              </h2>
              <p className="text-sm text-fg-muted">
                {q ? `Results for "${str(sp.q)}"` : "Browse all gigs, open and completed"}
              </p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
              <span className="text-fg-muted">Sort</span>
              {SORTS.map((option) => (
                <Link
                  key={option.value}
                  href={buildQuery(sp, {
                    sort: option.value === "new" ? undefined : option.value,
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
            <ul className="flex flex-col gap-3">
              {visibleGigs.map((gig, index) => {
                const category = categoryByGig.get(gig.id) ?? "general";
                const pending = pendingCountByGig.get(gig.id) ?? 0;
                const level =
                  pending < 2
                    ? { label: "Low Competition", color: "text-money" }
                    : pending < 5
                      ? { label: "Moderate Competition", color: "text-amber" }
                      : { label: "High Competition", color: "text-red-600" };

                return (
                  <RevealListItem key={gig.id} index={index}>
                    <Link href={`/gigs/${gig.id}`} className="block">
                      <InteractiveCard>
                        <div className="flex items-start gap-4">
                          <CategoryIcon category={category} className="h-14 w-14 flex-shrink-0" />

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-base font-bold">
                              {gig.title}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
                              <span>{CATEGORY_LABELS[category]}</span>
                              <span className="h-1 w-1 rounded-full bg-dot" />
                              <span>{formatDate(gig.created_at)}</span>
                              <StatusBadge status={gig.status} />
                            </div>
                            <p className="mt-2 line-clamp-2 text-sm text-fg-body">
                              {gig.description}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-dashed border-border pt-3">
                              <CompetitionBars count={pending} />
                              <span className={`font-mono text-xs ${level.color}`}>
                                {level.label}
                              </span>
                              <span className="font-mono text-xs text-fg-muted">
                                · {pending} applicant{pending === 1 ? "" : "s"}
                              </span>
                            </div>
                          </div>

                          {gig.budget != null && (
                            <div className="flex-shrink-0 text-right">
                              <p className="font-mono text-lg font-semibold">
                                {formatCurrency(gig.budget)}
                              </p>
                              <p className="text-[11px] text-fg-muted">fixed price</p>
                            </div>
                          )}
                        </div>
                      </InteractiveCard>
                    </Link>
                  </RevealListItem>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <section className="explorer mt-28">
        <h2 className="text-center font-display text-2xl font-bold tracking-tight sm:text-3xl">
          How It Works
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-[220px_1fr] lg:items-start">
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {STEPS.map((step, index) => (
              <a
                key={step.id}
                href={`#${step.id}`}
                data-tab={step.id}
                className="tab-link flex flex-shrink-0 items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-fg-muted transition-colors hover:bg-canvas"
              >
                <span className="font-mono text-xs text-fg-muted">0{index + 1}</span>
                {step.title}
              </a>
            ))}
          </div>

          <div className="tab-panels relative">
            {STEPS.map((step) => (
              <div key={step.id} id={step.id} className="tab-panel">
                <Card>
                  <step.icon className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-fg-muted">{step.body}</p>
                  <ul className="mt-4 flex flex-col gap-2">
                    {step.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2 text-sm text-fg-body">
                        <svg viewBox="0 0 12 12" className="mt-1 h-3 w-3 flex-shrink-0 text-money">
                          <path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-20">
        <h2 className="font-display text-2xl font-bold tracking-tight">Browse by Category</h2>
        <p className="mt-1 text-fg-muted">Live counts, updated as gigs are posted.</p>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
          {activeCategories.map((category) => {
            const theme = CATEGORY_THEME[category];
            return (
              <Link
                key={category}
                href={buildQuery(sp, { category })}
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
        <section className="relative left-1/2 right-1/2 mt-28 -mx-[50vw] w-screen bg-ink py-14 text-center text-white">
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
