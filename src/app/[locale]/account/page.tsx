import { redirect } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";
import { AccountForm } from "@/components/site/AccountForm";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect(`/${locale}/login`);
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 20, include: { items: true } },
    },
  });
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations({ locale, namespace: "account" });

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <AccountForm
          locale={locale}
          initial={{
            name: user.name ?? "",
            phone: user.phone ?? "",
            address: user.address ?? "",
            city: user.city ?? "",
            country: user.country ?? "",
            zip: user.zip ?? "",
          }}
        />

        <div className="card p-6">
          <h2 className="text-lg font-medium">{t("orders")}</h2>
          {user.orders.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">{t("noOrders")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/5 text-sm">
              {user.orders.map((o) => (
                <li key={o.id} className="py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-mono text-xs">{o.id}</div>
                      <div className="text-xs text-ink-muted">
                        {o.items.reduce((acc, i) => acc + i.quantity, 0)} ·{" "}
                        {new Date(o.createdAt).toLocaleString(locale)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div>
                        {(o.totalCents / 100).toFixed(2)} {o.currency}
                      </div>
                      <div className="text-xs text-ink-muted">{o.status}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
