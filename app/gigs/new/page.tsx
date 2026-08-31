import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createGig } from "@/lib/actions/gigs";
import { Card } from "@/app/components/ui/Card";
import { Field, TextAreaField } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { ErrorBanner } from "@/app/components/ui/ErrorBanner";
import { getRole } from "@/lib/role";
import { AuthHero } from "@/app/components/AuthHero";
import { formatRoundedPlus } from "@/lib/format";

export default async function NewGigPage(props: PageProps<"/gigs/new">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (getRole(user) !== "poster") redirect("/");

  const { error } = await props.searchParams;
  const errorMessage = Array.isArray(error) ? error[0] : error;

  const [{ count: totalCountRaw }, { count: openCountRaw }] = await Promise.all([
    supabase.from("gigs").select("*", { count: "exact", head: true }),
    supabase.from("gigs").select("*", { count: "exact", head: true }).eq("status", "open"),
  ]);
  const totalCount = totalCountRaw ?? 0;
  const openCount = openCountRaw ?? 0;

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_rgba(10,23,39,0.15)] lg:grid lg:grid-cols-2">
      <AuthHero
        eyebrow="Post Your Gig"
        title={
          <>
            Describe the work.
            <br />
            <span className="text-[#A3C765]">Real freelancers apply.</span>
          </>
        }
        subtitle="No bidding wars, no middlemen — set a budget and review applicants directly."
        stats={[
          { value: formatRoundedPlus(totalCount), label: "gigs posted" },
          { value: formatRoundedPlus(openCount), label: "open right now" },
        ]}
      />

      <div className="flex flex-col items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          <h1 className="text-center text-2xl font-semibold tracking-tight">Post a Gig</h1>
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
      </div>
    </div>
  );
}
