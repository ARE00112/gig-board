export type ButtonVariant = "primary" | "secondary" | "danger" | "light";
export type ButtonSize = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold " +
  "transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 " +
  "disabled:opacity-50 disabled:pointer-events-none hover:scale-[1.05] active:scale-[0.97]";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white shadow-[0_1px_2px_rgba(10,23,39,0.16)] hover:bg-primary-600 focus-visible:ring-primary focus-visible:ring-offset-canvas",
  secondary:
    "bg-white text-ink ring-1 ring-inset ring-border hover:bg-canvas hover:ring-border-strong focus-visible:ring-primary focus-visible:ring-offset-canvas",
  danger:
    "bg-white text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50 hover:ring-red-300 focus-visible:ring-red-600 focus-visible:ring-offset-canvas",
  // For use on dark backgrounds (e.g. the hero, the CTA band) where "primary" would blend in.
  light:
    "bg-white text-ink shadow-[0_1px_2px_rgba(10,23,39,0.16)] hover:bg-primary-tint focus-visible:ring-white focus-visible:ring-offset-ink",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
};

export function button(
  opts: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
  } = {},
) {
  const { variant = "primary", size = "md", className = "" } = opts;
  return [base, variants[variant], sizes[size], className]
    .filter(Boolean)
    .join(" ");
}
