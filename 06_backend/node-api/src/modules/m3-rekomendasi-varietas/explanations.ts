import type {
  EnvironmentAssessmentStatus,
  M3Characteristic,
  M3Entity,
  M3EnvironmentRisk,
  M3Evidence,
  M3RuleRef,
  M3ValueRange,
  M3VarietyImpact,
  M3VarietyReason,
} from "./types.js";

export const RULE_RISIKO_LINGKUNGAN: M3RuleRef = {
  id: "RuleRisikoLingkungan",
  label: "Risiko lingkungan",
};

export const RULE_REKOMENDASI_VARIETAS: M3RuleRef = {
  id: "RuleRekomendasiVarietasTahan",
  label: "Rekomendasi varietas tahan",
};

export function entityMatches(left: M3Entity, right: M3Entity): boolean {
  return left.id === right.id || left.iri === right.iri;
}

export function rangesOverlap(
  left: M3ValueRange | null | undefined,
  right: M3ValueRange | null | undefined
): boolean {
  if (left === null || left === undefined || right === null || right === undefined) {
    return false;
  }
  if (
    left.unit !== null &&
    right.unit !== null &&
    left.unit !== "" &&
    right.unit !== "" &&
    left.unit !== right.unit
  ) {
    return false;
  }
  const leftMin = left.min ?? Number.NEGATIVE_INFINITY;
  const leftMax = left.max ?? Number.POSITIVE_INFINITY;
  const rightMin = right.min ?? Number.NEGATIVE_INFINITY;
  const rightMax = right.max ?? Number.POSITIVE_INFINITY;
  return Math.max(leftMin, rightMin) < Math.min(leftMax, rightMax);
}

export function environmentAssessmentStatus(
  selected: readonly M3Entity[],
  suitable: readonly M3Entity[]
): EnvironmentAssessmentStatus {
  if (selected.length === 0) {
    return "belum_diisi";
  }
  if (suitable.length === 0) {
    return "tidak_tercatat";
  }
  if (
    selected.some((item) =>
      suitable.some((candidate) => entityMatches(item, candidate))
    )
  ) {
    return "sesuai";
  }
  if (
    selected.some((item) =>
      suitable.some((candidate) => rangesOverlap(item.range, candidate.range))
    )
  ) {
    return "sesuai_sebagian";
  }
  return "tidak_sesuai";
}

export function joinLabels(labels: readonly string[]): string {
  if (labels.length === 0) {
    return "-";
  }
  if (labels.length === 1) {
    return labels[0]!;
  }
  if (labels.length === 2) {
    return `${labels[0]} dan ${labels[1]}`;
  }
  return `${labels.slice(0, -1).join(", ")}, dan ${labels[labels.length - 1]}`;
}

export function riskDiseasesForGroup(
  selected: readonly M3Entity[],
  environmentRisk: readonly M3EnvironmentRisk[]
): M3EnvironmentRisk[] {
  return environmentRisk.filter((disease) =>
    disease.conditions.some((condition) =>
      selected.some((item) => entityMatches(item, condition))
    )
  );
}

export function buildVarietyImpact(
  riskDiseases: readonly M3EnvironmentRisk[],
  varieties: ReadonlyArray<{
    label: string;
    resistantTo: readonly M3Entity[];
    susceptibleTo: readonly M3Entity[];
  }>
): M3VarietyImpact | null {
  if (riskDiseases.length === 0) {
    return null;
  }

  const resistantLabels: string[] = [];
  const susceptibleLabels: string[] = [];
  const unknownLabels: string[] = [];

  for (const variety of varieties) {
    const resistant = riskDiseases.some((disease) =>
      variety.resistantTo.some((item) => entityMatches(item, disease))
    );
    const susceptible = riskDiseases.some((disease) =>
      variety.susceptibleTo.some((item) => entityMatches(item, disease))
    );

    if (resistant) {
      resistantLabels.push(variety.label);
    } else if (susceptible) {
      susceptibleLabels.push(variety.label);
    } else {
      unknownLabels.push(variety.label);
    }
  }

  return {
    total: varieties.length,
    resistant: resistantLabels.length,
    susceptible: susceptibleLabels.length,
    unknown: unknownLabels.length,
    resistantLabels,
    susceptibleLabels,
    unknownLabels,
  };
}

function selectedConditionText(selected: readonly M3Entity[]): string {
  return joinLabels(selected.map((condition) => condition.label));
}

export function buildEnvironmentExplanation(params: {
  label: string;
  status: EnvironmentAssessmentStatus;
  selected: readonly M3Entity[];
  suitable: readonly M3Entity[];
  plantLabel: string;
  riskDiseases: readonly M3EnvironmentRisk[];
  varietyImpact: M3VarietyImpact | null;
}): string {
  const {
    label,
    status,
    selected,
    suitable,
    plantLabel,
    riskDiseases,
    varietyImpact,
  } = params;
  const section = label.toLowerCase();
  const selectedText = selectedConditionText(selected);
  const selectedRange = selected.find((item) => item.range)?.range;
  const inputText = selectedRange
    ? `${selectedText} (${selectedRange.label})`
    : selectedText;
  const suitableText = joinLabels(suitable.map((item) => item.label));
  const suitableRange = suitable.find((item) => item.range)?.range;
  const requirementText = suitableRange
    ? `${suitableText} (${suitableRange.label})`
    : suitableText;

  if (status === "belum_diisi") {
    return `Belum diisi, jadi bagian ${section} tidak dinilai.`;
  }

  let text: string;
  if (status === "tidak_tercatat") {
    text = `Belum ada kondisi tumbuh ${plantLabel} yang tercatat untuk bagian ${section}, sehingga ${inputText} belum bisa dinilai.`;
  } else if (status === "sesuai") {
    text = `${inputText} sesuai dengan kondisi tumbuh ${plantLabel} yang tercatat.`;
  } else if (status === "sesuai_sebagian") {
    text = `${inputText} beririsan sebagian dengan kebutuhan ${plantLabel} (${requirementText}).`;
  } else {
    text = `${inputText} belum termasuk kondisi tumbuh ${plantLabel} yang tercatat (${requirementText}).`;
  }

  if (riskDiseases.length === 0) {
    return `${text} Tidak ada penyakit risiko yang tertaut ke kondisi ini.`;
  }

  text += ` Kondisi ini tertaut ke risiko ${joinLabels(
    riskDiseases.map((disease) => disease.label)
  )}.`;

  if (varietyImpact === null) {
    return text;
  }

  if (varietyImpact.total === 0) {
    return `${text} Belum ada data varietas untuk tanaman ini.`;
  }

  text += ` Dari ${varietyImpact.total} varietas ${plantLabel}, ${varietyImpact.resistant} tahan, ${varietyImpact.susceptible} rentan, dan ${varietyImpact.unknown} belum tercatat.`;

  if (varietyImpact.resistant === 0 && varietyImpact.susceptible === 0) {
    text +=
      " Belum ada varietas dengan data ketahanan untuk penyakit risiko ini, sehingga peringkat belum bisa dibedakan dari ketahanan.";
  }

  return text;
}

export function buildEnvironmentRules(
  riskDiseases: readonly M3EnvironmentRisk[],
  varietyImpact: M3VarietyImpact | null
): M3RuleRef[] {
  if (riskDiseases.length === 0) {
    return [];
  }

  const rules = [RULE_RISIKO_LINGKUNGAN];
  if (varietyImpact !== null && varietyImpact.resistant > 0) {
    rules.push(RULE_REKOMENDASI_VARIETAS);
  }
  return rules;
}

export function buildVarietyReasons(
  variety: {
    resistantTo: readonly M3Entity[];
    susceptibleTo: readonly M3Entity[];
    characteristics: readonly M3Characteristic[];
    evidence: readonly M3Evidence[];
  },
  riskDiseases: readonly M3EnvironmentRisk[]
): M3VarietyReason[] {
  const reasons: M3VarietyReason[] = [];
  const unknownDiseases: string[] = [];

  for (const disease of riskDiseases) {
    const resistant = variety.resistantTo.some((item) =>
      entityMatches(item, disease)
    );
    const susceptible = variety.susceptibleTo.some((item) =>
      entityMatches(item, disease)
    );

    if (resistant) {
      reasons.push({
        id: `tahan-${disease.id}`,
        label: "Tahan penyakit risiko",
        detail: `Tahan terhadap ${disease.label}.`,
        tone: "positive",
      });
    } else if (susceptible) {
      reasons.push({
        id: `rentan-${disease.id}`,
        label: "Rentan penyakit risiko",
        detail: `Rentan terhadap ${disease.label}.`,
        tone: "warning",
      });
    } else {
      unknownDiseases.push(disease.label);
    }
  }

  if (unknownDiseases.length > 0) {
    reasons.push({
      id: "belum-tercatat-ringkasan",
      label: "Data ketahanan belum lengkap",
      detail: `Belum ada data ketahanan terhadap ${joinLabels(unknownDiseases)}.`,
      tone: "neutral",
    });
  }

  return reasons;
}
