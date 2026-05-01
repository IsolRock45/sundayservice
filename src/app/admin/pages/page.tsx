import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseLocalized, pickLocalized } from "@/lib/cms";

export default async function AdminPagesList() {
  const pages = await prisma.page.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Landings</h1>
        <Link href="/admin/pages/new" className="btn-primary">
          + New landing
        </Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand-100 text-left text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Price (EUR)</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {pages.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  No landings yet.
                </td>
              </tr>
            )}
            {pages.map((p) => {
              const title = pickLocalized(parseLocalized(p.title), "en");
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{title}</td>
                  <td className="px-4 py-3 text-ink-muted">{p.slug}</td>
                  <td className="px-4 py-3">{(p.priceCents / 100).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        p.active
                          ? "rounded-full bg-forest-500/15 px-2 py-0.5 text-xs text-forest-700"
                          : "rounded-full bg-ink/10 px-2 py-0.5 text-xs text-ink-muted"
                      }
                    >
                      {p.active ? "active" : "draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/pages/${p.id}`}
                      className="text-sm text-forest-600 hover:underline"
                    >
                      Edit
                    </Link>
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
