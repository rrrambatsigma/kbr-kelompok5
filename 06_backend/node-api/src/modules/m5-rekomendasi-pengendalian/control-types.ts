export const CONTROL_TYPE_ORDER = [
  "PengendalianKulturTeknis",
  "PengendalianBiologis",
  "PengendalianKimiawi",
  "PengendalianFisik",
  "PengendalianMekanis",
  "PengendalianTerpadu",
] as const;

const CONTROL_TYPE_LABELS: Record<string, string> = {
  PengendalianKulturTeknis: "Kultur teknis",
  PengendalianBiologis: "Biologis",
  PengendalianKimiawi: "Kimiawi",
  PengendalianFisik: "Fisik",
  PengendalianMekanis: "Mekanis",
  PengendalianTerpadu: "Terpadu",
};

export function controlTypeLabel(typeId: string): string {
  return CONTROL_TYPE_LABELS[typeId] ?? "Lainnya";
}

export function controlTypeOrder(typeId: string): number {
  const index = CONTROL_TYPE_ORDER.indexOf(
    typeId as (typeof CONTROL_TYPE_ORDER)[number]
  );
  return index === -1 ? CONTROL_TYPE_ORDER.length + 1 : index + 1;
}
