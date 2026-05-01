"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  type Currency,
  type Locale,
  currencyByLocale,
  formatPrice as fmt,
} from "@/i18n/config";

type Ctx = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  format: (eurCents: number) => string;
  locale: Locale;
};

const CurrencyContext = createContext<Ctx | null>(null);

export function CurrencyProvider({
  children,
  locale,
  initialCurrency,
}: {
  children: ReactNode;
  locale: Locale;
  initialCurrency?: Currency;
}) {
  const [currency, setCurrencyState] = useState<Currency>(
    initialCurrency ?? currencyByLocale[locale],
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const stored = window.localStorage.getItem("preferred-currency");
    if (stored === "EUR" || stored === "USD" || stored === "RUB") {
      setCurrencyState(stored);
    }
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    if (typeof document !== "undefined") {
      window.localStorage.setItem("preferred-currency", c);
      document.cookie = `preferred-currency=${c}; path=/; max-age=${60 * 60 * 24 * 365}`;
    }
  }, []);

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      format: (eurCents: number) => fmt(eurCents, currency, locale),
      locale,
    }),
    [currency, setCurrency, locale],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
