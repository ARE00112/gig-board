"use client";

import { motion, useReducedMotion } from "motion/react";
import { CATEGORY_THEME as THEME, type JobCategory } from "@/lib/categorize";

function DesignScene({ live }: { live: boolean }) {
  const colors = ["#e879f9", "#f472b6", "#fb923c"];
  return (
    <div className="flex items-center gap-3">
      {colors.map((color, i) => (
        <motion.div
          key={color}
          className="h-10 w-10 rounded-full"
          style={{ backgroundColor: color }}
          animate={live ? { y: [0, -10, 0] } : undefined}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.25,
          }}
        />
      ))}
    </div>
  );
}

function DevelopmentScene({ live }: { live: boolean }) {
  return (
    <div className="flex items-center gap-1 font-mono text-4xl font-semibold text-sky-600">
      <span>{"</"}</span>
      <span>{">"}</span>
      <motion.span
        className="ml-1 inline-block h-8 w-2 bg-sky-500"
        animate={live ? { opacity: [1, 0, 1] } : { opacity: 1 }}
        transition={{ duration: 1, repeat: Infinity }}
      />
    </div>
  );
}

function WritingScene({ live }: { live: boolean }) {
  const widths = ["70%", "90%", "55%", "80%"];
  return (
    <div className="w-40 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      {widths.map((w, i) => (
        <motion.div
          key={i}
          className="mb-2 h-2 origin-left rounded-full bg-amber-300 last:mb-0"
          style={{ width: w }}
          initial={{ scaleX: live ? 0 : 1 }}
          animate={live ? { scaleX: 1 } : undefined}
          transition={{
            duration: 0.6,
            delay: i * 0.3,
            repeat: Infinity,
            repeatDelay: 2,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      ))}
    </div>
  );
}

function MarketingScene({ live }: { live: boolean }) {
  const heights = [24, 40, 28, 52, 34];
  return (
    <div className="flex h-16 items-end gap-2">
      {heights.map((h, i) => (
        <motion.div
          key={i}
          className="w-4 rounded-t-md bg-rose-400"
          style={{ height: h }}
          animate={live ? { scaleY: [0.5, 1, 0.7, 1] } : undefined}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function VideoScene({ live }: { live: boolean }) {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <motion.span
        className="absolute inset-0 rounded-full bg-violet-300/60"
        animate={live ? { scale: [1, 1.6], opacity: [0.6, 0] } : undefined}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
      />
      <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-violet-500 text-white">
        <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor">
          <path d="M8 5v14l11-7Z" />
        </svg>
      </span>
    </div>
  );
}

function DataScene({ live }: { live: boolean }) {
  return (
    <svg viewBox="0 0 120 60" className="h-16 w-32">
      <motion.path
        d="M4 44 L30 30 L54 38 L80 14 L116 20"
        fill="none"
        stroke="#14b8a6"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: live ? 0 : 1 }}
        animate={live ? { pathLength: 1 } : undefined}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          repeatDelay: 1,
          ease: "easeInOut",
        }}
      />
      <motion.circle
        cx={116}
        cy={20}
        r={4}
        fill="#14b8a6"
        animate={live ? { scale: [1, 1.5, 1] } : undefined}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1 }}
      />
    </svg>
  );
}

function GeneralScene({ live }: { live: boolean }) {
  return (
    <motion.div
      className="h-20 w-20 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-100"
      animate={live ? { rotate: [0, 15, -15, 0] } : undefined}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

const SCENES: Record<JobCategory, React.ComponentType<{ live: boolean }>> = {
  design: DesignScene,
  development: DevelopmentScene,
  writing: WritingScene,
  marketing: MarketingScene,
  video: VideoScene,
  data: DataScene,
  general: GeneralScene,
};

const LABELS: Record<JobCategory, string> = {
  design: "Design Work",
  development: "Development Work",
  writing: "Writing Work",
  marketing: "Marketing Work",
  video: "Video Work",
  data: "Data Work",
  general: "Freelance Work",
};

export function JobSideAnimation({ category }: { category: JobCategory }) {
  const prefersReducedMotion = useReducedMotion();
  const theme = THEME[category];
  const Scene = SCENES[category];

  return (
    <div
      className={`flex h-64 flex-col items-center justify-center gap-4 rounded-[1.75rem] bg-gradient-to-br p-8 ${theme.from} ${theme.to}`}
      aria-hidden="true"
    >
      <Scene live={!prefersReducedMotion} />
      <span
        className={`text-xs font-medium uppercase tracking-[0.15em] ${theme.text}`}
      >
        {LABELS[category]}
      </span>
    </div>
  );
}
