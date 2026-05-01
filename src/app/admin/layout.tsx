import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata = {
  title: "Admin · Sunday Service",
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    redirect("/en/login?next=/admin");
  }
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user || user.role !== "ADMIN") {
    redirect("/en");
  }

  return (
    <AuthProvider>
      <div className="min-h-screen bg-sand-50">
        <header className="border-b border-ink/5 bg-white">
          <div className="container-page flex items-center justify-between py-3">
            <Link href="/admin" className="text-base font-semibold tracking-tight">
              Sunday Service · Admin
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/admin/pages" className="hover:text-forest-600">
                Landings
              </Link>
              <Link href="/admin/promos" className="hover:text-forest-600">
                Promos
              </Link>
              <Link href="/admin/settings" className="hover:text-forest-600">
                Settings
              </Link>
              <Link href="/en" className="btn-secondary px-3 py-1 text-xs">
                View site
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </AuthProvider>
  );
}
