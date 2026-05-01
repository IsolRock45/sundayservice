export function Footer({ text, brand }: { text: string; brand: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-ink/5 bg-sand-100/40">
      <div className="container-page flex flex-col items-start justify-between gap-2 py-8 text-xs text-ink-muted md:flex-row md:items-center">
        <span className="font-medium text-ink">{brand}</span>
        <span>
          © {year} — {text}
        </span>
      </div>
    </footer>
  );
}
