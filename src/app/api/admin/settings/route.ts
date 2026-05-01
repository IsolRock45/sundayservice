import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

const Localized = z.object({
  en: z.string().default(""),
  ru: z.string().default(""),
  de: z.string().default(""),
});

const Body = z.object({
  brandName: Localized,
  headerTagline: Localized,
  heroTitle: Localized,
  heroSubtitle: Localized,
  footerText: Localized,
});

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {
      brandName: JSON.stringify(parsed.data.brandName),
      headerTagline: JSON.stringify(parsed.data.headerTagline),
      heroTitle: JSON.stringify(parsed.data.heroTitle),
      heroSubtitle: JSON.stringify(parsed.data.heroSubtitle),
      footerText: JSON.stringify(parsed.data.footerText),
    },
    create: {
      id: "singleton",
      brandName: JSON.stringify(parsed.data.brandName),
      headerTagline: JSON.stringify(parsed.data.headerTagline),
      heroTitle: JSON.stringify(parsed.data.heroTitle),
      heroSubtitle: JSON.stringify(parsed.data.heroSubtitle),
      footerText: JSON.stringify(parsed.data.footerText),
    },
  });
  return NextResponse.json({ ok: true });
}
