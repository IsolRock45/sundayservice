import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

const Body = z.object({
  code: z.string().min(1).optional(),
  percent: z.number().int().min(1).max(100).optional(),
  pageId: z.string().nullable().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await params;

  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const data = parsed.data;
  if (data.code) {
    const conflict = await prisma.promo.findFirst({
      where: { code: data.code.toUpperCase(), NOT: { id } },
    });
    if (conflict) {
      return NextResponse.json(
        { ok: false, error: "Code already exists" },
        { status: 409 },
      );
    }
  }
  await prisma.promo.update({
    where: { id },
    data: {
      code: data.code?.toUpperCase(),
      percent: data.percent,
      pageId: data.pageId === undefined ? undefined : data.pageId,
      active: data.active,
    },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await params;
  await prisma.promo.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
