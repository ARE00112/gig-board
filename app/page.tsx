import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: gigs } = await supabase
    .from("gigs")
    .select("id, title, description, budget, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Browse gigs</h1>
      {!gigs || gigs.length === 0 ? (
        <p className="text-neutral-600">No gigs posted yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {gigs.map((gig) => (
            <li key={gig.id}>
              <Link
                href={`/gigs/${gig.id}`}
                className="block rounded-lg border border-neutral-200 bg-white p-4 hover:border-neutral-400"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-medium">{gig.title}</h2>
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
                <p className="mt-1 line-clamp-2 text-sm text-neutral-600">
                  {gig.description}
                </p>
                {gig.budget != null && (
                  <p className="mt-2 text-sm font-medium">${gig.budget}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
