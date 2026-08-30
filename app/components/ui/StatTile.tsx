export function StatTile({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl bg-white/60 px-5 py-4 ring-1 ring-black/[0.04] backdrop-blur-sm">
      <p className="text-3xl font-semibold tabular-nums tracking-tight">
        {value.toLocaleString("en-US")}
      </p>
      <p className="mt-0.5 text-sm text-zinc-500">{label}</p>
    </div>
  );
}
