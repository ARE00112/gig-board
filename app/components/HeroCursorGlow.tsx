"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

const SIZE = 560;

export function HeroCursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(-SIZE);
  const y = useMotionValue(-SIZE);
  const springX = useSpring(x, { stiffness: 45, damping: 9, mass: 1 });
  const springY = useSpring(y, { stiffness: 45, damping: 9, mass: 1 });

  useEffect(() => {
    const container = ref.current?.parentElement;
    if (!container) return;

    function handleMove(e: MouseEvent) {
      const rect = container!.getBoundingClientRect();
      x.set(e.clientX - rect.left - SIZE / 2);
      y.set(e.clientY - rect.top - SIZE / 2);
    }

    container.addEventListener("mousemove", handleMove);
    return () => container.removeEventListener("mousemove", handleMove);
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 rounded-full bg-primary/15 blur-[140px]"
      style={{ width: SIZE, height: SIZE, x: springX, y: springY }}
    />
  );
}
