import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { prisma } from "@/lib/prisma";
import { parseLocalized } from "@/lib/cms";
import { cookies } from "next/headers";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!(locales as readonly string[]).includes(rawLocale)) {
    notFound();
  }
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const [messages, settings] = await Promise.all([
    getMessages(),
    prisma.siteSettings.upsert({
      where: { id: "singleton" },
      update: {},
      create: { id: "singleton" },
    }),
  ]);

  const headerTagline = parseLocalized(settings.headerTagline);
  const brandName = parseLocalized(settings.brandName);
  const footerText = parseLocalized(settings.footerText);

  const cookieStore = await cookies();
  const initialCurrency =
    (cookieStore.get("preferred-currency")?.value as
      | "EUR"
      | "USD"
      | "RUB"
      | undefined) ?? undefined;

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AuthProvider>
        <CurrencyProvider locale={locale} initialCurrency={initialCurrency}>
          <div className="flex min-h-screen flex-col">
            <Header
              locale={locale}
              brandName={brandName[locale]}
              tagline={headerTagline[locale]}
            />
            <main className="flex-1">{children}</main>
            <Footer text={footerText[locale]} brand={brandName[locale]} />
          </div>
        </CurrencyProvider>
      </AuthProvider>
    </NextIntlClientProvider>
  );
}
