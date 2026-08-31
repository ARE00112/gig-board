import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/app/components/ui/Card";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { button } from "@/app/components/ui/button-styles";
import { getRole } from "@/lib/role";
import { formatCurrency } from "@/lib/format";
import { CATEGORY_LABELS, type JobCategory } from "@/lib/categorize";
import { StatTile, DonutChart, BarList, TrendBars, ChartCard } from "@/app/components/dashboard/Charts";

function monthBuckets(dates: string[], months = 6) {
  const now = new Date();
  const buckets: { label: string; value: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ label: d.toLocaleString("en-US", { month: "short" }), value: 0 });
  }
  for (const iso of dates) {
    const d = new Date(iso);
    const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
    if (monthsAgo >= 0 && monthsAgo < months) {
      buckets[months - 1 - monthsAgo].value += 1;
    }
  }
  return buckets;
}

function topEntries<T extends string>(counts: Map<T, number>, labels: Record<T, string>, take = 6) {
  return Array.from(counts.entries())
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, take)
    .map(([key, value]) => ({ label: labels[key], value }));
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = getRole(user);

  if (role === "poster") {
    const { data: myGigsRaw } = await supabase
      .from("gigs")
      .select("id, title, status, budget, category, created_at")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });
    const myGigs = myGigsRaw ?? [];

    const gigIds = myGigs.map((g) => g.id);
    const { data: applicationsRaw } =
      gigIds.length > 0
        ? await supabase.from("applications").select("id, status, gig_id").in("gig_id", gigIds)
        : { data: [] as { id: string; status: string; gig_id: string }[] };
    const applications = applicationsRaw ?? [];

    const totalGigs = myGigs.length;
    const statusCounts = new Map<string, number>();
    const categoryCounts = new Map<JobCategory, number>();
    let totalBudget = 0;
    for (const gig of myGigs) {
      statusCounts.set(gig.status, (statusCounts.get(gig.status) ?? 0) + 1);
      categoryCounts.set(
        gig.category as JobCategory,
        (categoryCounts.get(gig.category as JobCategory) ?? 0) + 1,
      );
      totalBudget += gig.budget ?? 0;
    }

    const appStatusCounts = new Map<string, number>();
    const applicantsByGig = new Map<string, number>();
    for (const app of applications) {
      appStatusCounts.set(app.status, (appStatusCounts.get(app.status) ?? 0) + 1);
      applicantsByGig.set(app.gig_id, (applicantsByGig.get(app.gig_id) ?? 0) + 1);
    }

    const topGigsByApplicants = myGigs
      .map((g) => ({ label: g.title, value: applicantsByGig.get(g.id) ?? 0 }))
      .filter((g) => g.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const trend = monthBuckets(myGigs.map((g) => g.created_at));

    return (
      <div>
        <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <h1 className="text-xl font-semibold tracking-tight">My Gigs</h1>
          <Link href="/gigs/new" className={button({ size: "sm" })}>
            Post a Gig
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatTile value={totalGigs.toLocaleString("en-US")} label="Gigs Posted" accent />
          <StatTile value={(statusCounts.get("open") ?? 0).toLocaleString("en-US")} label="Open Right Now" />
          <StatTile value={applications.length.toLocaleString("en-US")} label="Applications Received" />
          <StatTile value={formatCurrency(totalBudget)} label="Total Value Posted" />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <ChartCard title="Gig Status">
            <DonutChart
              centerValue={totalGigs.toLocaleString("en-US")}
              centerLabel="Total"
              segments={[
                { label: "Open", value: statusCounts.get("open") ?? 0, color: "var(--color-money)" },
                { label: "In Progress", value: statusCounts.get("in_progress") ?? 0, color: "var(--color-amber)" },
                { label: "Completed", value: statusCounts.get("completed") ?? 0, color: "var(--color-fg-muted)" },
              ]}
            />
          </ChartCard>

          <ChartCard title="Applicant Status">
            <DonutChart
              centerValue={applications.length.toLocaleString("en-US")}
              centerLabel="Total"
              segments={[
                { label: "Pending", value: appStatusCounts.get("pending") ?? 0, color: "var(--color-fg-muted)" },
                { label: "Accepted", value: appStatusCounts.get("accepted") ?? 0, color: "var(--color-money)" },
                { label: "Rejected", value: appStatusCounts.get("rejected") ?? 0, color: "#dc2626" },
              ]}
            />
          </ChartCard>

          <ChartCard title="Gigs Posted, Last 6 Months">
            <TrendBars points={trend} />
          </ChartCard>

          <ChartCard title="Gigs by Category">
            {categoryCounts.size > 0 ? (
              <BarList items={topEntries(categoryCounts, CATEGORY_LABELS)} />
            ) : (
              <p className="text-sm text-fg-muted">No gigs posted yet.</p>
            )}
          </ChartCard>

          {topGigsByApplicants.length > 0 && (
            <ChartCard title="Most Applied-To Gigs">
              <BarList items={topGigsByApplicants} />
            </ChartCard>
          )}
        </div>

        <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-fg-muted">
          All Gigs
        </h2>
        {myGigs.length === 0 ? (
          <Card>
            <p className="text-zinc-500">You haven&#8217;t posted any gigs yet.</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {myGigs.map((gig) => (
              <li key={gig.id}>
                <Link href={`/gigs/${gig.id}`} className="group block">
                  <Card innerClassName="flex items-center justify-between gap-3 p-5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-0.5 group-hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_40px_-16px_rgba(0,0,0,0.18)]">
                    <span className="min-w-0 truncate font-medium">{gig.title}</span>
                    <div className="flex flex-shrink-0 items-center gap-3">
                      <span className="font-mono text-xs text-fg-muted">
                        {applicantsByGig.get(gig.id) ?? 0} applicant
                        {(applicantsByGig.get(gig.id) ?? 0) === 1 ? "" : "s"}
                      </span>
                      <StatusBadge status={gig.status} />
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  type MyApplication = {
    id: string;
    status: string;
    created_at: string;
    gigs: { id: string; title: string; status: string; budget: number | null; category: string } | null;
  };

  const { data: myApplicationsRaw } = (await supabase
    .from("applications")
    .select("id, status, created_at, gigs (id, title, status, budget, category)")
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false })) as { data: MyApplication[] | null };
  const myApplications = myApplicationsRaw ?? [];

  const totalApplications = myApplications.length;
  const statusCounts = new Map<string, number>();
  const categoryCounts = new Map<JobCategory, number>();
  for (const app of myApplications) {
    statusCounts.set(app.status, (statusCounts.get(app.status) ?? 0) + 1);
    if (app.gigs?.category) {
      const category = app.gigs.category as JobCategory;
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }
  }
  const accepted = statusCounts.get("accepted") ?? 0;
  const acceptanceRate = totalApplications > 0 ? Math.round((accepted / totalApplications) * 100) : 0;
  const trend = monthBuckets(myApplications.map((a) => a.created_at));

  return (
    <div>
      <h1 className="mb-6 text-center text-xl font-semibold tracking-tight sm:text-left">My Applications</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile value={totalApplications.toLocaleString("en-US")} label="Applications Sent" accent />
        <StatTile value={(statusCounts.get("pending") ?? 0).toLocaleString("en-US")} label="Pending" />
        <StatTile value={accepted.toLocaleString("en-US")} label="Accepted" />
        <StatTile value={`${acceptanceRate}%`} label="Acceptance Rate" />
      </div>

      {totalApplications > 0 && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <ChartCard title="Application Status">
            <DonutChart
              centerValue={totalApplications.toLocaleString("en-US")}
              centerLabel="Total"
              segments={[
                { label: "Pending", value: statusCounts.get("pending") ?? 0, color: "var(--color-fg-muted)" },
                { label: "Accepted", value: statusCounts.get("accepted") ?? 0, color: "var(--color-money)" },
                { label: "Rejected", value: statusCounts.get("rejected") ?? 0, color: "#dc2626" },
              ]}
            />
          </ChartCard>

          <ChartCard title="Applications Sent, Last 6 Months">
            <TrendBars points={trend} />
          </ChartCard>

          {categoryCounts.size > 0 && (
            <ChartCard title="Categories Applied To">
              <BarList items={topEntries(categoryCounts, CATEGORY_LABELS)} />
            </ChartCard>
          )}
        </div>
      )}

      <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-fg-muted">
        All Applications
      </h2>
      {myApplications.length === 0 ? (
        <Card>
          <p className="text-zinc-500">You haven&#8217;t applied to any gigs yet.</p>
          <Link href="/#gigs" className={button({ className: "mt-4" })}>
            Browse Open Gigs
          </Link>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {myApplications.map((app) => (
            <li key={app.id}>
              <Link href={`/gigs/${app.gigs?.id}`} className="group block">
                <Card innerClassName="flex items-center justify-between gap-3 p-5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-0.5 group-hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_40px_-16px_rgba(0,0,0,0.18)]">
                  <span className="min-w-0 truncate font-medium">{app.gigs?.title}</span>
                  <StatusBadge status={app.status} />
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
