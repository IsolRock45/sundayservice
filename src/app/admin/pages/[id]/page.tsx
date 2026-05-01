import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageEditor } from "@/components/admin/PageEditor";
import { parseLocalized, parseColors, parseSizes } from "@/lib/cms";

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = await prisma.page.findUnique({ where: { id } });
  if (!p) notFound();

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Edit landing</h1>
      <PageEditor
        mode="edit"
        initial={{
          id: p.id,
          slug: p.slug,
          title: parseLocalized(p.title),
          description: parseLocalized(p.description),
          priceEur: (p.priceCents / 100).toFixed(2),
          coverImage: p.coverImage,
          colors: parseColors(p.colors),
          sizes: parseSizes(p.sizes),
          active: p.active,
        }}
      />
    </div>
  );
}
