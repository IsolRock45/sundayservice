import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const Body = z.object({
  code: z.string().min(1),
  pageIds: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
  }
  const code = parsed.data.code.trim().toUpperCase();
  const promo = await prisma.promo.findUnique({ where: { code } });
  if (!promo || !promo.active) {
    return NextResponse.json(
      { ok: false, error: "Code not found or inactive" },
      { status: 404 },
    );
  }
  if (promo.pageId) {
    const ids = parsed.data.pageIds ?? [];
    if (!ids.includes(promo.pageId)) {
      return NextResponse.json(
        { ok: false, error: "Code does not apply to your cart" },
        { status: 400 },
      );
    }
  }
  return NextResponse.json({
    ok: true,
    code: promo.code,
    percent: promo.percent,
    pageId: promo.pageId,
  });
}
