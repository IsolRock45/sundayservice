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
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  title: Localized,
  description: Localized,
  priceCents: z.number().int().min(0),
  coverImage: z.string().min(1),
  colors: z.array(ColorVariant).default([]),
  sizes: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await params;

  const json = await req.json().catch(() => null);
  const parsed = Body.partial().safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.slug) {
    const conflict = await prisma.page.findFirst({
      where: { slug: data.slug, NOT: { id } },
    });
    if (conflict) {
      return NextResponse.json(
        { ok: false, error: "Slug already exists" },
        { status: 409 },
      );
    }
  }

  const page = await prisma.page.update({
    where: { id },
    data: {
      slug: data.slug,
      title: data.title ? JSON.stringify(data.title) : undefined,
      description: data.description ? JSON.stringify(data.description) : undefined,
      priceCents: data.priceCents,
      coverImage: data.coverImage,
      colors: data.colors ? JSON.stringify(data.colors) : undefined,
      sizes: data.sizes ? JSON.stringify(data.sizes) : undefined,
      active: data.active,
    },
  });
  return NextResponse.json({ ok: true, id: page.id });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await params;

  // Cascade-deleting pages that have orders attached can break order history; instead,
  // we just deactivate.
  await prisma.page.update({ where: { id }, data: { active: false } });
  return NextResponse.json({ ok: true });
}
