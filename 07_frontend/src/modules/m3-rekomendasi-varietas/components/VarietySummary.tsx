import type { RekomendasiVarietasResult } from "../types";

export function VarietySummary({
  summary,
}: {
  summary: RekomendasiVarietasResult["summary"];
}) {
  const items = [
    { label: "Total varietas", value: summary.total, tone: "text-primary" },
    { label: "Tahan", value: summary.resistant, tone: "text-secondary" },
    { label: "Tidak tercatat", value: summary.notRecorded, tone: "text-muted" },
    { label: "Rentan", value: summary.susceptible, tone: "text-warning" },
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
