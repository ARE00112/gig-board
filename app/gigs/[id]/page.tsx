import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { applyToGig, deleteGig, acceptApplication } from "@/lib/actions/gigs";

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

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{gig.title}</h1>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              gig.status === "open"
                ? "bg-green-100 text-green-800"
                : gig.status === "in_progress"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-neutral-100 text-neutral-600"
            }`}
          >
            {gig.status.replace("_", " ")}
          </span>
        </div>
        {gig.budget != null && (
          <p className="mt-2 font-medium">${gig.budget}</p>
        )}
        <p className="mt-4 whitespace-pre-wrap text-neutral-700">
          {gig.description}
        </p>

        {isOwner && (
          <div className="mt-6 flex gap-2">
            <Link
              href={`/gigs/${gig.id}/edit`}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-50"
            >
              Edit
            </Link>
            <form action={deleteGig.bind(null, gig.id)}>
              <button
                type="submit"
                className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </form>
          </div>
        )}
      </div>

      {isOwner ? (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Applicants</h2>
          {!applications || applications.length === 0 ? (
            <p className="text-neutral-600">No applications yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {applications.map((app) => (
                <li
                  key={app.id}
                  className="rounded-lg border border-neutral-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Applicant {app.applicant_id.slice(0, 8)}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                      {app.status}
                    </span>
                  </div>
                  {app.message && (
                    <p className="mt-2 text-sm text-neutral-700">
                      {app.message}
                    </p>
                  )}
                  {gig.status === "open" && app.status === "pending" && (
                    <form
                      action={acceptApplication.bind(null, gig.id, app.id)}
                      className="mt-3"
                    >
                      <button
                        type="submit"
                        className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700"
                      >
                        Accept applicant
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Apply</h2>
          {!user ? (
            <p className="text-neutral-600">
              <Link href="/login" className="underline">
                Log in
              </Link>{" "}
              to apply for this gig.
            </p>
          ) : myApplication ? (
            <p className="text-neutral-600">
              You applied to this gig. Status:{" "}
              <span className="font-medium">{myApplication.status}</span>
            </p>
          ) : gig.status !== "open" ? (
            <p className="text-neutral-600">This gig is no longer open.</p>
          ) : (
            <form
              action={applyToGig.bind(null, gig.id)}
              className="flex flex-col gap-3"
            >
              <textarea
                name="message"
                required
                rows={4}
                placeholder="Tell the poster why you're a good fit"
                className="rounded-md border border-neutral-300 px-3 py-2"
              />
              <button
                type="submit"
                className="w-fit rounded-md bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-700"
              >
                Apply
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
