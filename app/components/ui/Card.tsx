import { cn } from "@/lib/cn";

export function Card({
  children,
  className,
  innerClassName,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-border bg-white p-6 shadow-[0_1px_2px_rgba(10,23,39,0.06)]",
        className,
        innerClassName,
      )}
    >
      {children}
    </div>
  );
}
