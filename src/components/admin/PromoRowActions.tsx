"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PageOpt = { id: string; title: string };

export function PromoRowActions({
  id,
  active,
  pages,
  initial,
}: {
  id: string;
  active: boolean;
  pages: PageOpt[];
  initial: { code: string; percent: number; pageId: string | null };
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [code, setCode] = useState(initial.code);
  const [percent, setPercent] = useState(initial.percent);
  const [pageId, setPageId] = useState<string | null>(initial.pageId);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      await fetch(`/api/admin/promos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      await fetch(`/api/admin/promos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          percent: Math.max(1, Math.min(100, Math.round(percent))),
          pageId: pageId || null,
        }),
      });
      setEditing(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this promo?")) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/promos/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input
          className="input w-32"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <input
          className="input w-20"
          type="number"
          min={1}
          max={100}
          value={percent}
          onChange={(e) => setPercent(Number(e.target.value))}
        />
        <select
          className="input w-48"
          value={pageId ?? ""}
          onChange={(e) => setPageId(e.target.value || null)}
        >
          <option value="">All landings</option>
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="btn-primary px-3 py-1 text-xs"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="btn-ghost px-3 py-1 text-xs"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-3 text-sm">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="text-forest-600 hover:underline"
      >
        {active ? "Disable" : "Enable"}
      </button>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="text-forest-600 hover:underline"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        className="text-red-600 hover:underline"
      >
        Delete
      </button>
    </div>
  );
}
