import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminHome() {
  const [pageCount, promoCount, orderCount] = await Promise.all([
    prisma.page.count(),
    prisma.promo.count(),
    prisma.order.count(),
  ]);

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Landings" value={pageCount} href="/admin/pages" />
        <Stat label="Promo codes" value={promoCount} href="/admin/promos" />
        <Stat label="Orders" value={orderCount} href="/admin/orders" />
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="text-xs uppercase tracking-wide text-ink-muted">{label}</div>
      <div className="mt-1 text-3xl font-semibold">{value}</div>
    </Link>
  );
}
