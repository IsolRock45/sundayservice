import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { RegisterForm } from "@/components/site/RegisterForm";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  return <RegisterForm locale={rawLocale as Locale} />;
}
