import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { defaultLocale, locales, type Locale } from "@/i18n/config";

const intl = createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
});

// Map a country code (ISO-3166 alpha-2) to a default currency.
function currencyForCountry(country: string | null | undefined): "EUR" | "USD" | "RUB" {
  if (!country) return "EUR";
  const upper = country.toUpperCase();
  if (upper === "RU" || upper === "BY" || upper === "KZ") return "RUB";
  if (upper === "US" || upper === "CA" || upper === "MX") return "USD";
  return "EUR";
}

// Map a country code to a preferred locale for first-visit guess.
function localeForCountry(country: string | null | undefined): Locale | null {
  if (!country) return null;
  const upper = country.toUpperCase();
  if (upper === "RU" || upper === "BY" || upper === "KZ" || upper === "UA") return "ru";
  if (upper === "DE" || upper === "AT" || upper === "CH") return "de";
  return null;
}

export default function middleware(req: NextRequest) {
  const country =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-country") ||
    null;

  // If user is hitting `/` with no locale prefix and a known country maps to a locale,
  // rewrite to that locale before next-intl falls back to default.
  const url = req.nextUrl;
  if (url.pathname === "/") {
    const guess = localeForCountry(country);
    if (guess && guess !== defaultLocale) {
      const redirected = req.nextUrl.clone();
      redirected.pathname = `/${guess}`;
      const res = NextResponse.redirect(redirected);
      res.cookies.set("preferred-currency", currencyForCountry(country), {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
      return res;
    }
  }

  const res = intl(req);
  // Persist a currency cookie so the client can read it without doing IP lookup.
  if (!req.cookies.get("preferred-currency")) {
    res.cookies.set("preferred-currency", currencyForCountry(country), {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export const config = {
  // Run middleware on everything except api routes, the admin section,
  // Next internals and static files.
  matcher: ["/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
