const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (cents: number) => usd.format(cents / 100);

/** "12.50" -> 1250. Returns null when the text is not a valid price. */
export function toCents(value: string) {
  const amount = Number(value);
  return value.trim() && Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : null;
}
