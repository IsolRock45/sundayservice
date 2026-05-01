export const locales = ["en", "ru", "de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
  de: "Deutsch",
};

export type Currency = "EUR" | "USD" | "RUB";

export const currencyByLocale: Record<Locale, Currency> = {
  en: "USD",
  ru: "RUB",
  de: "EUR",
};

// EUR is the base currency in the DB (priceCents stored in EUR cents).
// These are static rates used only for display; for production wire a real FX feed.
export const fxFromEur: Record<Currency, number> = {
  EUR: 1,
  USD: 1.08,
  RUB: 95.0,
};

export const currencySymbol: Record<Currency, string> = {
  EUR: "€",
  USD: "$",
  RUB: "₽",
};

export function formatPrice(
  eurCents: number,
  currency: Currency,
  locale: Locale,
): string {
  const eur = eurCents / 100;
  const value = eur * fxFromEur[currency];
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "RUB" ? 0 : 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currencySymbol[currency]}`;
  }
}

function intlLocale(l: Locale): string {
  if (l === "en") return "en-US";
  if (l === "ru") return "ru-RU";
  return "de-DE";
}
