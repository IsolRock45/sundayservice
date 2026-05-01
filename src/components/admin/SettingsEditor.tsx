"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { LocalizedString } from "@/lib/cms";

type Settings = {
  brandName: LocalizedString;
  headerTagline: LocalizedString;
  heroTitle: LocalizedString;
  heroSubtitle: LocalizedString;
  footerText: LocalizedString;
};

export function SettingsEditor({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [s, setS] = useState<Settings>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setMessage(j.error ?? "Could not save.");
        return;
      }
      setMessage("Saved.");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mt-6 space-y-6 p-6">
      <Block label="Brand name" value={s.brandName} onChange={(v) => setS({ ...s, brandName: v })} />
      <Block
        label="Header tagline"
        value={s.headerTagline}
        onChange={(v) => setS({ ...s, headerTagline: v })}
      />
      <Block
        label="Hero title (home page)"
        value={s.heroTitle}
        onChange={(v) => setS({ ...s, heroTitle: v })}
      />
      <Block
        label="Hero subtitle (home page)"
        value={s.heroSubtitle}
        onChange={(v) => setS({ ...s, heroSubtitle: v })}
        multiline
      />
      <Block
        label="Footer text"
        value={s.footerText}
        onChange={(v) => setS({ ...s, footerText: v })}
      />

      {message && <p className="text-sm text-forest-600">{message}</p>}
      <button type="submit" disabled={submitting} className="btn-primary">
        Save settings
      </button>
    </form>
  );
}

function Block({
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
