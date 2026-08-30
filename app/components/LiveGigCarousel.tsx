"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CATEGORY_LABELS, type JobCategory } from "@/lib/categorize";
import { formatCurrency } from "@/lib/format";

type PreviewGig = {
  id: string;
  title: string;
  budget: number | null;
  category: JobCategory;
};

export function LiveGigCarousel({ gigs }: { gigs: PreviewGig[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (gigs.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % gigs.length), 3500);
    return () => clearInterval(id);
  }, [gigs.length]);

  if (gigs.length === 0) return null;
  const gig = gigs[index];

  return (
    <div className="flex h-full flex-col justify-center rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/40">
        Live on Gig Board
      </p>
      <div className="relative mt-4 h-32 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={gig.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <span className="inline-flex rounded-full bg-primary/20 px-2.5 py-1 text-xs text-[#8FB4FF]">
              {CATEGORY_LABELS[gig.category]}
            </span>
            <h3 className="mt-3 text-xl font-semibold text-pretty">{gig.title}</h3>
          </motion.div>
        </AnimatePresence>
      </div>
      {gig.budget != null && (
        <p className="font-mono text-2xl font-semibold">{formatCurrency(gig.budget)}</p>
      )}
      <p className="mt-1 text-sm text-white/40">Cost and turnaround, updated live</p>
      <div className="mt-6 flex gap-1.5" aria-hidden="true">
        {gigs.map((g, i) => (
          <span
            key={g.id}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i === index ? "bg-primary" : "bg-white/15"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
