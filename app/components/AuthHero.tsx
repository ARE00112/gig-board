import { HeroCursorGlow } from "@/app/components/HeroCursorGlow";
import { HeroParallax } from "@/app/components/HeroParallax";

export function AuthHero({
  eyebrow,
  title,
  subtitle,
  stats,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  stats: { value: string; label: string }[];
}) {
  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-ink via-ink to-ink-2 text-white lg:flex lg:flex-col lg:justify-center lg:p-16">
      <HeroCursorGlow />

      <div className="relative">
        <HeroParallax>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#C7DDA0] ring-1 ring-inset ring-primary/40">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            {eyebrow}
          </span>
          <h1 className="mt-6 max-w-sm text-pretty font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-6 max-w-xs text-lg text-white/60">{subtitle}</p>
        </HeroParallax>

        <div className="mt-14 flex flex-col gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-3">
              <span className="font-mono text-2xl font-bold text-[#A3C765]">{stat.value}</span>
              <span className="text-sm text-white/50">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
