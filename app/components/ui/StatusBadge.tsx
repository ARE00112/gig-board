const styles: Record<string, string> = {
  open: "bg-money-tint text-money",
  in_progress: "bg-amber-tint text-amber",
  completed: "bg-line-soft text-fg-muted",
  pending: "bg-line-soft text-fg-muted",
  accepted: "bg-money-tint text-money",
  rejected: "bg-red-50 text-red-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${
        styles[status] ?? styles.completed
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
