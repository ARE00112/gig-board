import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function Footer() {
  const supabase = await createClient();
  const [{ count: gigCount }, { data: applicationCount }] = await Promise.all([
    supabase.from("gigs").select("*", { count: "exact", head: true }),
    supabase.rpc("applications_count"),
  ]);

  return (
    <footer className="bg-ink py-12 text-sm text-white/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 border-b border-white/10 pb-8 text-center sm:grid-cols-[1.4fr_1fr_1fr_1fr] sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
            <Link href="/" className="font-display text-lg font-extrabold text-white">
              Gig Board
            </Link>
            <p className="mt-3 max-w-xs leading-relaxed">
              Post gigs, apply directly, and hire with confidence — no
              bidding wars, no middlemen.
            </p>
          </div>
          <div className="flex flex-col items-center sm:items-start">
            <h5 className="mb-3 font-display text-xs font-semibold text-white">Product</h5>
            <ul className="flex flex-col gap-2">
              <li><Link href="/#gigs" className="hover:text-white">Browse Gigs</Link></li>
              <li><Link href="/signup" className="hover:text-white">Sign Up</Link></li>
              <li><Link href="/login" className="hover:text-white">Log In</Link></li>
            </ul>
          </div>
          <div className="flex flex-col items-center sm:items-start">
            <h5 className="mb-3 font-display text-xs font-semibold text-white">For Posters</h5>
            <ul className="flex flex-col gap-2">
              <li><Link href="/gigs/new" className="hover:text-white">Post a Gig</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
            </ul>
          </div>
          <div className="flex flex-col items-center sm:items-start">
            <h5 className="mb-3 font-display text-xs font-semibold text-white">For Seekers</h5>
            <ul className="flex flex-col gap-2">
              <li><Link href="/#gigs" className="hover:text-white">Find Work</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">My Applications</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center text-xs text-white/40 sm:flex-row sm:text-left">
          <span>© 2026 Gig Board. A student project — not a real marketplace.</span>
          <span className="font-mono">
            {gigCount ?? 0} gigs posted · {applicationCount ?? 0} applications sent
          </span>
        </div>
      </div>
    </footer>
  );
}
