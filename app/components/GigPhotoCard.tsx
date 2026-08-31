import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_PHOTO_FALLBACK, type JobCategory } from "@/lib/categorize";
import { PhotoFallbackPattern } from "@/app/components/PhotoFallbackPattern";
import { gigPhotoUrl } from "@/lib/photos";
import { formatCurrency, formatDate } from "@/lib/format";
import { StatusBadge } from "@/app/components/ui/StatusBadge";

type Gig = {
  id: string;
  title: string;
  description: string;
  budget: number | null;
  status: "open" | "in_progress" | "completed";
  created_at: string;
};

export function GigPhotoCard({
  gig,
  category,
  pending,
}: {
  gig: Gig;
  category: JobCategory;
  pending: number;
}) {
  const level =
    pending < 2
      ? { label: "Low Competition", color: "text-emerald-300", bar: "bg-emerald-400" }
      : pending < 5
        ? { label: "Moderate Competition", color: "text-amber-300", bar: "bg-amber-400" }
        : { label: "High Competition", color: "text-red-300", bar: "bg-red-400" };
  const filled = Math.min(6, pending + 1);
  const fallback = CATEGORY_PHOTO_FALLBACK[category];

  return (
    <Link
      href={`/gigs/${gig.id}`}
      className={`group relative block aspect-[3/4] w-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${fallback.from} ${fallback.to} shadow-[0_1px_3px_rgba(10,23,39,0.2)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:z-10 hover:scale-[1.04] hover:shadow-[0_20px_40px_rgba(10,23,39,0.4)]`}
    >
      <PhotoFallbackPattern category={category} />
      <img
        src={gigPhotoUrl(category, gig.id)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/85 to-black/60 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:opacity-100" />

      <div className="absolute inset-0 flex translate-y-3 flex-col p-5 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-y-0 group-hover:opacity-100">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm">
            {CATEGORY_LABELS[category]}
          </span>
          <StatusBadge status={gig.status} />
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <div>
            <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-balance text-white">
              {gig.title}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-white/70">
              Posted {formatDate(gig.created_at)}
            </p>
          </div>

          <p className="line-clamp-2 text-sm text-white/85">{gig.description}</p>

          <div className="flex items-end justify-between gap-3 border-t border-white/15 pt-3">
            {gig.budget != null && (
              <p className="font-mono text-2xl font-bold text-white">
                {formatCurrency(gig.budget)}
              </p>
            )}
            <div className="text-right">
              <div className="flex items-end justify-end gap-0.5" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-sm ${i < filled ? level.bar : "bg-white/20"}`}
                    style={{ height: `${6 + i * 2}px` }}
                  />
                ))}
              </div>
              <p className={`mt-1 font-mono text-[11px] ${level.color}`}>{level.label}</p>
              <p className="font-mono text-[10px] text-white/70">
                {pending} applicant{pending === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <span className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-[gap] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:gap-3">
            View Gig
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink/10">
              →
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
