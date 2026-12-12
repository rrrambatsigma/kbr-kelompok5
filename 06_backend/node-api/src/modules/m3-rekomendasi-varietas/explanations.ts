import type {
  EnvironmentAssessmentStatus,
  M3Characteristic,
  M3Entity,
  M3EnvironmentRisk,
  M3Evidence,
  M3RuleRef,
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
  plantLabel: string;
  riskDiseases: readonly M3EnvironmentRisk[];
  varietyImpact: M3VarietyImpact | null;
}): string {
  const {
    label,
    status,
    selected,
    plantLabel,
    riskDiseases,
    varietyImpact,
  } = params;
  const section = label.toLowerCase();

  if (status === "belum_diisi") {
    return `Belum diisi, jadi bagian ${section} tidak dinilai.`;
  }

  let text: string;
  if (status === "tidak_tercatat") {
    text = `Belum ada kondisi tumbuh ${plantLabel} yang tercatat untuk bagian ${section}, sehingga ${selectedConditionText(selected)} belum bisa dinilai.`;
  } else {
    text =
      status === "sesuai"
        ? `${selectedConditionText(selected)} sesuai dengan kondisi tumbuh ${plantLabel} yang tercatat.`
        : `${selectedConditionText(selected)} belum termasuk kondisi tumbuh ${plantLabel} yang tercatat.`;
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
      reasons.push({
        id: `belum-tercatat-${disease.id}`,
        label: "Ketahanan belum tercatat",
        detail: `Belum ada data ketahanan terhadap ${disease.label}.`,
        tone: "neutral",
      });
    }
  }

  const recordedCharacteristics = variety.characteristics.filter(
    (item) => item.id !== "ketahananPenyakit" && item.status === "recorded"
  );

  if (recordedCharacteristics.length > 0) {
    reasons.push({
      id: "karakteristik-agronomis",
      label: "Karakteristik agronomis",
      detail: `${recordedCharacteristics.length} karakteristik tercatat: ${joinLabels(
        recordedCharacteristics.map((item) => item.label)
      )}.`,
      tone: "positive",
    });
  } else {
    reasons.push({
      id: "karakteristik-agronomis",
      label: "Karakteristik agronomis",
      detail: "Belum banyak karakteristik agronomis tercatat.",
      tone: "neutral",
    });
  }

  if (variety.evidence.length > 0) {
    reasons.push({
      id: "dukungan-sumber",
      label: "Dukungan sumber",
      detail: `${variety.evidence.length} bukti sumber tercatat.`,
      tone: "positive",
    });
  } else {
    reasons.push({
      id: "dukungan-sumber",
      label: "Dukungan sumber",
      detail: "Belum ada bukti sumber tercatat.",
      tone: "neutral",
    });
  }

  return reasons;
}
