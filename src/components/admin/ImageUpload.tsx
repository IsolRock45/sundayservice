"use client";

import { useRef, useState } from "react";

export function ImageUpload({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch("/api/admin/upload", { method: "POST", body: form });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "Upload failed.");
        return;
      }
      onChange(j.url as string);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <input
          className="input flex-1"
          placeholder="https://… or /uploads/…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {value && (
        <div className="h-32 w-32 overflow-hidden rounded-lg border border-ink/10 bg-sand-100">
          <img src={value} alt="preview" className="h-full w-full object-cover" />
        </div>
      )}
    </div>
  );
}
