"use client";

import { useCurrency } from "@/components/CurrencyProvider";

export function Price({ cents }: { cents: number }) {
  const { format } = useCurrency();
  return <span>{format(cents)}</span>;
}
