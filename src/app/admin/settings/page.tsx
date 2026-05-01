import { prisma } from "@/lib/prisma";
import { parseLocalized } from "@/lib/cms";
import { SettingsEditor } from "@/components/admin/SettingsEditor";

export default async function AdminSettings() {
  const s = await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Site settings</h1>
      <SettingsEditor
        initial={{
          brandName: parseLocalized(s.brandName),
          headerTagline: parseLocalized(s.headerTagline),
          heroTitle: parseLocalized(s.heroTitle),
          heroSubtitle: parseLocalized(s.heroSubtitle),
          footerText: parseLocalized(s.footerText),
        }}
      />
    </div>
  );
}
