import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applyPercent, volumeDiscountPercent } from "@/lib/discount";
import { fxFromEur } from "@/i18n/config";
import { pickLocalized, parseLocalized } from "@/lib/cms";

const Body = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  zip: z.string().min(1),
  notes: z.string().optional(),
  promoCode: z.string().nullable().optional(),
  currency: z.enum(["EUR", "USD", "RUB"]).default("EUR"),
  items: z
    .array(
      z.object({
        pageId: z.string(),
        color: z.string().nullable(),
        size: z.string().nullable(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const data = parsed.data;
  const session = await getServerSession(authOptions);

  // Reload all referenced pages (server-side authoritative pricing).
  const pageIds = data.items.map((i) => i.pageId);
  const pages = await prisma.page.findMany({ where: { id: { in: pageIds } } });
  if (pages.length !== new Set(pageIds).size) {
    return NextResponse.json(
      { ok: false, error: "Some products are no longer available" },
      { status: 400 },
    );
  }
  const pageById = new Map(pages.map((p) => [p.id, p]));

  // Compute totals in EUR cents.
  let subtotalEur = 0;
  let totalQty = 0;
  for (const it of data.items) {
    const page = pageById.get(it.pageId);
    if (!page) {
      return NextResponse.json({ ok: false, error: "Product missing" }, { status: 400 });
    }
    subtotalEur += page.priceCents * it.quantity;
    totalQty += it.quantity;
  }
  const volumePct = volumeDiscountPercent(totalQty);
  const volumeDiscount = applyPercent(subtotalEur, volumePct);

  let promoPct = 0;
  let promoDiscount = 0;
  let resolvedPromoCode: string | null = null;
  if (data.promoCode) {
    const promo = await prisma.promo.findUnique({
      where: { code: data.promoCode.trim().toUpperCase() },
    });
    if (promo && promo.active) {
      const eligibleSubtotal = promo.pageId
        ? data.items
            .filter((i) => i.pageId === promo.pageId)
            .reduce((acc, i) => {
              const p = pageById.get(i.pageId);
              return acc + (p?.priceCents ?? 0) * i.quantity;
            }, 0)
        : subtotalEur;
      promoPct = promo.percent;
      promoDiscount = applyPercent(eligibleSubtotal, promoPct);
      resolvedPromoCode = promo.code;
    }
  }
  const totalEur = Math.max(0, subtotalEur - volumeDiscount - promoDiscount);

  // Convert to display currency.
  const fx = fxFromEur[data.currency];
  const toCents = (eurCents: number) => Math.round(eurCents * fx);

  // Resolve user.
  let userId: string | null = null;
  if (session?.user?.email) {
    const u = await prisma.user.findUnique({ where: { email: session.user.email } });
    userId = u?.id ?? null;
  }

  const order = await prisma.order.create({
    data: {
      userId,
      guestEmail: userId ? null : data.email,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      country: data.country,
      zip: data.zip,
      currency: data.currency,
      subtotalCents: toCents(subtotalEur),
      discountCents: toCents(volumeDiscount + promoDiscount),
      totalCents: toCents(totalEur),
      promoCode: resolvedPromoCode,
      discountPercent: volumePct,
      notes: data.notes ?? null,
      items: {
        create: data.items.map((i) => {
          const p = pageById.get(i.pageId)!;
          const titleObj = parseLocalized(p.title);
          return {
            pageId: i.pageId,
            titleSnapshot: pickLocalized(titleObj, "en"),
            color: i.color,
            size: i.size,
            unitCents: toCents(p.priceCents),
            quantity: i.quantity,
          };
        }),
      },
    },
  });

  return NextResponse.json({ ok: true, orderId: order.id });
}
