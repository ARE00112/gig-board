import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateGig } from "@/lib/actions/gigs";
import { Card } from "@/app/components/ui/Card";
import { Field, TextAreaField } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";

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
      <h1 className="text-2xl font-semibold tracking-tight">Edit Gig</h1>
      <Card className="mt-6">
        <form
          action={updateGig.bind(null, gig.id)}
          className="flex flex-col gap-4"
        >
          <Field
            label="Title"
            type="text"
            name="title"
            required
            defaultValue={gig.title}
            autoComplete="off"
          />
          <TextAreaField
            label="Description"
            name="description"
            required
            rows={5}
            defaultValue={gig.description}
          />
          <Field
            label="Budget (USD)"
            type="number"
            name="budget"
            min={0}
            step="1"
            inputMode="numeric"
            defaultValue={gig.budget ?? ""}
            autoComplete="off"
          />
          <SubmitButton pendingText="Saving…" className="mt-1">
            Save Changes
          </SubmitButton>
        </form>
      </Card>
    </div>
  );
}
