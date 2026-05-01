import { prisma } from "@/lib/prisma";

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: true },
  });

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Orders</h1>

      <div className="card mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand-100 text-left text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  No orders yet.
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 text-xs text-ink-muted">
                  {new Date(o.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{o.fullName}</div>
                  <div className="text-xs text-ink-muted">{o.email}</div>
                </td>
                <td className="px-4 py-3">
                  {o.items.reduce((acc, i) => acc + i.quantity, 0)}
                </td>
                <td className="px-4 py-3">
                  {(o.totalCents / 100).toFixed(2)} {o.currency}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      o.status === "PAID"
                        ? "rounded-full bg-forest-500/15 px-2 py-0.5 text-xs text-forest-700"
                        : "rounded-full bg-ink/10 px-2 py-0.5 text-xs text-ink-muted"
                    }
                  >
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
