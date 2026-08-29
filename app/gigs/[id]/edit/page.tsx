import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateGig } from "@/lib/actions/gigs";

export default async function EditGigPage(props: PageProps<"/gigs/[id]/edit">) {
  const { id } = await props.params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: gig } = await supabase
    .from("gigs")
    .select("id, title, description, budget, owner_id")
    .eq("id", id)
    .single();

  if (!gig) notFound();
  if (gig.owner_id !== user.id) redirect(`/gigs/${gig.id}`);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-2xl font-semibold">Edit gig</h1>
      <form action={updateGig.bind(null, gig.id)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Title
          <input
            type="text"
            name="title"
            required
            defaultValue={gig.title}
            className="rounded-md border border-neutral-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Description
          <textarea
            name="description"
            required
            rows={5}
            defaultValue={gig.description}
            className="rounded-md border border-neutral-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Budget (USD)
          <input
            type="number"
            name="budget"
            min={0}
            step="1"
            defaultValue={gig.budget ?? ""}
            className="rounded-md border border-neutral-300 px-3 py-2"
          />
        </label>
        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-700"
        >
          Save changes
        </button>
      </form>
    </div>
  );
}
