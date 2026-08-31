import Link from "next/link";
import { logIn } from "@/lib/actions/auth";
import { Card } from "@/app/components/ui/Card";
import { Field } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { ErrorBanner } from "@/app/components/ui/ErrorBanner";
import { AuthHero } from "@/app/components/AuthHero";
import { createClient } from "@/lib/supabase/server";
import { formatRoundedPlus } from "@/lib/format";

export default async function LoginPage(props: PageProps<"/login">) {
  const { error } = await props.searchParams;
  const errorMessage = Array.isArray(error) ? error[0] : error;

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
        eyebrow="Welcome Back"
        title={
          <>
            Real gigs are
            <br />
            <span className="text-[#A3C765]">waiting for you.</span>
          </>
        }
        subtitle="Log in to review applicants, track your gigs, or pick up your next job."
        stats={[
          { value: formatRoundedPlus(totalCount), label: "gigs posted" },
          { value: formatRoundedPlus(applicationCount), label: "applications sent" },
        ]}
      />

      <div className="flex flex-col items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          <h1 className="text-center text-2xl font-semibold tracking-tight">Log In</h1>
          <Card className="mt-6">
            {errorMessage && <ErrorBanner message={errorMessage} />}
            <form action={logIn} className="flex flex-col gap-4">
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
                autoComplete="current-password"
              />
              <SubmitButton pendingText="Logging In…" className="mt-1">
                Log In
              </SubmitButton>
            </form>
          </Card>
          <p className="mt-4 text-center text-sm text-fg-muted">
            Don&#8217;t have an account?{" "}
            <Link href="/signup" className="font-medium text-ink underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
