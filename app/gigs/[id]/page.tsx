import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { applyToGig, deleteGig, acceptApplication } from "@/lib/actions/gigs";
import { Card } from "@/app/components/ui/Card";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { TextAreaField } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { button } from "@/app/components/ui/button-styles";
import { formatCurrency, formatDate } from "@/lib/format";
import { categorize } from "@/lib/categorize";
import { GigHeroPanel } from "@/app/components/GigHeroPanel";
import { getRole } from "@/lib/role";

export default async function GigDetailPage(props: PageProps<"/gigs/[id]">) {
  const { id } = await props.params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: gig } = await supabase
    .from("gigs")
    .select("id, title, description, budget, status, owner_id, created_at")
    .eq("id", id)
    .single();

  if (!gig) notFound();

  const isOwner = user?.id === gig.owner_id;
  const role = getRole(user);

  const { data: applications } = isOwner
    ? await supabase
        .from("applications")
        .select("id, message, status, applicant_id, created_at")
        .eq("gig_id", gig.id)
        .order("created_at", { ascending: true })
    : { data: null };

  const { data: myApplication } =
    user && !isOwner
      ? await supabase
          .from("applications")
          .select("id, status")
          .eq("gig_id", gig.id)
          .eq("applicant_id", user.id)
          .maybeSingle()
      : { data: null };

  const category = categorize(gig.title, gig.description);

  const { count: pendingCount } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("gig_id", gig.id)
    .eq("status", "pending");

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2">
      <div className="lg:hidden">
        <GigHeroPanel
          gigId={gig.id}
          title={gig.title}
          category={category}
          budget={gig.budget}
          pendingCount={pendingCount ?? 0}
        />
      </div>
      <div>
      <Card>
        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-balance">
            {gig.title}
          </h1>
          <StatusBadge status={gig.status} />
        </div>
        <p className="mt-1 text-sm text-zinc-400">
          Posted {formatDate(gig.created_at)}
        </p>
        {gig.budget != null && (
          <p className="mt-3 font-medium tabular-nums">
            {formatCurrency(gig.budget)}
          </p>
        )}
        <p className="mt-4 whitespace-pre-wrap break-words text-zinc-700">
          {gig.description}
        </p>

        {isOwner && (
          <div className="mt-6 flex gap-2">
            <Link
              href={`/gigs/${gig.id}/edit`}
              className={button({ variant: "secondary", size: "sm" })}
            >
              Edit
            </Link>
            <form action={deleteGig.bind(null, gig.id)}>
              <SubmitButton
                variant="danger"
                size="sm"
                pendingText="Deleting…"
                confirmMessage="Delete this gig? This can't be undone."
              >
                Delete
              </SubmitButton>
            </form>
          </div>
        )}
      </Card>

      {isOwner ? (
        <div className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">Applicants</h2>
          {!applications || applications.length === 0 ? (
            <p className="mt-3 text-zinc-500">No applications yet.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {applications.map((app) => (
                <li key={app.id}>
                  <Card innerClassName="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium">
                        Applicant {app.applicant_id.slice(0, 8)}
                      </span>
                      <StatusBadge status={app.status} />
                    </div>
                    {app.message && (
                      <p className="mt-2 text-sm text-zinc-600 break-words">
                        {app.message}
                      </p>
                    )}
                    {gig.status === "open" && app.status === "pending" && (
                      <form
                        action={acceptApplication.bind(null, gig.id, app.id)}
                        className="mt-3"
                      >
                        <SubmitButton size="sm" pendingText="Accepting…">
                          Accept Applicant
                        </SubmitButton>
                      </form>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">Apply</h2>
          {!user ? (
            <p className="mt-3 text-zinc-500">
              <Link href="/login" className="font-medium text-zinc-900 underline">
                Log In
              </Link>{" "}
              as a job seeker to apply for this gig.
            </p>
          ) : role === "poster" ? (
            <p className="mt-3 text-zinc-500">
              Poster accounts can&#8217;t apply to gigs — sign up with a
              seeker account to apply for work.
            </p>
          ) : myApplication ? (
            <p className="mt-3 text-zinc-500">
              You applied to this gig. Status:{" "}
              <span className="font-medium text-zinc-900">
                {myApplication.status}
              </span>
            </p>
          ) : gig.status !== "open" ? (
            <p className="mt-3 text-zinc-500">This gig is no longer open.</p>
          ) : (
            <Card className="mt-4">
              <form
                action={applyToGig.bind(null, gig.id)}
                className="flex flex-col gap-3"
              >
                <TextAreaField
                  label="Message"
                  name="message"
                  required
                  rows={4}
                  placeholder="Tell the poster why you're a good fit…"
                />
                <SubmitButton
                  pendingText="Submitting…"
                  className="w-fit"
                >
                  Submit Application
                </SubmitButton>
              </form>
            </Card>
          )}
        </div>
      )}
      </div>

      <div className="hidden lg:sticky lg:top-24 lg:block">
        <GigHeroPanel
          gigId={gig.id}
          title={gig.title}
          category={category}
          budget={gig.budget}
          pendingCount={pendingCount ?? 0}
        />
      </div>
    </div>
  );
}
