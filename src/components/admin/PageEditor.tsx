"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ColorVariant, LocalizedString } from "@/lib/cms";
import { ImageUpload } from "@/components/admin/ImageUpload";

type Initial = {
  id: string;
  slug: string;
  title: LocalizedString;
  description: LocalizedString;
  priceEur: string;
  coverImage: string;
  colors: ColorVariant[];
  sizes: string[];
  active: boolean;
};

const empty = (): LocalizedString => ({ en: "", ru: "", de: "" });

export function PageEditor({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: Initial;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [title, setTitle] = useState<LocalizedString>(initial?.title ?? empty());
  const [description, setDescription] = useState<LocalizedString>(
    initial?.description ?? empty(),
  );
  const [priceEur, setPriceEur] = useState(initial?.priceEur ?? "0.00");
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [colors, setColors] = useState<ColorVariant[]>(initial?.colors ?? []);
  const [sizes, setSizes] = useState<string>(initial?.sizes?.join(", ") ?? "");
  const [active, setActive] = useState<boolean>(initial?.active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const body = {
        slug: slug.trim().toLowerCase(),
        title,
        description,
        priceCents: Math.round(parseFloat(priceEur || "0") * 100),
        coverImage: coverImage.trim(),
        colors,
        sizes: sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        active,
      };
      const url = mode === "create" ? "/api/admin/pages" : `/api/admin/pages/${initial!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const r = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Could not save landing.");
        return;
      }
      setMessage("Saved.");
      if (mode === "create" && j.id) {
        router.push(`/admin/pages/${j.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    if (mode !== "edit" || !initial) return;
    if (!confirm("Hide this landing? Orders that reference it will keep working.")) return;
    const r = await fetch(`/api/admin/pages/${initial.id}`, { method: "DELETE" });
    const j = await r.json();
    if (!r.ok || !j.ok) {
      setError(j.error ?? "Could not delete.");
      return;
    }
    router.push("/admin/pages");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="card space-y-5 p-6">
        <Field label="Slug">
          <input
            required
            className="input"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
            placeholder="north-trail-tent"
          />
        </Field>

        <LocalizedField label="Title" value={title} onChange={setTitle} />
        <LocalizedField label="Description" value={description} onChange={setDescription} multiline />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (EUR)">
            <input
              required
              type="number"
              step="0.01"
              min="0"
              className="input"
              value={priceEur}
              onChange={(e) => setPriceEur(e.target.value)}
            />
          </Field>
          <Field label="Sizes (comma-separated)">
            <input
              className="input"
              value={sizes}
              onChange={(e) => setSizes(e.target.value)}
              placeholder="S, M, L, XL"
            />
          </Field>
        </div>

        <Field label="Cover image">
          <ImageUpload value={coverImage} onChange={setCoverImage} />
        </Field>

        <div>
          <div className="label">Color variants</div>
          <ColorEditor colors={colors} onChange={setColors} />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active (visible on the site)
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-forest-600">{message}</p>}
      </div>

      <aside className="card h-max p-5">
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {mode === "create" ? "Create landing" : "Save changes"}
        </button>
        {mode === "edit" && (
          <button
            type="button"
            onClick={remove}
            className="btn-ghost mt-2 w-full text-red-600 hover:bg-red-50"
          >
            Delete landing
          </button>
        )}
        <p className="mt-4 text-xs text-ink-muted">
          Localize each text field for EN, RU and DE. Color variant images appear when the
          customer picks that color. The cover image is shown when no color is selected.
        </p>
      </aside>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function LocalizedField({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: LocalizedString;
  onChange: (v: LocalizedString) => void;
  multiline?: boolean;
}) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="grid gap-2 sm:grid-cols-3">
        {(["en", "ru", "de"] as const).map((l) => (
          <div key={l}>
            <div className="mb-1 text-[10px] uppercase tracking-wide text-ink-muted">{l}</div>
            {multiline ? (
              <textarea
                className="input min-h-24"
                value={value[l]}
                onChange={(e) => onChange({ ...value, [l]: e.target.value })}
              />
            ) : (
              <input
                className="input"
                value={value[l]}
                onChange={(e) => onChange({ ...value, [l]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorEditor({
  colors,
  onChange,
}: {
  colors: ColorVariant[];
  onChange: (c: ColorVariant[]) => void;
}) {
  const updateAt = (i: number, patch: Partial<ColorVariant>) => {
    const next = colors.slice();
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };
  const updateName = (i: number, l: "en" | "ru" | "de", v: string) => {
    const next = colors.slice();
    next[i] = { ...next[i], name: { ...next[i].name, [l]: v } };
    onChange(next);
  };
  const remove = (i: number) => {
    onChange(colors.filter((_, idx) => idx !== i));
  };
  const add = () => {
    onChange([
      ...colors,
      {
        name: { en: "", ru: "", de: "" },
        hex: "#888888",
        image: "",
      },
    ]);
  };

  return (
    <div className="space-y-3">
      {colors.map((c, i) => (
        <div key={i} className="rounded-xl border border-ink/10 bg-sand-50 p-3">
          <div className="grid gap-3 md:grid-cols-[80px_1fr_1fr_1fr]">
            <label>
              <span className="mb-1 block text-[10px] uppercase tracking-wide text-ink-muted">
                Hex
              </span>
              <input
                type="color"
                className="h-9 w-full rounded-lg border border-ink/10"
                value={c.hex || "#888888"}
                onChange={(e) => updateAt(i, { hex: e.target.value })}
              />
            </label>
            {(["en", "ru", "de"] as const).map((l) => (
              <label key={l}>
                <span className="mb-1 block text-[10px] uppercase tracking-wide text-ink-muted">
                  Name ({l})
                </span>
                <input
                  className="input"
                  value={c.name[l]}
                  onChange={(e) => updateName(i, l, e.target.value)}
                />
              </label>
            ))}
          </div>
          <div className="mt-3">
            <span className="mb-1 block text-[10px] uppercase tracking-wide text-ink-muted">
              Image for this color
            </span>
            <ImageUpload value={c.image} onChange={(v) => updateAt(i, { image: v })} />
          </div>
          <button
            type="button"
            onClick={() => remove(i)}
            className="mt-2 text-xs text-red-600 hover:underline"
          >
            Remove color
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className="btn-secondary">
        + Add color
      </button>
    </div>
  );
}
