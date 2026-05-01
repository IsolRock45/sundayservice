import "./globals.css";
import type { ReactNode } from "react";

// Root layout that just passes through; the localized layout under `[locale]` provides <html>.
// However Next requires a root layout, so we render a minimal <html>/<body> here for routes
// that aren't localized (e.g. /api/* are handled separately, and admin lives under /admin).
export const metadata = {
  title: "Sunday Service",
  description: "Landing-page CMS",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
