import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: myGigs } = await supabase
    .from("gigs")
    .select("id, title, status, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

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
    <div className="flex flex-col gap-10">
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">My gigs</h1>
          <Link
            href="/gigs/new"
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700"
          >
            Post a gig
          </Link>
        </div>
        {!myGigs || myGigs.length === 0 ? (
          <p className="text-neutral-600">
            You haven&apos;t posted any gigs yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {myGigs.map((gig) => (
              <li key={gig.id}>
                <Link
                  href={`/gigs/${gig.id}`}
                  className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-neutral-400"
                >
                  <span className="font-medium">{gig.title}</span>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                    {gig.status.replace("_", " ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">My applications</h2>
        {!myApplications || myApplications.length === 0 ? (
          <p className="text-neutral-600">
            You haven&apos;t applied to any gigs yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {myApplications.map((app) => (
              <li key={app.id}>
                <Link
                  href={`/gigs/${app.gigs?.id}`}
                  className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-neutral-400"
                >
                  <span className="font-medium">{app.gigs?.title}</span>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                    {app.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
