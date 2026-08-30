import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createGig } from "@/lib/actions/gigs";
import { Card } from "@/app/components/ui/Card";
import { Field, TextAreaField } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { ErrorBanner } from "@/app/components/ui/ErrorBanner";
import { getRole } from "@/lib/role";

export default async function NewGigPage(props: PageProps<"/gigs/new">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (getRole(user) !== "poster") redirect("/");

  const { error } = await props.searchParams;
  const errorMessage = Array.isArray(error) ? error[0] : error;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold tracking-tight">Post a Gig</h1>
      <Card className="mt-6">
        {errorMessage && <ErrorBanner message={errorMessage} />}
        <form action={createGig} className="flex flex-col gap-4">
          <Field
            label="Title"
            type="text"
            name="title"
            required
            placeholder="e.g. Landing page redesign…"
            autoComplete="off"
          />
          <TextAreaField
            label="Description"
            name="description"
            required
            rows={5}
            placeholder="Describe the work, scope, and timeline…"
          />
          <Field
            label="Budget (USD)"
            type="number"
            name="budget"
            min={0}
            step="1"
            inputMode="numeric"
            placeholder="e.g. 500…"
            autoComplete="off"
          />
          <SubmitButton pendingText="Posting…" className="mt-1">
            Post Gig
          </SubmitButton>
        </form>
      </Card>
    </div>
  );
}
