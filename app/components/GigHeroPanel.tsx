import { CATEGORY_LABELS, CATEGORY_PHOTO_FALLBACK, type JobCategory } from "@/lib/categorize";
import { PhotoFallbackPattern } from "@/app/components/PhotoFallbackPattern";
import { formatCurrency } from "@/lib/format";
import { gigPhotoUrl } from "@/lib/photos";

export function GigHeroPanel({
  gigId,
  title,
  category,
  budget,
  pendingCount,
}: {
  gigId: string;
  title: string;
  category: JobCategory;
  budget: number | null;
  pendingCount: number;
}) {
  const level =
    pendingCount < 2
      ? { label: "Low Competition", color: "text-emerald-300", bar: "bg-emerald-400" }
      : pendingCount < 5
        ? { label: "Moderate Competition", color: "text-amber-300", bar: "bg-amber-400" }
        : { label: "High Competition", color: "text-red-300", bar: "bg-red-400" };
  const filled = Math.min(6, pendingCount + 1);
  const fallback = CATEGORY_PHOTO_FALLBACK[category];

  return (
    <div
      className={`group relative h-72 overflow-hidden rounded-2xl bg-gradient-to-br ${fallback.from} ${fallback.to} lg:h-[32rem]`}
    >
      <PhotoFallbackPattern category={category} />
      <img
        src={gigPhotoUrl(category, gigId)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:from-black/20 group-hover:via-black/5" />

      <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center transition-opacity duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:opacity-0">
        <span className="mb-4 rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm">
          {CATEGORY_LABELS[category]}
        </span>
        <h2 className="font-display text-2xl font-extrabold leading-tight text-balance text-white sm:text-3xl">
          {title}
        </h2>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-between gap-3 p-5 opacity-0 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-y-0 group-hover:opacity-100">
        {budget != null && (
          <div className="rounded-xl bg-white/10 px-4 py-2.5 ring-1 ring-inset ring-white/20 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-wide text-white/60">Budget</p>
            <p className="font-mono text-xl font-bold text-white">{formatCurrency(budget)}</p>
          </div>
        )}
        <div className="rounded-xl bg-white/10 px-4 py-2.5 ring-1 ring-inset ring-white/20 backdrop-blur-md">
          <div className="flex items-end gap-1" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span
                key={i}
                className={`w-1 rounded-sm ${i < filled ? level.bar : "bg-white/20"}`}
                style={{ height: `${6 + i * 2}px` }}
              />
            ))}
          </div>
          <p className={`mt-1.5 font-mono text-xs ${level.color}`}>{level.label}</p>
          <p className="font-mono text-[11px] text-white/60">
            {pendingCount} applicant{pendingCount === 1 ? "" : "s"}
          </p>
        </div>
      </div>
    </div>
  );
}
