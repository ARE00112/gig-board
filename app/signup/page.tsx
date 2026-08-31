import Link from "next/link";
import { signUp } from "@/lib/actions/auth";
import { Card } from "@/app/components/ui/Card";
import { Field } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { ErrorBanner } from "@/app/components/ui/ErrorBanner";
import { IconPost, IconApply } from "@/app/components/icons";
import { AuthHero } from "@/app/components/AuthHero";
import { createClient } from "@/lib/supabase/server";
import { formatRoundedPlus } from "@/lib/format";

const roleOption =
  "flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-xl border border-zinc-200 px-4 py-4 text-center transition-colors has-[:checked]:border-zinc-900 has-[:checked]:bg-zinc-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-900 has-[:focus-visible]:ring-offset-2";

export default async function SignupPage(props: PageProps<"/signup">) {
  const { error, role } = await props.searchParams;
  const errorMessage = Array.isArray(error) ? error[0] : error;
  const presetRole = role === "poster" || role === "seeker" ? role : null;

  const supabase = await createClient();
  const [{ count: totalCountRaw }, { data: applicationCountRaw }] = await Promise.all([
    supabase.from("gigs").select("*", { count: "exact", head: true }),
    supabase.rpc("applications_count"),
  ]);
  const totalCount = totalCountRaw ?? 0;
  const applicationCount = applicationCountRaw ?? 0;

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_rgba(10,23,39,0.15)] lg:grid lg:grid-cols-2">
      <AuthHero
        eyebrow="Join Gig Board"
        title={
          <>
            Post work, or
            <br />
            <span className="text-[#A3C765]">get hired for it.</span>
          </>
        }
        subtitle="No bidding wars, no middlemen — just real gigs and real freelancers."
        stats={[
          { value: formatRoundedPlus(totalCount), label: "gigs posted" },
          { value: formatRoundedPlus(applicationCount), label: "applications sent" },
        ]}
      />

      <div className="flex flex-col items-center justify-center px-6 py-16 sm:px-10">
      <div className="w-full max-w-sm">
      <h1 className="text-center text-2xl font-semibold tracking-tight">Sign Up</h1>
      <Card className="mt-6">
        {errorMessage && <ErrorBanner message={errorMessage} />}
        <form action={signUp} className="flex flex-col gap-4">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-zinc-700">
              I want to…
            </legend>
            <div className="flex gap-3">
              <label className={roleOption}>
                <input
                  type="radio"
                  name="role"
                  value="poster"
                  required
                  defaultChecked={presetRole === "poster"}
                  className="sr-only"
                />
                <IconPost className="h-5 w-5" />
                <span className="text-sm font-medium">Post Gigs</span>
              </label>
              <label className={roleOption}>
                <input
                  type="radio"
                  name="role"
                  value="seeker"
                  required
                  defaultChecked={presetRole === "seeker"}
                  className="sr-only"
                />
                <IconApply className="h-5 w-5" />
                <span className="text-sm font-medium">Find Work</span>
              </label>
            </div>
          </fieldset>
          <Field label="Name" type="text" name="name" required autoComplete="name" />
          <Field
            label="Email"
            type="email"
            name="email"
            required
            autoComplete="email"
            spellCheck={false}
          />
          <Field
            label="Password"
            type="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
          <SubmitButton pendingText="Signing Up…" className="mt-1">
            Sign Up
          </SubmitButton>
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-ink underline">
          Log In
        </Link>
      </p>
      </div>
      </div>
    </div>
  );
}
