import { Badge } from "./Badge";

interface MatchSummaryProps {
  matchedCount: number;
  selectedCount: number;
  totalSymptoms: number;
  evidenceCount: number;
}

/**
 * Ringkasan kecocokan aturan gejala. Sengaja memakai hitungan, bukan
 * persentase atau label keyakinan, supaya hasil diagnosis tidak terbaca
 * sebagai probabilitas.
 */
export function MatchSummary({
  matchedCount,
  selectedCount,
  totalSymptoms,
  evidenceCount,
}: MatchSummaryProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-surface-low p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">
          Kecocokan gejala
        </span>
        <Badge tone={matchedCount === selectedCount ? "success" : "neutral"}>
          {matchedCount} dari {selectedCount} gejala terpilih
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-surface p-3">
          <p className="font-mono text-lg font-bold text-primary">
            {matchedCount}/{selectedCount}
          </p>
          <p className="text-[10px] leading-4 text-muted">
            gejala terpilih dijelaskan
          </p>
        </div>
        <div className="rounded-xl bg-surface p-3">
          <p className="font-mono text-lg font-bold text-primary">
            {matchedCount}/{totalSymptoms}
          </p>
          <p className="text-[10px] leading-4 text-muted">
            gejala penyakit cocok
          </p>
        </div>
        <div className="rounded-xl bg-surface p-3">
          <p className="font-mono text-lg font-bold text-primary">
            {evidenceCount}
          </p>
          <p className="text-[10px] leading-4 text-muted">
            gejala pendukung
          </p>
        </div>
      </div>

      <p className="text-[11px] leading-5 text-muted">
        Angka ini menunjukkan kecocokan gejala, bukan probabilitas.
      </p>
    </section>
  );
}
