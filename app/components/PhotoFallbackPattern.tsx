import { CategoryGlyph } from "@/app/components/CategoryIcon";
import type { JobCategory } from "@/lib/categorize";

export function PhotoFallbackPattern({ category }: { category: JobCategory }) {
  return (
    <div
      className="absolute inset-0"
      style={{
        backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      <CategoryGlyph
        category={category}
        className="absolute -bottom-8 -right-8 h-36 w-36 text-white/10"
      />
    </div>
  );
}
