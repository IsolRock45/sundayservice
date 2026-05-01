"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCart } from "@/store/cart";
import { currencySymbol, type Currency, type Locale } from "@/i18n/config";

export function PaymentForm({
  locale,
  orderId,
  currency,
  totalCents,
  itemCount,
}: {
  locale: Locale;
  orderId: string;
  currency: string;
  totalCents: number;
  itemCount: number;
}) {
  const t = useTranslations("checkout");
  const router = useRouter();
  const clearCart = useCart((s) => s.clear);

  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const display = (() => {
    const c = (currency as Currency) || "EUR";
    const amount = totalCents / 100;
    try {
      return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : locale === "de" ? "de-DE" : "en-US", {
        style: "currency",
        currency: c,
        maximumFractionDigits: c === "RUB" ? 0 : 2,
      }).format(amount);
    } catch {
      return `${amount.toFixed(2)} ${currencySymbol[c] ?? c}`;
    }
  })();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (card.replace(/\s+/g, "").length < 12) {
      setError("Card number looks invalid.");
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch(`/api/orders/${orderId}/pay`, { method: "POST" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Payment failed.");
        return;
      }
      clearCart();
      router.push(`/${locale}/checkout/success/${orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("payment")}</h1>
      <p className="mt-2 text-sm text-ink-muted">{t("paymentMock")}</p>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card p-6">
          <div className="space-y-4">
            <label className="block">
              <span className="label">{t("card")}</span>
              <input
                required
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                className="input tracking-widest"
                value={card}
                onChange={(e) => setCard(formatCard(e.target.value))}
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="label">{t("expiry")}</span>
                <input
                  required
                  placeholder="12/29"
                  className="input"
                  value={exp}
                  onChange={(e) => setExp(formatExpiry(e.target.value))}
                />
              </label>
              <label className="block">
                <span className="label">{t("cvc")}</span>
                <input
                  required
                  inputMode="numeric"
                  placeholder="123"
                  className="input"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
              </label>
            </div>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        <aside className="card h-max p-5">
          <div className="text-sm text-ink-muted">
            {itemCount} × items
          </div>
          <div className="mt-2 text-3xl font-semibold">{display}</div>
          <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full">
            {t("pay")}
          </button>
        </aside>
      </form>
    </div>
  );
}

function formatCard(v: string): string {
  const digits = v.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(v: string): string {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}
