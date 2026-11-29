import type { ResistanceStatus } from "./types.js";

const STATUS_ORDER: Record<ResistanceStatus, number> = {
  tahan: 0,
  tidak_tercatat: 1,
  rentan: 2,
};

export function resistanceStatus(
  resistantToDisease: boolean,
  susceptibleToDisease: boolean
): ResistanceStatus {
  if (resistantToDisease) {
    return "tahan";
  }
  if (susceptibleToDisease) {
    return "rentan";
  }
  return "tidak_tercatat";
}

export function rankVarieties<
  T extends { label: string; resistance: ResistanceStatus },
>(varieties: T[]): T[] {
  return [...varieties].sort(
    (left, right) =>
      STATUS_ORDER[left.resistance] - STATUS_ORDER[right.resistance] ||
      left.label.localeCompare(right.label, "id")
  );
}
