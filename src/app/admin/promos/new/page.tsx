import { prisma } from "@/lib/prisma";
import { parseLocalized, pickLocalized } from "@/lib/cms";
import { NewPromoForm } from "@/components/admin/NewPromoForm";

export default async function AdminNewPromo() {
  const pages = await prisma.page.findMany({ orderBy: { createdAt: "desc" } });
  const pageOptions = pages.map((p) => ({
    id: p.id,
    title: pickLocalized(parseLocalized(p.title), "en"),
  }));
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">New promo code</h1>
      <NewPromoForm pages={pageOptions} />
    </div>
  );
}
