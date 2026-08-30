import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/app/components/ui/Card";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { button } from "@/app/components/ui/button-styles";
import { getRole } from "@/lib/role";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = getRole(user);

  if (role === "poster") {
    const { data: myGigs } = await supabase
      .from("gigs")
      .select("id, title, status, created_at")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

    return (
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold tracking-tight">My Gigs</h1>
          <Link href="/gigs/new" className={button({ size: "sm" })}>
            Post a Gig
          </Link>
        </div>
        {!myGigs || myGigs.length === 0 ? (
          <Card>
            <p className="text-zinc-500">
              You haven&#8217;t posted any gigs yet.
            </p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {myGigs.map((gig) => (
              <li key={gig.id}>
                <Link href={`/gigs/${gig.id}`} className="group block">
                  <Card innerClassName="flex items-center justify-between gap-3 p-5 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-0.5 group-hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_40px_-16px_rgba(0,0,0,0.18)]">
                    <span className="min-w-0 truncate font-medium">
                      {gig.title}
                    </span>
                    <StatusBadge status={gig.status} />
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
    gigs: { id: string; title: string; status: string } | null;
  };

  const { data: myApplications } = (await supabase
    .from("applications")
    .select("id, status, created_at, gigs (id, title, status)")
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false })) as { data: MyApplication[] | null };

  return (
    <div>
      <h1 className="mb-5 text-xl font-semibold tracking-tight">
        My Applications
      </h1>
      {!myApplications || myApplications.length === 0 ? (
        <Card>
          <p className="text-zinc-500">
            You haven&#8217;t applied to any gigs yet.
          </p>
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
                  <span className="min-w-0 truncate font-medium">
                    {app.gigs?.title}
                  </span>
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
