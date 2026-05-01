import type { Locale } from "@/i18n/config";

export type LocalizedString = { ru: string; en: string; de: string };

export type ColorVariant = {
  name: LocalizedString;
  hex: string;
  image: string;
};

export type PageView = {
  id: string;
  slug: string;
  title: LocalizedString;
  description: LocalizedString;
  priceCents: number;
  coverImage: string;
  colors: ColorVariant[];
  sizes: string[];
  active: boolean;
};

export function parseLocalized(value: string): LocalizedString {
  try {
    const parsed = JSON.parse(value);
    return {
      ru: typeof parsed.ru === "string" ? parsed.ru : "",
      en: typeof parsed.en === "string" ? parsed.en : "",
      de: typeof parsed.de === "string" ? parsed.de : "",
    };
  } catch {
    // Plain string — use it for all locales.
    return { ru: value, en: value, de: value };
  }
}

export function pickLocalized(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru || value.de || "";
}

export function parseColors(raw: string): ColorVariant[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => typeof c === "object" && c !== null)
      .map((c: Record<string, unknown>) => {
        const nameRaw = c.name;
        let name: LocalizedString;
        if (typeof nameRaw === "string") {
          name = { ru: nameRaw, en: nameRaw, de: nameRaw };
        } else if (
          nameRaw &&
          typeof nameRaw === "object"
        ) {
          const n = nameRaw as Record<string, unknown>;
          name = {
            ru: typeof n.ru === "string" ? n.ru : "",
            en: typeof n.en === "string" ? n.en : "",
            de: typeof n.de === "string" ? n.de : "",
          };
        } else {
          name = { ru: "", en: "", de: "" };
        }
        return {
          name,
          hex: typeof c.hex === "string" ? c.hex : "#000000",
          image: typeof c.image === "string" ? c.image : "",
        };
      });
  } catch {
    return [];
  }
}

export function parseSizes(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String);
    return [];
  } catch {
    return [];
  }
}

export function pageToView(p: {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceCents: number;
  coverImage: string;
  colors: string;
  sizes: string;
  active: boolean;
}): PageView {
  return {
    id: p.id,
    slug: p.slug,
    title: parseLocalized(p.title),
    description: parseLocalized(p.description),
    priceCents: p.priceCents,
    coverImage: p.coverImage,
    colors: parseColors(p.colors),
    sizes: parseSizes(p.sizes),
    active: p.active,
  };
}
