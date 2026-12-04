import type { M4Phase } from "./types";

export function phaseWindowLabel(phase: M4Phase): string | null {
  const { start, end, unit } = phase;
  const suffix = unit === null ? "" : ` ${unit}`;

  if (start !== null && end !== null) {
    return `${start}–${end}${suffix}`;
  }
  if (start !== null) {
    return `Mulai ${start}${suffix}`;
  }
  if (end !== null) {
    return `Sampai ${end}${suffix}`;
  }
  return null;
}
