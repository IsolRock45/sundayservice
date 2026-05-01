"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/components/CurrencyProvider";
import { useCart } from "@/store/cart";
import { locales, localeNames, type Currency, type Locale } from "@/i18n/config";

export function Header({
  locale,
  brandName,
  tagline,
}: {
  locale: Locale;
  brandName: string;
  tagline: string;
}) {
  const t = useTranslations("common");
  const pathname = usePathname();
  const { currency, setCurrency } = useCurrency();
  const cartCount = useCart((s) => s.items.reduce((acc, i) => acc + i.quantity, 0));
  const { data: session } = useSession();

  const switchLocale = (next: Locale) => {
    if (!pathname) return `/${next}`;
    const segments = pathname.split("/");
    if (locales.includes(segments[1] as Locale)) {
      segments[1] = next;
      return segments.join("/") || `/${next}`;
    }
    return `/${next}${pathname}`;
  };

  return (
    <header className="border-b border-ink/5 bg-sand-50/80 backdrop-blur sticky top-0 z-30">
      <div className="container-page flex items-center justify-between py-4">
        <Link href={`/${locale}`} className="flex flex-col leading-none">
          <span className="text-lg font-semibold tracking-tight">{brandName}</span>
          <span className="text-xs text-ink-muted">{tagline}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href={`/${locale}`} className="hover:text-forest-600">
            {t("shop")}
          </Link>
          {session?.user?.role === "ADMIN" && (
            <Link href="/admin" className="hover:text-forest-600">
              {t("admin")}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 text-sm">
          <select
            aria-label={t("language")}
            className="rounded-full border border-ink/10 bg-white px-2 py-1 text-xs"
            value={locale}
            onChange={(e) => {
              window.location.href = switchLocale(e.target.value as Locale);
            }}
          >
            {locales.map((l) => (
              <option key={l} value={l}>
                {localeNames[l]}
              </option>
            ))}
          </select>
          <select
            aria-label={t("currency")}
            className="rounded-full border border-ink/10 bg-white px-2 py-1 text-xs"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
          >
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
            <option value="RUB">RUB</option>
          </select>

          {session ? (
            <>
              <Link href={`/${locale}/account`} className="btn-ghost px-3">
                {t("account")}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: `/${locale}` })}
                className="btn-ghost px-3"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <Link href={`/${locale}/login`} className="btn-ghost px-3">
              {t("login")}
            </Link>
          )}

          <Link href={`/${locale}/cart`} className="btn-secondary relative">
            {t("cart")}
            {cartCount > 0 && (
              <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] text-sand-50">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
