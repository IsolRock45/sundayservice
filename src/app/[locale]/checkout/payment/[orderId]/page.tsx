import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import { PaymentForm } from "@/components/site/PaymentForm";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}) {
  const { locale: rawLocale, orderId } = await params;
  setRequestLocale(rawLocale);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <PaymentForm
      locale={rawLocale as Locale}
      orderId={order.id}
      currency={order.currency}
      totalCents={order.totalCents}
      itemCount={order.items.reduce((acc, i) => acc + i.quantity, 0)}
    />
  );
}
