export type JobCategory =
  | "design"
  | "development"
  | "writing"
  | "marketing"
  | "video"
  | "data"
  | "general";

const KEYWORDS: Record<Exclude<JobCategory, "general">, string[]> = {
  design: [
    "design",
    "logo",
    "brand",
    " ui ",
    "ux",
    "figma",
    "illustration",
    "graphic",
  ],
  development: [
    "react",
    "app",
    "bug",
    "code",
    "website",
    "developer",
    "api",
    "database",
    "mobile app",
    "software",
    "next.js",
    "frontend",
    "backend",
    "performance",
  ],
  writing: ["write", "writing", "blog", "content", "article", "copywriting"],
  marketing: ["marketing", "ads", "campaign", "seo", "growth", "social media"],
  video: ["video", "animation", "motion graphics", "youtube", "edit"],
  data: ["data", "analytics", "dashboard", "spreadsheet", "excel", "report"],
};

export const CATEGORY_LABELS: Record<JobCategory, string> = {
  design: "Design",
  development: "Development",
  writing: "Writing",
  marketing: "Marketing",
  video: "Video & Audio",
  data: "Data",
  general: "General",
};

export const CATEGORY_THEME: Record<JobCategory, { from: string; to: string; text: string }> = {
  design: { from: "from-fuchsia-100", to: "to-pink-50", text: "text-fuchsia-600" },
  development: { from: "from-sky-100", to: "to-blue-50", text: "text-sky-600" },
  writing: { from: "from-amber-100", to: "to-orange-50", text: "text-amber-600" },
  marketing: { from: "from-rose-100", to: "to-red-50", text: "text-rose-600" },
  video: { from: "from-violet-100", to: "to-purple-50", text: "text-violet-600" },
  data: { from: "from-teal-100", to: "to-cyan-50", text: "text-teal-600" },
  general: { from: "from-zinc-100", to: "to-zinc-50", text: "text-zinc-500" },
};

// Dark gradient shown behind gig photos, visible while the photo loads and
// as a graceful fallback if the third-party photo host is unreachable.
export const CATEGORY_PHOTO_FALLBACK: Record<JobCategory, { from: string; to: string }> = {
  design: { from: "from-fuchsia-900", to: "to-purple-950" },
  development: { from: "from-sky-900", to: "to-blue-950" },
  writing: { from: "from-amber-900", to: "to-orange-950" },
  marketing: { from: "from-rose-900", to: "to-red-950" },
  video: { from: "from-violet-900", to: "to-purple-950" },
  data: { from: "from-teal-900", to: "to-cyan-950" },
  general: { from: "from-zinc-800", to: "to-zinc-950" },
};

export const FILTERABLE_CATEGORIES: JobCategory[] = [
  "development",
  "design",
  "writing",
  "marketing",
  "video",
  "data",
  "general",
];

export function categorize(title: string, description: string): JobCategory {
  const text = ` ${title} ${description} `.toLowerCase();
  for (const [category, words] of Object.entries(KEYWORDS)) {
    if (words.some((word) => text.includes(word))) {
      return category as JobCategory;
    }
  }
  return "general";
}
