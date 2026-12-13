import { ptpNamespace } from "../../config/fuseki.js";
import { InvalidRequestError, NotFoundError } from "../../lib/errors.js";
import {
  ask,
  localName,
  select,
  termValue,
  type SparqlBinding,
} from "../../services/fuseki.service.js";
import {
  environmentGroupForCondition,
  listEnvironmentOptions,
  listPlantPractices,
  toIri,
} from "../../services/knowledge.service.js";
import {
  buildEnvironmentExplanation,
  buildEnvironmentRules,
  buildVarietyImpact,
  buildVarietyReasons,
  environmentAssessmentStatus,
  riskDiseasesForGroup,
} from "./explanations.js";
import { rankVarieties, resistanceStatus } from "./ranking.js";
import type {
  M3Characteristic,
  M3Entity,
  M3EnvironmentAssessment,
  M3EnvironmentRisk,
  M3Evidence,
  M3Variety,
  RekomendasiVarietasQuery,
  RekomendasiVarietasResult,
} from "./types.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
`;

const RESISTANT = `${ptpNamespace}tahanTerhadap`;
const SUSCEPTIBLE = `${ptpNamespace}rentanTerhadap`;

function labelOf(binding: SparqlBinding, iri: string, ...keys: string[]): string {
  for (const key of keys) {
    const value = termValue(binding, key);
    if (value !== undefined && value.trim() !== "") {
      return value;
    }
  }
  return localName(iri);
}

function toEntity(iri: string, label: string | undefined): M3Entity {
  return {
    id: localName(iri),
    iri,
    label: label ?? localName(iri),
  };
}

function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

function humanize(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

interface TraitMatch {
  value: string;
  source: string | null;
}

function findTrait(
  text: string,
  evidence: M3Evidence[],
  patterns: RegExp[],
  value: (match: RegExpMatchArray) => string
): TraitMatch | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match !== null) {
      const source =
        evidence.find((item) =>
          item.quote !== null ? pattern.test(item.quote) : false
        ) ?? evidence[0];
      return {
        value: typeof value === "function" ? value(match) : value,
        source:
          source === undefined
            ? null
            : [source.document, source.page]
                .filter((item): item is string => item !== null)
                .join(" · ") || null,
      };
    }
  }
  return null;
}

const TRAIT_DEFINITIONS: Array<{
  id: string;
  label: string;
  patterns: RegExp[];
  value: (match: RegExpMatchArray) => string;
}> = [
  {
    id: "umurPanen",
    label: "Umur panen",
    patterns: [/umur\s+genjah/i, /berumur\s+(\d+)\s*hari/i],
    value: (match) => (match[1] !== undefined ? `${match[1]} hari` : "Genjah"),
  },
  {
    id: "potensiHasil",
    label: "Potensi hasil",
    patterns: [/hasil\s+tinggi/i, /potensi\s+hasil\s+([\d.,]+)\s*(?:ton|t)\s*\/\s*ha/i],
    value: (match) =>
      match[1] !== undefined ? `${match[1]} ton/ha` : "Tinggi",
  },
  {
    id: "pemasakan",
    label: "Pemasakan",
    patterns: [/masak\s+serempak/i],
    value: () => "Serempak",
  },
  {
    id: "tinggiTanaman",
    label: "Tinggi tanaman",
    patterns: [/tinggi\s+tanaman\s*([\d.,]+)\s*cm/i],
    value: (match) => `${match[1] ?? "-"} cm`,
  },
];

function buildCharacteristics(variety: {
  resistantTo: M3Entity[];
  susceptibleTo: M3Entity[];
  evidence: M3Evidence[];
}): M3Characteristic[] {
  const text = [
    ...variety.evidence.map((item) => item.quote ?? ""),
  ]
    .filter((quote) => quote !== "")
    .join(" ");

  const characteristics: M3Characteristic[] = [];

  const resistanceParts: string[] = [];
  if (variety.resistantTo.length > 0) {
    resistanceParts.push(
      `Tahan: ${variety.resistantTo.map((item) => item.label).join(", ")}`
    );
  }
  if (variety.susceptibleTo.length > 0) {
    resistanceParts.push(
      `Rentan: ${variety.susceptibleTo.map((item) => item.label).join(", ")}`
    );
  }

  characteristics.push({
    id: "ketahananPenyakit",
    label: "Ketahanan penyakit",
    value:
      resistanceParts.length > 0
        ? resistanceParts.join(" · ")
        : "Belum tercatat",
    status: resistanceParts.length > 0 ? "recorded" : "not_recorded",
    source:
      resistanceParts.length > 0 && variety.evidence[0] !== undefined
        ? [variety.evidence[0].document, variety.evidence[0].page]
            .filter((item): item is string => item !== null)
            .join(" · ") || null
        : null,
  });

  for (const trait of TRAIT_DEFINITIONS) {
    const found = findTrait(text, variety.evidence, trait.patterns, trait.value);
    characteristics.push({
      id: trait.id,
      label: trait.label,
      value: found?.value ?? "Belum tercatat",
      status: found === null ? "not_recorded" : "recorded",
      source: found?.source ?? null,
    });
  }

  return characteristics;
}

function recommendationScore(
  characteristics: M3Characteristic[],
  evidenceCount: number,
  status: "tahan" | "rentan" | "tidak_tercatat",
  riskScore: number | null
): number {
  const recorded = characteristics.filter(
    (item) => item.status === "recorded"
  ).length;
  const evidenceFactor = Math.min(1, evidenceCount / 2);
  const resistanceFactor =
    status === "tahan" ? 1 : status === "rentan" ? 0.35 : 0.6;
  const environmentRiskFactor = riskScore ?? 0.5;

  return round4(
    Math.min(
      1,
      (recorded / characteristics.length) * 0.5 +
        evidenceFactor * 0.15 +
        resistanceFactor * 0.15 +
        environmentRiskFactor * 0.2
    )
  );
}

function riskResistanceScore(
  resistantIris: Set<string>,
  susceptibleIris: Set<string>,
  riskDiseases: Set<string>
): number | null {
  if (riskDiseases.size === 0) {
    return null;
  }

  let total = 0;
  for (const diseaseIri of riskDiseases) {
    if (resistantIris.has(diseaseIri)) {
      total += 1;
    } else if (susceptibleIris.has(diseaseIri)) {
      total += 0.35;
    } else {
      total += 0.5;
    }
  }

  return round4(total / riskDiseases.size);
}

export async function recommendVarieties(
  query: RekomendasiVarietasQuery
): Promise<RekomendasiVarietasResult> {
  const plantIri = toIri(query.plantId);

  const plantExists = await ask(`
    ${PREFIXES}
    ASK { <${plantIri}> a ptp:TanamanPangan }
  `);

  if (!plantExists) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

  const plantResult = await select(`
    ${PREFIXES}
    SELECT ?plant ?plantLabel ?plantScientific
    WHERE {
      VALUES ?plant { <${plantIri}> }
      ?plant a ptp:TanamanPangan .
      OPTIONAL { ?plant rdfs:label ?plantLabel }
      OPTIONAL { ?plant ptp:namaIlmiah ?plantScientific }
    }
  `);

  const plantRow = plantResult.results.bindings[0];

  if (plantRow === undefined) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

  const plantLabel = labelOf(plantRow, plantIri, "plantLabel");

  let diseaseIri: string | null = null;
  let diseaseLabel: string | null = null;

  if (query.diseaseId !== undefined) {
    diseaseIri = toIri(query.diseaseId);
    const diseaseResult = await select(`
      ${PREFIXES}
      SELECT ?disease ?diseaseLabel ?plant
      WHERE {
        VALUES ?disease { <${diseaseIri}> }
        ?disease a ptp:Penyakit .
        OPTIONAL { ?disease rdfs:label ?diseaseLabel }
        OPTIONAL { ?disease ptp:menyerangTanaman ?plant }
      }
    `);

    const diseaseRow = diseaseResult.results.bindings[0];
    if (diseaseRow === undefined) {
      throw new NotFoundError(`Penyakit tidak ditemukan: ${query.diseaseId}`);
    }
    const diseasePlantIri = termValue(diseaseRow, "plant");
    if (diseasePlantIri === undefined) {
      throw new InvalidRequestError(
        "Penyakit tidak memiliki tanaman inang tercatat",
        [{ field: "diseaseId", message: "Tanaman penyakit tidak ditemukan" }]
      );
    }
    if (diseasePlantIri !== plantIri) {
      throw new InvalidRequestError(
        "Penyakit bukan milik tanaman yang dipilih",
        [
          {
            field: "diseaseId",
            message: `Penyakit ${query.diseaseId} bukan penyakit tanaman ${query.plantId}`,
          },
        ]
      );
    }
    diseaseLabel = termValue(diseaseRow, "diseaseLabel") ?? null;
  }

  const [
    conditionResult,
    varietyResult,
    resistanceResult,
    plantPractices,
    environmentOptions,
  ] = await Promise.all([
      select(`
      ${PREFIXES}
      SELECT ?condition ?label
      WHERE {
        <${plantIri}> ptp:memilikiKondisiTumbuh ?condition .
        OPTIONAL { ?condition rdfs:label ?label }
      }
      ORDER BY ?label
    `),
      select(`
      ${PREFIXES}
      SELECT ?variety ?label ?comment ?evidence ?quote ?document ?page
      WHERE {
        <${plantIri}> ptp:memilikiVarietas ?variety .
        OPTIONAL { ?variety rdfs:label ?label }
        OPTIONAL { ?variety rdfs:comment ?comment }
        OPTIONAL {
          ?variety ptp:didukungOleh ?evidence .
          OPTIONAL { ?evidence ptp:kutipanSumber ?quote }
          OPTIONAL { ?evidence ptp:dokumenSumber ?document }
          OPTIONAL { ?evidence ptp:halamanSumber ?page }
        }
      }
      ORDER BY ?label
    `),
      select(`
      ${PREFIXES}
      SELECT ?variety ?relation ?target ?targetLabel
      WHERE {
        <${plantIri}> ptp:memilikiVarietas ?variety .
        ?variety ?relation ?target .
        FILTER(?relation IN (ptp:tahanTerhadap, ptp:rentanTerhadap))
        OPTIONAL { ?target rdfs:label ?targetLabel }
      }
      ORDER BY ?targetLabel
    `),
      listPlantPractices(query.plantId),
      listEnvironmentOptions(query.plantId),
    ]);

  const conditionEntities: M3Entity[] = conditionResult.results.bindings
    .map((row) => {
      const iri = termValue(row, "condition");
      if (iri === undefined) {
        return null;
      }
      return toEntity(iri, labelOf(row, iri, "label"));
    })
    .filter((item): item is M3Entity => item !== null);

  const environmentConditionEntities: M3Entity[] = environmentOptions.flatMap(
    (group) => group.options.map((option) => ({ ...option }))
  );
  const plantRangeById = new Map(
    environmentConditionEntities
      .filter(
        (option) =>
          option.range !== null &&
          option.range !== undefined &&
          option.range.sourceId !== null
      )
      .map((option) => [option.id, option.range!] as const)
  );
  for (const condition of conditionEntities) {
    const range = plantRangeById.get(condition.id);
    if (range !== undefined) {
      condition.range = range;
    }
  }
  const conditionLookup = new Map<string, M3Entity>();
  for (const item of [...conditionEntities, ...environmentConditionEntities]) {
    conditionLookup.set(item.id, item);
    conditionLookup.set(item.iri, item);
    conditionLookup.set(item.label, item);
  }

  const selectedConditionIds = query.conditionIds ?? [];
  const selectedConditions: M3Entity[] = [];
  for (const raw of selectedConditionIds) {
    const found = conditionLookup.get(raw);
    if (found === undefined) {
      throw new InvalidRequestError(
        "Kondisi lingkungan tidak dikenali",
        [
          {
            field: "conditionIds",
            message: `Kondisi tidak ditemukan: ${raw}`,
          },
        ]
      );
    }
    if (!selectedConditions.some((item) => item.id === found.id)) {
      selectedConditions.push(found);
    }
  }

  const selectedPracticeIds = query.practiceIds ?? [];
  const selectedPractices: M3Entity[] = [];
  for (const raw of selectedPracticeIds) {
    const found = plantPractices.find(
      (item) => item.id === raw || item.iri === raw || item.label === raw
    );
    if (found === undefined) {
      throw new InvalidRequestError(
        "Teknik budidaya tidak dikenali untuk tanaman ini",
        [
          {
            field: "practiceIds",
            message: `Teknik budidaya tidak ditemukan: ${raw}`,
          },
        ]
      );
    }
    if (!selectedPractices.some((item) => item.id === found.id)) {
      selectedPractices.push({
        ...toEntity(found.iri, found.label),
        frequency: found.frequency,
      });
    }
  }

  const selectedConditionIris = selectedConditions.map((item) => item.iri);
  const environmentRisk: M3EnvironmentRisk[] = [];

  if (selectedConditionIris.length > 0) {
    const values = selectedConditionIris.map((iri) => `<${iri}>`).join(" ");
    const riskResult = await select(`
      ${PREFIXES}
      SELECT DISTINCT ?disease ?diseaseLabel ?condition ?conditionLabel
      WHERE {
        <${plantIri}> ptp:diserangPenyakit ?disease .
        ?disease ptp:dipengaruhiOleh ?observation .
        ?observation ptp:menggambarkanKondisi ?condition .
        VALUES ?condition { ${values} }
        OPTIONAL { ?disease rdfs:label ?diseaseLabel }
        OPTIONAL { ?condition rdfs:label ?conditionLabel }
      }
      ORDER BY ?diseaseLabel ?conditionLabel
    `);

    const riskByDisease = new Map<
      string,
      { iri: string; label: string; conditions: Map<string, M3Entity> }
    >();

    for (const row of riskResult.results.bindings) {
      const diseaseIri = termValue(row, "disease");
      const conditionIri = termValue(row, "condition");
      if (diseaseIri === undefined || conditionIri === undefined) {
        continue;
      }

      const diseaseLabel =
        termValue(row, "diseaseLabel") ?? localName(diseaseIri);
      const conditionLabel =
        termValue(row, "conditionLabel") ?? localName(conditionIri);
      const existing = riskByDisease.get(diseaseIri) ?? {
        iri: diseaseIri,
        label: diseaseLabel,
        conditions: new Map<string, M3Entity>(),
      };
      existing.conditions.set(conditionIri, {
        id: localName(conditionIri),
        iri: conditionIri,
        label: conditionLabel,
      });
      riskByDisease.set(diseaseIri, existing);
    }

    environmentRisk.push(
      ...[...riskByDisease.values()].map((item) => ({
        id: localName(item.iri),
        iri: item.iri,
        label: item.label,
        conditions: [...item.conditions.values()],
      }))
    );
  }

  const environmentAssessment: Array<
    Omit<
      M3EnvironmentAssessment,
      "riskDiseases" | "varietyImpact" | "explanation" | "rules"
    >
  > = environmentOptions.map((group) => {
      const selected = selectedConditions.filter(
        (item) => environmentGroupForCondition(item.id) === group.key
      );
      const suitable = conditionEntities.filter(
        (item) => environmentGroupForCondition(item.id) === group.key
      );
      const status = environmentAssessmentStatus(selected, suitable);

      return {
        key: group.key,
        label: group.label,
        selected,
        suitable,
        status,
      };
    });

  const riskDiseaseIris = new Set(environmentRisk.map((item) => item.iri));

  type VarietyAccumulator = {
    iri: string;
    label: string | undefined;
    comment: string | null;
    evidence: Map<string, M3Evidence>;
  };

  const varietyAcc = new Map<string, VarietyAccumulator>();

  for (const row of varietyResult.results.bindings) {
    const varietyIri = termValue(row, "variety");
    if (varietyIri === undefined) {
      continue;
    }

    let entry = varietyAcc.get(varietyIri);
    if (entry === undefined) {
      entry = {
        iri: varietyIri,
        label: termValue(row, "label"),
        comment: termValue(row, "comment") ?? null,
        evidence: new Map<string, M3Evidence>(),
      };
      varietyAcc.set(varietyIri, entry);
    } else {
      if (entry.label === undefined) {
        entry.label = termValue(row, "label");
      }
      if (entry.comment === null) {
        entry.comment = termValue(row, "comment") ?? null;
      }
    }

    const evidenceIri = termValue(row, "evidence");
    if (evidenceIri !== undefined && !entry.evidence.has(evidenceIri)) {
      entry.evidence.set(evidenceIri, {
        id: localName(evidenceIri),
        iri: evidenceIri,
        quote: termValue(row, "quote") ?? null,
        document: termValue(row, "document") ?? null,
        page: termValue(row, "page") ?? null,
      });
    }
  }

  type RelationAccumulator = {
    resistant: Set<string>;
    susceptible: Set<string>;
    labels: Map<string, string | undefined>;
  };

  const relationAcc = new Map<string, RelationAccumulator>();

  for (const row of resistanceResult.results.bindings) {
    const varietyIri = termValue(row, "variety");
    const relation = termValue(row, "relation");
    const targetIri = termValue(row, "target");

    if (
      varietyIri === undefined ||
      relation === undefined ||
      targetIri === undefined
    ) {
      continue;
    }

    let entry = relationAcc.get(varietyIri);
    if (entry === undefined) {
      entry = {
        resistant: new Set<string>(),
        susceptible: new Set<string>(),
        labels: new Map<string, string | undefined>(),
      };
      relationAcc.set(varietyIri, entry);
    }

    if (relation === RESISTANT) {
      entry.resistant.add(targetIri);
    } else if (relation === SUSCEPTIBLE) {
      entry.susceptible.add(targetIri);
    }

    entry.labels.set(targetIri, termValue(row, "targetLabel"));
  }

  const varieties: M3Variety[] = [...varietyAcc.values()].map((entry) => {
    const relations = relationAcc.get(entry.iri);
    const resistantIris = relations?.resistant ?? new Set<string>();
    const susceptibleIris = relations?.susceptible ?? new Set<string>();

    const resistantTo = [...resistantIris].map((iri) =>
      toEntity(iri, relations?.labels.get(iri))
    );
    const susceptibleTo = [...susceptibleIris].map((iri) =>
      toEntity(iri, relations?.labels.get(iri))
    );

    const resistance =
      diseaseIri === null
        ? "tidak_tercatat"
        : resistanceStatus(
            resistantIris.has(diseaseIri),
            susceptibleIris.has(diseaseIri)
          );

    const evidence = [...entry.evidence.values()];
    const characteristics = buildCharacteristics({
      resistantTo,
      susceptibleTo,
      evidence,
    });
    const environmentRiskScore = riskResistanceScore(
      resistantIris,
      susceptibleIris,
      riskDiseaseIris
    );

    return {
      id: localName(entry.iri),
      iri: entry.iri,
      label: entry.label ?? localName(entry.iri),
      resistance,
      resistantTo,
      susceptibleTo,
      comment: entry.comment,
      evidence,
      characteristics,
      recommendationScore: recommendationScore(
        characteristics,
        evidence.length,
        resistance,
        environmentRiskScore
      ),
      recommendationReasons: buildVarietyReasons(
        { resistantTo, susceptibleTo, characteristics, evidence },
        environmentRisk
      ),
    };
  });

  const ranked = rankVarieties(varieties).sort((left, right) => {
    if (query.varietyId !== undefined) {
      if (left.id === query.varietyId || left.iri === query.varietyId) {
        return -1;
      }
      if (right.id === query.varietyId || right.iri === query.varietyId) {
        return 1;
      }
    }
    return (
      right.recommendationScore - left.recommendationScore ||
      left.label.localeCompare(right.label, "id")
    );
  });

  const environmentAssessmentWithExplanation: M3EnvironmentAssessment[] =
    environmentAssessment.map((item) => {
      const riskDiseases = riskDiseasesForGroup(item.selected, environmentRisk);
      const varietyImpact = buildVarietyImpact(riskDiseases, ranked);

      return {
        ...item,
        riskDiseases,
        varietyImpact,
        explanation: buildEnvironmentExplanation({
          label: item.label,
          status: item.status,
          selected: item.selected,
          suitable: item.suitable,
          plantLabel,
          riskDiseases,
          varietyImpact,
        }),
        rules: buildEnvironmentRules(riskDiseases, varietyImpact),
      };
    });

  let selectedVariety: M3Variety | null = null;
  if (query.varietyId !== undefined) {
    const requestedIri = toIri(query.varietyId);
    selectedVariety =
      ranked.find(
        (item) => item.id === query.varietyId || item.iri === requestedIri
      ) ?? null;

    if (selectedVariety === null) {
      throw new InvalidRequestError(
        "Varietas tidak ditemukan pada tanaman ini",
        [
          {
            field: "varietyId",
            message: `Varietas tidak ditemukan: ${query.varietyId}`,
          },
        ]
      );
    }
  }

  const resistant = ranked.filter((item) => item.resistance === "tahan").length;
  const susceptible = ranked.filter(
    (item) => item.resistance === "rentan"
  ).length;
  const notRecorded = ranked.filter(
    (item) => item.resistance === "tidak_tercatat"
  ).length;
  const withEvidence = ranked.filter((item) => item.evidence.length > 0).length;
  const withCharacteristics = ranked.filter((item) =>
    item.characteristics.some(
      (characteristic) =>
        characteristic.status === "recorded" &&
        !["ketahananPenyakit", "lingkungan", "teknikBudidaya"].includes(
          characteristic.id
        )
    )
  ).length;

  const diseasesWithData = environmentRisk.filter((disease) =>
    ranked.some((variety) =>
      [...variety.resistantTo, ...variety.susceptibleTo].some(
        (item) => item.iri === disease.iri || item.id === disease.id
      )
    )
  );
  const missingDiseases = environmentRisk
    .filter((disease) => !diseasesWithData.includes(disease))
    .map((disease) => disease.label);

  const notes: string[] = [];

  if (ranked.length === 0) {
    notes.push("Belum ada varietas tercatat untuk tanaman ini.");
  }
  if (diseaseIri === null) {
    notes.push(
      "Penyakit tidak dipilih; status ketahanan ditampilkan sebagai karakteristik umum."
    );
  }
  if (withCharacteristics === 0) {
    notes.push(
      "Karakteristik agronomis (umur, hasil, tinggi) belum banyak tercatat di sumber."
    );
  }
  if (selectedConditions.length > 0) {
    notes.push(
      "Kesesuaian lingkungan dibandingkan dengan kondisi tumbuh tanaman. Peringkat varietas juga mempertimbangkan ketahanan terhadap penyakit yang berisiko muncul pada kondisi lingkungan tersebut."
    );
  }
  if (selectedConditions.length > 0 && environmentRisk.length === 0) {
    notes.push(
      "Belum ada penyakit risiko lingkungan yang tertaut untuk kondisi yang dipilih."
    );
  }
  if (environmentRisk.length > 0 && missingDiseases.length > 0) {
    notes.push(
      `Data ketahanan varietas belum tersedia untuk: ${missingDiseases.join(", ")}.`
    );
  }
  if (selectedPractices.length > 0) {
    notes.push(
      "Praktik budidaya ditampilkan sebagai konteks dan rekomendasi; ontology belum menghubungkan praktik langsung ke varietas."
    );
  }
  if (selectedVariety !== null) {
    notes.push(
      `${selectedVariety.label} ditampilkan sebagai varietas pembanding.`
    );
  }

  return {
    plant: {
      id: localName(plantIri),
      iri: plantIri,
      label: plantLabel,
      scientificName: termValue(plantRow, "plantScientific") ?? null,
      growthConditions: conditionEntities,
    },
    disease:
      diseaseIri === null
        ? null
        : {
            id: localName(diseaseIri),
            iri: diseaseIri,
            label: diseaseLabel ?? localName(diseaseIri),
          },
    context: {
      varietyId: selectedVariety?.id ?? null,
      varietyLabel: selectedVariety?.label ?? null,
      conditions: selectedConditions,
      practices: selectedPractices,
      recommendedPractices: plantPractices
        .filter((practice) => !practice.isInput)
        .map((practice) => ({
          ...toEntity(practice.iri, practice.label),
          frequency: practice.frequency,
        })),
      note:
        selectedVariety === null
          ? null
          : "Varietas pembanding ditampilkan paling atas.",
    },
    environmentAssessment: environmentAssessmentWithExplanation,
    environmentRisk,
    varieties: ranked,
    coverage: {
      riskDiseases: environmentRisk.length,
      diseasesWithData: diseasesWithData.length,
      missingDiseases,
    },
    summary: {
      total: ranked.length,
      resistant,
      susceptible,
      notRecorded,
      withEvidence,
      withCharacteristics,
      hasResistantData: resistant > 0,
    },
    notes,
  };
}
