"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useCart, computeTotals } from "@/store/cart";
import { useCurrency } from "@/components/CurrencyProvider";
import type { Locale } from "@/i18n/config";

export function CartView({ locale }: { locale: Locale }) {
  const t = useTranslations("cart");
  const items = useCart((s) => s.items);
  const promo = useCart((s) => s.promo);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const setPromo = useCart((s) => s.setPromo);
  const { format } = useCurrency();

  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  // Avoid hydration flicker: only render the cart on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const totals = computeTotals(items, promo);

  if (!mounted) {
    return <div className="container-page py-10">…</div>;
  }

  const applyPromo = async () => {
    setPromoError(null);
    if (!code.trim()) return;
    setPromoLoading(true);
    try {
      const pageIds = items.map((i) => i.pageId);
      const r = await fetch("/api/promo/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase(), pageIds }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setPromoError(j.error ?? "Invalid code");
        return;
      }
      setPromo({ code: j.code, percent: j.percent, pageId: j.pageId ?? null });
      setCode("");
    } finally {
      setPromoLoading(false);
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>

      {items.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="text-ink-muted">{t("empty")}</p>
          <Link href={`/${locale}`} className="btn-primary mt-6">
            {t("continue")}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="card divide-y divide-ink/5">
            {items.map((it) => (
              <li key={it.lineId} className="flex gap-4 p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                  <img src={it.image} alt={it.title} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col">
                  <Link
                    href={`/${locale}/p/${it.slug}`}
                    className="text-base font-medium leading-tight hover:underline"
                  >
                    {it.title}
                  </Link>
                  <div className="mt-1 text-xs text-ink-muted">
                    {[it.color, it.size].filter(Boolean).join(" · ")}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="h-7 w-7 rounded-full border border-ink/15 hover:bg-sand-100"
                        onClick={() => setQty(it.lineId, it.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center text-sm">{it.quantity}</span>
                      <button
                        type="button"
                        className="h-7 w-7 rounded-full border border-ink/15 hover:bg-sand-100"
                        onClick={() => setQty(it.lineId, it.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <div className="text-sm font-medium">
                      {format(it.unitCents * it.quantity)}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(it.lineId)}
                      className="text-xs text-ink-muted hover:text-ink"
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="card h-max p-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">{t("subtotal")}</span>
                <span>{format(totals.subtotalCents)}</span>
              </div>
              {totals.volumePercent > 0 && (
                <div className="flex justify-between text-forest-600">
                  <span>
                    {t("discount")} ({totals.volumePercent}%)
                  </span>
                  <span>− {format(totals.volumeDiscountCents)}</span>
                </div>
              )}
              {promo && (
                <div className="flex justify-between text-forest-600">
                  <span>
                    {t("promoDiscount")} {promo.code} ({promo.percent}%)
                    <button
                      type="button"
                      onClick={() => setPromo(null)}
                      className="ml-2 text-xs text-ink-muted underline"
                    >
                      ×
                    </button>
                  </span>
                  <span>− {format(totals.promoDiscountCents)}</span>
                </div>
              )}
              <div className="mt-3 border-t border-ink/10 pt-3 text-base font-semibold">
                <div className="flex justify-between">
                  <span>{t("total")}</span>
                  <span>{format(totals.totalCents)}</span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-ink-muted">{t("discountHint")}</p>

            <div className="mt-4 flex gap-2">
              <input
                className="input"
                placeholder={t("promoPlaceholder")}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button
                type="button"
                onClick={applyPromo}
                disabled={promoLoading}
                className="btn-secondary"
              >
                {t("applyPromo")}
              </button>
            </div>
            {promoError && (
              <p className="mt-2 text-xs text-red-600">{promoError}</p>
            )}

            <Link
              href={`/${locale}/checkout`}
              className="btn-primary mt-5 w-full"
            >
              {t("checkout")}
            </Link>
            <Link href={`/${locale}`} className="btn-ghost mt-2 w-full">
              {t("continue")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
