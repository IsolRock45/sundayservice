"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCart } from "@/store/cart";
import { useCurrency } from "@/components/CurrencyProvider";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

type ColorOption = { name: string; hex: string; image: string };

export function LandingDetail({
  locale,
  slug,
  pageId,
  title,
  description,
  priceCents,
  coverImage,
  colors,
  sizes,
}: {
  locale: Locale;
  slug: string;
  pageId: string;
  title: string;
  description: string;
  priceCents: number;
  coverImage: string;
  colors: ColorOption[];
  sizes: string[];
}) {
  const t = useTranslations("page");
  const router = useRouter();
  const { format } = useCurrency();
  const add = useCart((s) => s.add);

  const [colorIdx, setColorIdx] = useState(colors.length > 0 ? 0 : -1);
  const [size, setSize] = useState<string | null>(sizes[0] ?? null);

  const activeImage = useMemo(() => {
    if (colorIdx >= 0 && colors[colorIdx]?.image) return colors[colorIdx].image;
    return coverImage;
  }, [colorIdx, colors, coverImage]);

  const activeColor = colorIdx >= 0 ? colors[colorIdx] : null;

  const onAdd = () => {
    if (sizes.length > 0 && !size) {
      alert(t("selectSize"));
      return;
    }
    const lineId = `${pageId}::${activeColor?.name ?? "_"}::${size ?? "_"}`;
    add({
      lineId,
      pageId,
      slug,
      title,
      image: activeImage,
      unitCents: priceCents,
      color: activeColor?.name ?? null,
      size,
    });
  };

  const onBuy = () => {
    if (sizes.length > 0 && !size) {
      alert(t("selectSize"));
      return;
    }
    onAdd();
    router.push(`/${locale}/cart`);
  };

  return (
    <div className="container-page py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="aspect-[4/5] bg-sand-100">
            <img
              key={activeImage}
              src={activeImage}
              alt={title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
          <div className="mt-2 text-2xl font-medium">{format(priceCents)}</div>

          <p className="mt-6 whitespace-pre-line text-ink-muted">{description}</p>

          {colors.length > 0 && (
            <div className="mt-8">
              <div className="label">{t("color")}</div>
              <div className="flex flex-wrap gap-2">
                {colors.map((c, i) => {
                  const selected = i === colorIdx;
                  return (
                    <button
                      key={`${c.name}-${i}`}
                      type="button"
                      onClick={() => setColorIdx(i)}
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition",
                        selected
                          ? "border-ink bg-ink text-sand-50"
                          : "border-ink/15 bg-white text-ink hover:border-ink/40",
                      )}
                    >
                      <span
                        className="inline-block h-4 w-4 rounded-full border border-ink/10"
                        style={{ background: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="mt-6">
              <div className="label">{t("size")}</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const selected = s === size;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "min-w-12 rounded-full border px-3 py-1.5 text-sm transition",
                        selected
                          ? "border-ink bg-ink text-sand-50"
                          : "border-ink/15 bg-white text-ink hover:border-ink/40",
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={onBuy} className="btn-primary flex-1">
              {t("buyNow")}
            </button>
            <button type="button" onClick={onAdd} className="btn-secondary flex-1">
              {t("addToCart")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
