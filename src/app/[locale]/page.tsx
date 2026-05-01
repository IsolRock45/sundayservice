import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { type Locale } from "@/i18n/config";
import { pageToView, parseLocalized, pickLocalized } from "@/lib/cms";
import { Price } from "@/components/Price";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;

  const [pages, settings, t] = await Promise.all([
    prisma.page.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
    getTranslations({ locale, namespace: "home" }),
  ]);

  const heroTitle = settings ? parseLocalized(settings.heroTitle) : null;
  const heroSubtitle = settings ? parseLocalized(settings.heroSubtitle) : null;
  const views = pages.map(pageToView);

  return (
    <div className="container-page py-10">
      <section className="mb-12">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          {heroTitle ? pickLocalized(heroTitle, locale) : ""}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-muted">
          {heroSubtitle ? pickLocalized(heroSubtitle, locale) : ""}
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {views.map((p) => (
          <Link
            key={p.id}
            href={`/${locale}/p/${p.slug}`}
            className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="aspect-[4/5] overflow-hidden bg-sand-100">
              <img
                src={p.coverImage}
                alt={pickLocalized(p.title, locale)}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-4">
              <div>
                <div className="text-base font-medium leading-tight">
                  {pickLocalized(p.title, locale)}
                </div>
                <div className="mt-1 text-sm text-ink-muted">
                  {t("from")} <Price cents={p.priceCents} />
                </div>
              </div>
              <span className="btn-secondary px-3 py-1 text-xs">{t("open")}</span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
