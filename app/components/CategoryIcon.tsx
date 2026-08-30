import { CATEGORY_THEME, type JobCategory } from "@/lib/categorize";

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const GLYPHS: Record<JobCategory, (className: string) => React.ReactNode> = {
  design: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <circle cx="9" cy="9" r="4.5" />
      <circle cx="15" cy="15" r="4.5" />
    </svg>
  ),
  development: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <path d="M8 8 3 12l5 4M16 8l5 4-5 4" />
    </svg>
  ),
  writing: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <path d="M5 6h14M5 12h14M5 18h9" />
    </svg>
  ),
  marketing: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <path d="M4 18V13M10 18V9M16 18V5M22 18v-3" />
    </svg>
  ),
  video: (className) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5v14l11-7Z" />
    </svg>
  ),
  data: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <path d="M4 16 9 11l4 4 7-9" />
      <circle cx="20" cy="6" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  ),
  general: (className) => (
    <svg viewBox="0 0 24 24" className={className} {...strokeProps}>
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
};

export function CategoryGlyph({
  category,
  className = "h-6 w-6",
}: {
  category: JobCategory;
  className?: string;
}) {
  return <>{GLYPHS[category](className)}</>;
}

export function CategoryIcon({
  category,
  className,
}: {
  category: JobCategory;
  className?: string;
}) {
  const theme = CATEGORY_THEME[category];
  return (
    <div
      className={`flex items-center justify-center rounded-xl bg-gradient-to-br ${theme.from} ${theme.to} ${theme.text} ${className ?? ""}`}
    >
      <CategoryGlyph category={category} />
    </div>
  );
}
