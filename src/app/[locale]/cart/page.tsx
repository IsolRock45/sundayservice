import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { CartView } from "@/components/site/CartView";

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  return <CartView locale={rawLocale as Locale} />;
}
