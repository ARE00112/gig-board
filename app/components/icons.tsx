const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IconPost({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconApply({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9L20 8.5V18.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z" />
      <path d="M14 4v3.5A1.5 1.5 0 0 0 15.5 9H20" />
      <path d="M8 13h8M8 16.5h5" />
    </svg>
  );
}

export function IconBrowse({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m20 20-4.35-4.35" />
    </svg>
  );
}

export function IconHire({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...strokeProps}>
      <path d="M12 3 4 6.5v5c0 4.5 3.2 7.5 8 9 4.8-1.5 8-4.5 8-9v-5L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
