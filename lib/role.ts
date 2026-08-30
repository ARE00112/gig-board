import type { User } from "@supabase/supabase-js";

export type Role = "poster" | "seeker";

export function getRole(user: User | null): Role | null {
  const role = user?.user_metadata?.role;
  return role === "poster" || role === "seeker" ? role : null;
}
