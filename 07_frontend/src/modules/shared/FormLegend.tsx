export function FormLegend({ className = "" }: { className?: string }) {
  return (
    <p
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
        Wajib diisi
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-border" aria-hidden="true" />
        Opsional boleh dilewati
      </span>
    </p>
  );
}
