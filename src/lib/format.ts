const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatPrice(cents: number) {
  return currency.format(cents / 100);
}

const monthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

/** "November 2026" — e.g. "Member since" on the account pages. */
export function formatMonthYear(date: Date) {
  return monthYear.format(date);
}
