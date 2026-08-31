import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_PHOTO_FALLBACK, type JobCategory } from "@/lib/categorize";
import { formatCurrency, formatDate } from "@/lib/format";
import { PhotoFallbackPattern } from "@/app/components/PhotoFallbackPattern";
import { gigPhotoUrl } from "@/lib/photos";

type CollageGig = {
  id: string;
  title: string;
  budget: number | null;
  created_at: string;
  category: JobCategory;
};

function Tile({ gig, className }: { gig: CollageGig; className?: string }) {
  const fallback = CATEGORY_PHOTO_FALLBACK[gig.category];
  return (
    <Link
      href={`/gigs/${gig.id}`}
      className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br ${fallback.from} ${fallback.to} p-4 transition-transform duration-300 hover:-translate-y-1 ${className ?? ""}`}
    >
      <PhotoFallbackPattern category={gig.category} />
      <img
        src={gigPhotoUrl(gig.category, gig.id)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <span className="relative w-fit rounded-full bg-white/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm">
        {CATEGORY_LABELS[gig.category]}
      </span>
      <div className="relative mt-auto">
        <h3 className="text-sm font-bold text-white group-hover:underline">{gig.title}</h3>
        <p className="mt-1 text-xs text-white/70">
          {gig.budget != null ? formatCurrency(gig.budget) : "Budget on request"} · posted {formatDate(gig.created_at)}
        </p>
      </div>
    </Link>
  );
}

export function HeroCollage({ gigs }: { gigs: CollageGig[] }) {
  if (gigs.length === 0) return null;
  const [a, b, c, d] = gigs;

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-3">
        {a && <Tile gig={a} className="aspect-[4/5]" />}
        {c && <Tile gig={c} className="aspect-[4/3]" />}
      </div>
      <div className="mt-8 flex flex-col gap-3">
        {b && <Tile gig={b} className="aspect-[4/3]" />}
        {d && <Tile gig={d} className="aspect-[4/5]" />}
      </div>
    </div>
  );
}
