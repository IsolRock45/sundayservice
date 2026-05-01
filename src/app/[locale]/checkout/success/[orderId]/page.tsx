import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}) {
  const { locale: rawLocale, orderId } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) notFound();

  const t = await getTranslations({ locale, namespace: "checkout" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <div className="container-page py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{t("thanks")}</h1>
      <p className="mt-3 text-ink-muted">
        {t("orderId")}: <code className="rounded bg-sand-100 px-2 py-0.5">{order.id}</code>
      </p>
      <Link href={`/${locale}`} className="btn-primary mt-8">
        {tCommon("back")}
      </Link>
    </div>
  );
}
