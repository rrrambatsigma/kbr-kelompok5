import type { RekomendasiPengendalianResult } from "../types";

export function ControlSummary({
  summary,
}: {
  summary: RekomendasiPengendalianResult["summary"];
}) {
  const items = [
    { label: "Aksi spesifik", value: summary.total, tone: "text-primary" },
    {
      label: "Punya deskripsi",
      value: summary.withDescription,
      tone: "text-secondary",
    },
    {
      label: "Punya bukti",
      value: summary.withEvidence,
      tone: "text-secondary",
    },
    {
      label: "Pengendalian umum",
      value: summary.generalCount,
      tone: "text-muted",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-surface-low p-3 text-center">
          <p className={`font-mono text-xl font-bold ${item.tone}`}>
            {item.value}
          </p>
          <p className="text-[10px] text-muted">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
