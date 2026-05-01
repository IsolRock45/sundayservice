import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseLocalized, pickLocalized } from "@/lib/cms";
import { PromoRowActions } from "@/components/admin/PromoRowActions";

export default async function AdminPromos() {
  const [promos, pages] = await Promise.all([
    prisma.promo.findMany({
      orderBy: { createdAt: "desc" },
      include: { page: true },
    }),
    prisma.page.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const pageOptions = pages.map((p) => ({
    id: p.id,
    title: pickLocalized(parseLocalized(p.title), "en"),
  }));

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Promo codes</h1>
        <Link href="/admin/promos/new" className="btn-primary">
          + New promo
        </Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand-100 text-left text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Percent</th>
              <th className="px-4 py-3">Linked landing</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {promos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  No promo codes yet.
                </td>
              </tr>
            )}
            {promos.map((p) => {
              const linked = p.page
                ? pickLocalized(parseLocalized(p.page.title), "en")
                : "All landings";
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono">{p.code}</td>
                  <td className="px-4 py-3">{p.percent}%</td>
                  <td className="px-4 py-3 text-ink-muted">{linked}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        p.active
                          ? "rounded-full bg-forest-500/15 px-2 py-0.5 text-xs text-forest-700"
                          : "rounded-full bg-ink/10 px-2 py-0.5 text-xs text-ink-muted"
                      }
                    >
                      {p.active ? "active" : "off"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <PromoRowActions
                      id={p.id}
                      active={p.active}
                      pages={pageOptions}
                      initial={{
                        code: p.code,
                        percent: p.percent,
                        pageId: p.pageId,
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
