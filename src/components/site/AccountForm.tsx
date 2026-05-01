"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";

type Profile = {
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zip: string;
};

export function AccountForm({
  locale: _locale,
  initial,
}: {
  locale: Locale;
  initial: Profile;
}) {
  const t = useTranslations("account");
  const tCheckout = useTranslations("checkout");
  const [form, setForm] = useState<Profile>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setMessage(j.error ?? "Could not save profile.");
        return;
      }
      setMessage("✓ saved");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-6">
      <h2 className="text-lg font-medium">{t("profile")}</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label={tCheckout("fullName")}>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label={tCheckout("phone")}>
          <input
            className="input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </Field>
        <Field label={tCheckout("country")}>
          <input
            className="input"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
          />
        </Field>
        <Field label={tCheckout("city")}>
          <input
            className="input"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </Field>
        <Field label={tCheckout("address")} className="md:col-span-2">
          <input
            className="input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </Field>
        <Field label={tCheckout("zip")}>
          <input
            className="input"
            value={form.zip}
            onChange={(e) => setForm({ ...form, zip: e.target.value })}
          />
        </Field>
      </div>
      {message && <p className="mt-4 text-sm text-forest-600">{message}</p>}
      <button type="submit" disabled={submitting} className="btn-primary mt-5">
        {t("save")}
      </button>
    </form>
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
