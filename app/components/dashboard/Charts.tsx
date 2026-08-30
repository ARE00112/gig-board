export function StatTile({
  value,
  label,
  accent = false,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(10,23,39,0.06)]">
      <p className={`font-mono text-3xl font-bold ${accent ? "text-primary" : "text-ink"}`}>
        {value}
      </p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</p>
    </div>
  );
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: { label: string; value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const stops = segments
    .filter((s) => s.value > 0)
    .reduce<{ text: string[]; cursor: number }>(
      (acc, s) => {
        const start = (acc.cursor / (total || 1)) * 100;
        const cursor = acc.cursor + s.value;
        const end = (cursor / (total || 1)) * 100;
        return { text: [...acc.text, `${s.color} ${start}% ${end}%`], cursor };
      },
      { text: [], cursor: 0 },
    ).text;
  const gradient = stops.length > 0 ? `conic-gradient(${stops.join(", ")})` : undefined;

  return (
    <div className="flex items-center gap-6">
      <div
        className="relative h-32 w-32 flex-shrink-0 rounded-full"
        style={{ background: gradient ?? "var(--color-line-soft)" }}
      >
        <div className="absolute inset-[10px] flex flex-col items-center justify-center rounded-full bg-white text-center">
          <span className="font-mono text-xl font-bold">{centerValue}</span>
          <span className="text-[10px] uppercase tracking-wide text-fg-muted">{centerLabel}</span>
        </div>
      </div>
      <ul className="flex flex-1 flex-col gap-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
              style={{ background: s.color }}
            />
            <span className="min-w-0 truncate text-fg-body">{s.label}</span>
            <span className="ml-auto flex-shrink-0 font-mono font-semibold">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarList({
  items,
}: {
  items: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0 truncate text-fg-body">{item.label}</span>
            <span className="flex-shrink-0 font-mono font-semibold">{item.value}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line-soft">
            <div
              className="h-full rounded-full bg-primary transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrendBars({
  points,
}: {
  points: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...points.map((p) => p.value));
  return (
    <div className="flex items-end gap-3">
      {points.map((p) => (
        <div key={p.label} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-32 w-full items-end">
            <div
              className="w-full rounded-t-md bg-primary transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{ height: p.value > 0 ? `${Math.max(4, (p.value / max) * 100)}%` : "2px" }}
            />
          </div>
          <span className="font-mono text-[10px] text-fg-muted">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-[0_1px_2px_rgba(10,23,39,0.06)]">
      <h3 className="mb-5 text-sm font-bold">{title}</h3>
      {children}
    </div>
  );
}
