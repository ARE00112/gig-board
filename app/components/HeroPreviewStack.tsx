"use client";

import { motion } from "motion/react";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { formatCurrency } from "@/lib/format";

type PreviewGig = {
  id: string;
  title: string;
  budget: number | null;
  status: string;
};

const ROTATIONS = [-6, 3, -2];

export function HeroPreviewStack({ gigs }: { gigs: PreviewGig[] }) {
  if (gigs.length === 0) return null;

  return (
    <div className="relative hidden h-72 lg:block" aria-hidden="true">
      {gigs.map((gig, index) => (
        <motion.div
          key={gig.id}
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          animate={{
            opacity: 1,
            y: index * 28,
            rotate: ROTATIONS[index % ROTATIONS.length],
          }}
          whileHover={{ rotate: 0, y: index * 28 - 6, scale: 1.02 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 22,
            delay: 0.2 + index * 0.12,
          }}
          className="absolute inset-x-6 top-0 rounded-2xl bg-white p-5 ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_48px_-16px_rgba(0,0,0,0.2)]"
          style={{ zIndex: gigs.length - index }}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-medium">
              {gig.title}
            </p>
            <StatusBadge status={gig.status} />
          </div>
          {gig.budget != null && (
            <p className="mt-2 text-sm font-medium tabular-nums text-zinc-700">
              {formatCurrency(gig.budget)}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
