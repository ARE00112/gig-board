"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

export function InteractiveCard({
  children,
  className,
  innerClassName,
  padded = true,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  padded?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "overflow-hidden rounded-[10px] border border-border bg-white shadow-[0_1px_2px_rgba(10,23,39,0.06)]",
        padded && "p-6",
        "transition-shadow duration-200 hover:border-border-strong hover:shadow-[0_4px_16px_rgba(10,23,39,0.08)]",
        className,
        innerClassName,
      )}
    >
      {children}
    </motion.div>
  );
}
