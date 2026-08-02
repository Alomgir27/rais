const DEFAULT_CURRENCY = (process.env.NEXT_PUBLIC_CURRENCY || "BDT").toUpperCase();

/**
 * Formats an integer amount in minor currency units (poisha for BDT, cents
 * for USD) as a localized currency string, e.g. `formatMoney(12900)` ->
 * "৳129.00" (BDT, default) or `formatMoney(12900, "USD")` -> "$129.00".
 */
export function formatMoney(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
): string {
  const currencyCode = currency.toUpperCase();
  const locale = currencyCode === "BDT" ? "en-BD" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
  }).format(amount / 100);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}
