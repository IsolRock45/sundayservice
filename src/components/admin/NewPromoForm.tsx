"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PageOpt = { id: string; title: string };

export function NewPromoForm({ pages }: { pages: PageOpt[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState(10);
  const [pageId, setPageId] = useState("");
  const [active, setActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/admin/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          percent: Math.max(1, Math.min(100, Math.round(percent))),
          pageId: pageId || null,
          active,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Could not create.");
        return;
      }
      router.push("/admin/promos");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mt-6 max-w-xl space-y-4 p-6">
      <label className="block">
        <span className="label">Code</span>
        <input
          required
          className="input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="WELCOME10"
        />
      </label>
      <label className="block">
        <span className="label">Percent (1–100)</span>
        <input
          required
          type="number"
          min={1}
          max={100}
          className="input"
          value={percent}
          onChange={(e) => setPercent(Number(e.target.value))}
        />
      </label>
      <label className="block">
        <span className="label">Linked landing (optional)</span>
        <select
          className="input"
          value={pageId}
          onChange={(e) => setPageId(e.target.value)}
        >
          <option value="">All landings</option>
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
        Active
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={submitting} className="btn-primary">
        Create promo
      </button>
    </form>
  );
}
