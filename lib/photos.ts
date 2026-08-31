import type { JobCategory } from "./categorize";

const VARIANTS_PER_CATEGORY = 5;

// Deterministically picks one of the 5 bundled photos for a category based
// on the gig's id, so the same gig always shows the same photo, but
// different gigs in the same category get visual variety.
export function gigPhotoUrl(category: JobCategory, id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const index = (hash % VARIANTS_PER_CATEGORY) + 1;
  return `/photos/${category}-${index}.jpg`;
}
