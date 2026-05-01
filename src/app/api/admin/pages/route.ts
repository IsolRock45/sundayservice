import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

const Localized = z.object({
  en: z.string().default(""),
  ru: z.string().default(""),
  de: z.string().default(""),
});

const ColorVariant = z.object({
  name: Localized,
  hex: z.string(),
  image: z.string(),
});

const Body = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/),
  title: Localized,
  description: Localized,
  priceCents: z.number().int().min(0),
  coverImage: z.string().min(1),
  colors: z.array(ColorVariant).default([]),
  sizes: z.array(z.string()).default([]),
  active: z.boolean().default(true),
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

  const data = parsed.data;
  const exists = await prisma.page.findUnique({ where: { slug: data.slug } });
  if (exists) {
    return NextResponse.json(
      { ok: false, error: "Slug already exists" },
      { status: 409 },
    );
  }

  const page = await prisma.page.create({
    data: {
      slug: data.slug,
      title: JSON.stringify(data.title),
      description: JSON.stringify(data.description),
      priceCents: data.priceCents,
      coverImage: data.coverImage,
      colors: JSON.stringify(data.colors),
      sizes: JSON.stringify(data.sizes),
      active: data.active,
    },
  });
  return NextResponse.json({ ok: true, id: page.id });
}
