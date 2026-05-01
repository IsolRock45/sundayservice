import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

const Body = z.object({
  code: z.string().min(1),
  percent: z.number().int().min(1).max(100),
  pageId: z.string().nullable().optional(),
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
  const existing = await prisma.promo.findUnique({
    where: { code: data.code.toUpperCase() },
  });
  if (existing) {
    return NextResponse.json(
      { ok: false, error: "Code already exists" },
      { status: 409 },
    );
  }
  const promo = await prisma.promo.create({
    data: {
      code: data.code.toUpperCase(),
      percent: data.percent,
      pageId: data.pageId ?? null,
      active: data.active,
    },
  });
  return NextResponse.json({ ok: true, id: promo.id });
}
