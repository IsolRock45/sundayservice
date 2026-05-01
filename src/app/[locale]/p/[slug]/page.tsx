import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { type Locale } from "@/i18n/config";
import { pageToView, pickLocalized } from "@/lib/cms";
import { LandingDetail } from "@/components/site/LandingDetail";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;

  const page = await prisma.page.findUnique({ where: { slug } });
  if (!page || !page.active) notFound();

  const view = pageToView(page);
  const title = pickLocalized(view.title, locale);
  const description = pickLocalized(view.description, locale);

  return (
    <LandingDetail
      locale={locale}
      slug={view.slug}
      pageId={view.id}
      title={title}
      description={description}
      priceCents={view.priceCents}
      coverImage={view.coverImage}
      colors={view.colors.map((c) => ({
        name: c.name[locale] || c.name.en || c.name.ru,
        hex: c.hex,
        image: c.image,
      }))}
      sizes={view.sizes}
    />
  );
}
