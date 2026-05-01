import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { LoginForm } from "@/components/site/LoginForm";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  return <LoginForm locale={rawLocale as Locale} />;
}
