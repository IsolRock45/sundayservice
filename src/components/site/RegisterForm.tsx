"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";

export function RegisterForm({ locale }: { locale: Locale }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Registration failed.");
        return;
      }
      const signin = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (signin?.error) {
        setError("Registered, but sign-in failed.");
        return;
      }
      router.push(`/${locale}/account`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{t("registerTitle")}</h1>
      <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
        <label className="block">
          <span className="label">{t("name")}</span>
          <input
            required
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="label">{t("email")}</span>
          <input
            required
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="label">{t("password")}</span>
          <input
            required
            type="password"
            minLength={6}
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {t("submit")}
        </button>
        <p className="text-sm text-ink-muted">
          {t("haveAccount")}{" "}
          <Link href={`/${locale}/login`} className="underline">
            {t("loginTitle")}
          </Link>
        </p>
      </form>
    </div>
  );
}
