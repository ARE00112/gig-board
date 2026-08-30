export function ErrorBanner({ message }: { message: string }) {
  return (
    <p
      role="alert"
      aria-live="polite"
      className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ring-1 ring-inset ring-red-100"
    >
      {message}
    </p>
  );
}
