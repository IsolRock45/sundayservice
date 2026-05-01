import { setRequestLocale } from "next-intl/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import { CheckoutForm } from "@/components/site/CheckoutForm";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);

  const session = await getServerSession(authOptions);
  let prefill = null;
  if (session?.user?.email) {
    const u = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (u) {
      prefill = {
        fullName: u.name ?? "",
        email: u.email,
        phone: u.phone ?? "",
        address: u.address ?? "",
        city: u.city ?? "",
        country: u.country ?? "",
        zip: u.zip ?? "",
      };
    }
  }

  return <CheckoutForm locale={rawLocale as Locale} prefill={prefill} />;
}
