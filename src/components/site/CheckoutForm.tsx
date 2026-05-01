"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCart, computeTotals } from "@/store/cart";
import { useCurrency } from "@/components/CurrencyProvider";
import type { Locale } from "@/i18n/config";

type Prefill = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zip: string;
} | null;

export function CheckoutForm({
  locale,
  prefill,
}: {
  locale: Locale;
  prefill: Prefill;
}) {
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const items = useCart((s) => s.items);
  const promo = useCart((s) => s.promo);
  const { format, currency } = useCurrency();
  const totals = computeTotals(items, promo);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [form, setForm] = useState({
    fullName: prefill?.fullName ?? "",
    email: prefill?.email ?? "",
    phone: prefill?.phone ?? "",
    address: prefill?.address ?? "",
    city: prefill?.city ?? "",
    country: prefill?.country ?? "",
    zip: prefill?.zip ?? "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!mounted) return <div className="container-page py-10">…</div>;

  if (items.length === 0) {
    return (
      <div className="container-page py-10">
        <div className="card p-10 text-center">
          <p className="text-ink-muted">{tCart("empty")}</p>
          <Link href={`/${locale}`} className="btn-primary mt-6">
            {tCommon("back")}
          </Link>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            pageId: i.pageId,
            color: i.color,
            size: i.size,
            quantity: i.quantity,
          })),
          promoCode: promo?.code ?? null,
          currency,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Could not place order.");
        return;
      }
      router.push(`/${locale}/checkout/payment/${j.orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          <h2 className="text-lg font-medium">{t("shipping")}</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={t("fullName")}>
              <input
                required
                className="input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Field>
            <Field label={t("email")}>
              <input
                required
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label={t("phone")}>
              <input
                required
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label={t("country")}>
              <input
                required
                className="input"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </Field>
            <Field label={t("address")} className="md:col-span-2">
              <input
                required
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Field>
            <Field label={t("city")}>
              <input
                required
                className="input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </Field>
            <Field label={t("zip")}>
              <input
                required
                className="input"
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
              />
            </Field>
            <Field label={t("notes")} className="md:col-span-2">
              <textarea
                className="input min-h-24"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <aside className="card h-max p-5">
          <ul className="divide-y divide-ink/5">
            {items.map((i) => (
              <li key={i.lineId} className="flex items-center gap-3 py-3">
                <div className="h-12 w-12 overflow-hidden rounded-lg bg-sand-100">
                  <img src={i.image} alt={i.title} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 text-sm">
                  <div className="font-medium leading-tight">{i.title}</div>
                  <div className="text-xs text-ink-muted">
                    × {i.quantity} · {[i.color, i.size].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="text-sm">{format(i.unitCents * i.quantity)}</div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">{tCart("subtotal")}</span>
              <span>{format(totals.subtotalCents)}</span>
            </div>
            {totals.volumePercent > 0 && (
              <div className="flex justify-between text-forest-600">
                <span>
                  {tCart("discount")} ({totals.volumePercent}%)
                </span>
                <span>− {format(totals.volumeDiscountCents)}</span>
              </div>
            )}
            {promo && (
              <div className="flex justify-between text-forest-600">
                <span>
                  {tCart("promoDiscount")} {promo.code} ({promo.percent}%)
                </span>
                <span>− {format(totals.promoDiscountCents)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold">
              <span>{tCart("total")}</span>
              <span>{format(totals.totalCents)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-5 w-full"
          >
            {t("continueToPayment")}
          </button>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
