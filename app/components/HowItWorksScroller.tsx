"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

type Step = {
  id: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  bullets: string[];
};

type Group = {
  key: string;
  label: string;
  steps: Step[];
};

export function HowItWorksScroller({
  groups,
  defaultGroupKey,
}: {
  groups: Group[];
  defaultGroupKey?: string;
}) {
  const defaultIndex = Math.max(
    0,
    groups.findIndex((g) => g.key === defaultGroupKey),
  );
  const [activeGroup, setActiveGroup] = useState(defaultIndex);
  const group = groups[activeGroup];

  return (
    <div>
      <div className="mx-auto flex w-fit gap-1 rounded-full border border-border bg-white p-1">
        {groups.map((g, index) => (
          <button
            key={g.key}
            type="button"
            onClick={() => setActiveGroup(index)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
              index === activeGroup ? "bg-ink text-white" : "text-fg-muted hover:bg-canvas"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="mt-10">
        <StepScroller key={group.key} steps={group.steps} />
      </div>
    </div>
  );
}

function StepScroller({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = refs.current.indexOf(entry.target as HTMLDivElement);
          if (index !== -1) setActive(index);
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );

    const nodes = refs.current.filter((el): el is HTMLDivElement => el != null);
    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const step = steps[active];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
      <div className="flex flex-col">
        {steps.map((s, index) => (
          <div
            key={s.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            className="flex min-h-[60vh] flex-col justify-center py-10 lg:min-h-[70vh]"
          >
            <span
              className={`font-mono text-xs transition-colors duration-500 ${
                index === active ? "text-primary" : "text-fg-muted"
              }`}
            >
              0{index + 1}
            </span>
            <h3
              className={`mt-3 font-display text-2xl font-bold tracking-tight transition-opacity duration-500 sm:text-3xl ${
                index === active ? "opacity-100" : "opacity-40"
              }`}
            >
              {s.title}
            </h3>
            <p
              className={`mt-3 max-w-md text-lg text-fg-muted transition-opacity duration-500 ${
                index === active ? "opacity-100" : "opacity-40"
              }`}
            >
              {s.body}
            </p>
            <ul className="mt-5 flex flex-col gap-2.5">
              {s.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className={`flex items-start gap-2 text-sm text-fg-body transition-opacity duration-500 ${
                    index === active ? "opacity-100" : "opacity-40"
                  }`}
                >
                  <svg viewBox="0 0 12 12" className="mt-1 h-3 w-3 flex-shrink-0 text-money">
                    <path
                      d="M2 6l3 3 5-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="hidden lg:sticky lg:top-24 lg:block lg:h-[70vh]">
        <div className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-ink via-ink to-ink-2 p-10 text-white">
          <div className="flex items-center gap-2">
            {steps.map((s, index) => (
              <span
                key={s.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                  index === active ? "bg-primary" : "bg-white/15"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-1 items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
                className="text-center"
              >
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 ring-1 ring-inset ring-primary/40">
                  {step.icon}
                </span>
                <h4 className="mt-6 font-display text-2xl font-bold text-balance">{step.title}</h4>
                <p className="mt-3 max-w-xs text-sm text-white/60">{step.body}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-white/30">
            Step {active + 1} of {steps.length}
          </p>
        </div>
      </div>
    </div>
  );
}
