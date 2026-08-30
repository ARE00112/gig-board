import type { Metadata, Viewport } from "next";
import { Archivo, Inter, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "@/lib/actions/auth";
import { SubmitButton } from "@/app/components/ui/SubmitButton";
import { button } from "@/app/components/ui/button-styles";
import { MotionConfigProvider } from "@/app/components/motion/MotionConfigProvider";
import { getRole } from "@/lib/role";
import { categorize, CATEGORY_LABELS, type JobCategory } from "@/lib/categorize";
import { Footer } from "@/app/components/Footer";
import { formatCurrency } from "@/lib/format";

const CREATIVE_CATEGORIES: JobCategory[] = ["design", "writing", "video"];
const TECHNICAL_CATEGORIES: JobCategory[] = ["development", "marketing", "data"];

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Gig Board",
  description: "Post gigs, apply, and get hired.",
};

export const viewport: Viewport = {
  themeColor: "#0A1727",
};

const navLink =
  "flex items-center gap-1 text-white/70 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink rounded-sm";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = getRole(user);

  const { categoryCounts, featuredGig } = await getNavData();

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${inter.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden bg-canvas font-sans text-ink">
        <MotionConfigProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-md"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 bg-ink">
          <nav className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className={`font-display text-lg font-extrabold tracking-tight text-white ${navLink}`}
            >
              Gig Board
            </Link>

            <div className="group relative">
              <button className={navLink}>
                Find Work
                <svg viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                  <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <div className="invisible absolute left-0 top-full z-50 flex w-[30rem] translate-y-1 gap-4 rounded-lg border border-border bg-white p-4 opacity-0 shadow-md transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="grid flex-1 grid-cols-2 gap-4">
                  <div>
                    <h4 className="mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wide text-fg-muted">
                      Creative
                    </h4>
                    {CREATIVE_CATEGORIES.filter((c) => (categoryCounts.get(c) ?? 0) > 0).map((c) => (
                      <Link
                        key={c}
                        href={`/?category=${c}#gigs`}
                        className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-ink hover:bg-canvas"
                      >
                        {CATEGORY_LABELS[c]}
                        <span className="font-mono text-xs text-fg-muted">{categoryCounts.get(c)}</span>
                      </Link>
                    ))}
                  </div>
                  <div>
                    <h4 className="mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wide text-fg-muted">
                      Technical
                    </h4>
                    {TECHNICAL_CATEGORIES.filter((c) => (categoryCounts.get(c) ?? 0) > 0).map((c) => (
                      <Link
                        key={c}
                        href={`/?category=${c}#gigs`}
                        className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-ink hover:bg-canvas"
                      >
                        {CATEGORY_LABELS[c]}
                        <span className="font-mono text-xs text-fg-muted">{categoryCounts.get(c)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                {featuredGig && (
                  <Link
                    href={`/gigs/${featuredGig.id}`}
                    className="flex w-40 flex-shrink-0 flex-col justify-between rounded-lg bg-gradient-to-br from-primary-tint to-canvas p-3"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wide text-primary-600">
                      Top Budget Gig
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{featuredGig.title}</p>
                      {featuredGig.budget != null && (
                        <p className="mt-1 font-mono text-xs text-fg-muted">
                          {formatCurrency(featuredGig.budget)}
                        </p>
                      )}
                    </div>
                  </Link>
                )}
              </div>
            </div>

            <div className="ml-auto flex items-center gap-5 text-sm">
              {user ? (
                <>
                  {role === "poster" && (
                    <Link href="/gigs/new" className={button({ size: "sm" })}>
                      Post a Gig
                    </Link>
                  )}
                  <Link href="/dashboard" className={navLink}>
                    Dashboard
                  </Link>
                  <form action={logOut}>
                    <SubmitButton
                      variant="secondary"
                      size="sm"
                      pendingText="Logging Out…"
                    >
                      Log Out
                    </SubmitButton>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className={navLink}>
                    Log In
                  </Link>
                  <Link href="/signup" className={button({ size: "sm" })}>
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
          {children}
        </main>
        <Footer />
        </MotionConfigProvider>
      </body>
    </html>
  );
}

async function getNavData() {
  const supabase = await createClient();
  const [{ data: gigs }, { data: featured }] = await Promise.all([
    supabase.from("gigs").select("title, description"),
    supabase
      .from("gigs")
      .select("id, title, description, budget")
      .eq("status", "open")
      .order("budget", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const categoryCounts = new Map<JobCategory, number>();
  for (const gig of gigs ?? []) {
    const category = categorize(gig.title, gig.description);
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  }

  const featuredGig = featured
    ? { ...featured, category: categorize(featured.title, featured.description) }
    : null;

  return { categoryCounts, featuredGig };
}
