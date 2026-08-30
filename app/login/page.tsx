import Link from "next/link";
import { logIn } from "@/lib/actions/auth";
import { Card } from "@/app/components/ui/Card";
import { Field } from "@/app/components/ui/Field";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { ErrorBanner } from "@/app/components/ui/ErrorBanner";

export default async function LoginPage(props: PageProps<"/login">) {
  const { error } = await props.searchParams;
  const errorMessage = Array.isArray(error) ? error[0] : error;

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold tracking-tight">Log In</h1>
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
      <p className="mt-4 text-sm text-zinc-500">
        Don&#8217;t have an account?{" "}
        <Link href="/signup" className="font-medium text-zinc-900 underline">
          Sign Up
        </Link>
      </p>
    </div>
  );
}
