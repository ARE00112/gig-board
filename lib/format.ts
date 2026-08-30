export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(date),
  );
}

// Rounds down to a clean marketing-style figure ("5,025" -> "5,000+"). Always
// true of the real count — never inflates past it.
export function formatRoundedPlus(count: number) {
  if (count < 1000) return count.toLocaleString("en-US");
  const magnitude = count >= 1_000_000 ? 1_000_000 : count >= 10_000 ? 10_000 : 1_000;
  const rounded = Math.floor(count / magnitude) * magnitude;
  return `${rounded.toLocaleString("en-US")}+`;
}
