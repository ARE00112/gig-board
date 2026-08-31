import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_PHOTO_FALLBACK, type JobCategory } from "@/lib/categorize";
import { formatCurrency, formatDate } from "@/lib/format";
import { PhotoFallbackPattern } from "@/app/components/PhotoFallbackPattern";
import { gigPhotoUrl } from "@/lib/photos";

type GalleryGig = {
  id: string;
  title: string;
  budget: number | null;
  created_at: string;
  category: JobCategory;
};

const ASPECTS = ["aspect-[4/5]", "aspect-[4/3]", "aspect-[4/3]", "aspect-[4/5]", "aspect-[4/3]", "aspect-[4/5]"];
const OFFSETS = ["", "mt-10", "mt-4"];

function GalleryTile({ gig, aspect }: { gig: GalleryGig; aspect: string }) {
  const fallback = CATEGORY_PHOTO_FALLBACK[gig.category];
  return (
    <Link
      href={`/gigs/${gig.id}`}
      className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br ${fallback.from} ${fallback.to} p-5 transition-transform duration-300 hover:-translate-y-1 ${aspect}`}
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
        <h3 className="font-display text-lg font-bold text-white group-hover:underline">
          {gig.title}
        </h3>
        <p className="mt-1 text-sm text-white/70">
          {gig.budget != null ? formatCurrency(gig.budget) : "Budget on request"} · posted {formatDate(gig.created_at)}
        </p>
      </div>
    </Link>
  );
}

export function GigGallery({ gigs }: { gigs: GalleryGig[] }) {
  if (gigs.length === 0) return null;
  const columns = [gigs.filter((_, i) => i % 3 === 0), gigs.filter((_, i) => i % 3 === 1), gigs.filter((_, i) => i % 3 === 2)];

  return (
    <section className="relative left-1/2 right-1/2 mt-16 -mx-[50vw] w-screen overflow-hidden bg-ink py-20">
      <span aria-hidden="true" className="absolute left-6 top-6 text-lg text-white/20">+</span>
      <span aria-hidden="true" className="absolute right-6 top-6 text-lg text-white/20">+</span>
      <span aria-hidden="true" className="absolute bottom-6 left-6 text-lg text-white/20">+</span>
      <span aria-hidden="true" className="absolute bottom-6 right-6 text-lg text-white/20">+</span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-8 left-3 hidden font-mono text-[10px] uppercase tracking-[0.35em] text-primary/40 sm:block"
        style={{ writingMode: "vertical-rl" }}
      >
        <span>Browse · Apply · Get Hired · Repeat</span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-lg pl-6 text-center sm:pl-10">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Real Gigs, Live On The Board
          </h2>
          <p className="mt-2 text-white/50">
            A snapshot of what people are actually posting and applying to right now.
          </p>
        </div>

        <div className="mt-12 grid gap-4 pl-6 sm:grid-cols-3 sm:pl-10">
          {columns.map((column, colIndex) => (
            <div key={colIndex} className={`flex flex-col gap-4 ${OFFSETS[colIndex]}`}>
              {column.map((gig, i) => (
                <GalleryTile
                  key={gig.id}
                  gig={gig}
                  aspect={ASPECTS[(colIndex * 2 + i) % ASPECTS.length]}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
