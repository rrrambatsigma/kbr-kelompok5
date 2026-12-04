import { InvalidRequestError } from "../../lib/errors.js";
import { reason } from "../../lib/reasoning/engine.js";
import { explainCandidate } from "../../lib/reasoning/explain.js";
import {
  REASONING_MODEL_VERSION,
  type PhaseMatch,
  type ReasoningEvidence,
  type ScoreComponents,
} from "../../lib/reasoning/types.js";
import {
  getControlsForDiseases,
  getDiagnosisDataset,
  getFusekiDiseaseCategories,
  listVarieties,
  type DiagnosisDataset,
  type DiagnosisDisease,
  type DiagnosisSymptom,
  type NamedEntity,
  type VarietySummary,
} from "../../services/knowledge.service.js";
import {
  getDiseaseCategories,
  getReasoningStatus,
  type ReasoningStatus,
} from "../../services/reasoning.service.js";
import type { EntityImage } from "../../services/media.service.js";

export interface DiagnosisInput {
  plantId: string;
  varietyId: string | null;
  phaseId: string | null;
  symptomIds: string[];
  conditionIds: string[];
  topN: number;
}

export interface DiagnosisConditionView {
  id: string;
  label: string;
}

export interface DiagnosisSymptomView {
  id: string;
  iri: string;
  label: string;
  definition: string | null;
  image: EntityImage | null;
}

export interface DiagnosisCandidate {
  diseaseId: string;
  diseaseIri: string;
  label: string;
  score: number;
  matchRatio: number;
  coverage: number;
  matchedCount: number;
  selectedCount: number;
  totalSymptoms: number;
  matchedSymptoms: DiagnosisSymptomView[];
  unmatchedSelectedSymptoms: DiagnosisSymptomView[];
  category: string | null;
  varietyMatch: "resistant" | "susceptible" | "unknown";
  controls: NamedEntity[];
  riskFactors: NamedEntity[];
  conditionMatchCount: number;
  phaseMatch: PhaseMatch;
  evidence: ReasoningEvidence[];
  explanation: string;
  scoreComponents: ScoreComponents;
}

export interface DiagnosisReasoningInfo {
  status: "UP" | "DEGRADED";
  modelVersion: string;
  ontologyVersion: string | null;
  checksum: string | null;
  categoryCounts: Record<string, number> | null;
  categorySource: "FUSEKI" | "JAVA" | null;
}

export interface DiagnosisResult {
  input: {
    plantId: string;
    plantIri: string;
    plantLabel: string | null;
    varietyId: string | null;
    varietyIri: string | null;
    varietyLabel: string | null;
    phaseId: string | null;
    phaseIri: string | null;
    phaseLabel: string | null;
    symptomIds: string[];
    symptoms: DiagnosisSymptomView[];
    conditionIds: string[];
    conditions: DiagnosisConditionView[];
    topN: number;
  };
  candidates: DiagnosisCandidate[];
  reasoning: DiagnosisReasoningInfo;
  warnings: string[];
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseDiagnosisInput(body: unknown): DiagnosisInput {
  if (!isRecord(body)) {
    throw new InvalidRequestError("Body request harus berupa objek JSON");
  }

  const details: Array<{ field: string; message: string }> = [];

  const plantId = body["plantId"];
  if (typeof plantId !== "string" || plantId.trim() === "") {
    details.push({ field: "plantId", message: "plantId wajib diisi" });
  }

  const rawPhaseId = body["phaseId"];
  let phaseId: string | null = null;
  if (rawPhaseId !== undefined && rawPhaseId !== null) {
    if (typeof rawPhaseId !== "string" || rawPhaseId.trim() === "") {
      details.push({
        field: "phaseId",
        message: "phaseId harus string tidak kosong",
      });
    } else {
      phaseId = rawPhaseId.trim();
    }
  }

  const rawVarietyId = body["varietyId"];
  let varietyId: string | null = null;
  if (rawVarietyId !== undefined && rawVarietyId !== null) {
    if (typeof rawVarietyId !== "string" || rawVarietyId.trim() === "") {
      details.push({
        field: "varietyId",
        message: "varietyId harus string tidak kosong",
      });
    } else {
      varietyId = rawVarietyId.trim();
    }
  }

  const symptomIds = body["symptomIds"];
  if (!Array.isArray(symptomIds) || symptomIds.length === 0) {
    details.push({
      field: "symptomIds",
      message: "symptomIds minimal berisi satu ID",
    });
  } else if (symptomIds.length > 100) {
    details.push({
      field: "symptomIds",
      message: "symptomIds maksimal 100 ID",
    });
  } else {
    symptomIds.forEach((value, index) => {
      if (typeof value !== "string" || value.trim() === "") {
        details.push({
          field: `symptomIds[${index}]`,
          message: "symptomIds tidak boleh berisi ID kosong",
        });
      }
    });
  }

  const rawConditionIds = body["conditionIds"];
  let conditionIds: string[] = [];

  if (rawConditionIds !== undefined && rawConditionIds !== null) {
    if (!Array.isArray(rawConditionIds)) {
      details.push({
        field: "conditionIds",
        message: "conditionIds harus berupa array string",
      });
    } else if (rawConditionIds.length > 50) {
      details.push({
        field: "conditionIds",
        message: "conditionIds maksimal 50 item",
      });
    } else {
      rawConditionIds.forEach((value, index) => {
        if (typeof value !== "string" || value.trim() === "") {
          details.push({
            field: `conditionIds[${index}]`,
            message: "conditionIds tidak boleh berisi ID kosong",
          });
        }
      });
      conditionIds = (rawConditionIds as unknown[])
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim());
    }
  }

  const rawTopN = body["topN"];
  let topN = 5;
  if (rawTopN !== undefined && rawTopN !== null) {
    if (
      typeof rawTopN !== "number" ||
      !Number.isInteger(rawTopN) ||
      rawTopN < 1 ||
      rawTopN > 10
    ) {
      details.push({
        field: "topN",
        message: "topN harus integer 1-10",
      });
    } else {
      topN = rawTopN;
    }
  }

  if (details.length > 0) {
    throw new InvalidRequestError("Request diagnosis tidak valid", details);
  }

  return {
    plantId: (plantId as string).trim(),
    varietyId,
    phaseId,
    symptomIds: (symptomIds as unknown[])
      .filter((value): value is string => typeof value === "string")
      .map((value) => value.trim()),
    conditionIds,
    topN,
  };
}

function dedupePreservingOrder(values: string[]): {
  unique: string[];
  hadDuplicates: boolean;
} {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      continue;
    }
    seen.add(value);
    unique.push(value);
  }

  return { unique, hadDuplicates: unique.length !== values.length };
}

function symptomIndex(
  diseases: DiagnosisDisease[]
): Map<string, DiagnosisSymptomView> {
  const index = new Map<string, DiagnosisSymptomView>();

  for (const disease of diseases) {
    for (const symptom of disease.symptoms) {
      if (!index.has(symptom.id)) {
        index.set(symptom.id, {
          id: symptom.id,
          iri: symptom.iri,
          label: symptom.label,
          definition: symptom.definition,
          image: symptom.image,
        });
      }

      // UI sekarang mengirim ID konsep kanonik; ID observasi lama tetap valid.
      if (symptom.canonical !== null && !index.has(symptom.canonical.id)) {
        index.set(symptom.canonical.id, {
          id: symptom.canonical.id,
          iri: symptom.canonical.iri,
          label: symptom.canonical.label,
          definition: symptom.canonical.definition,
          image: symptom.canonical.image,
        });
      }
    }
  }

  return index;
}

function findPhase(
  dataset: DiagnosisDataset,
  phaseId: string
): NamedEntity | null {
  const phase = dataset.phaseOptions.find(
    (item) => item.id === phaseId || item.iri === phaseId
  );

  return phase ?? null;
}

function varietyMatch(
  variety: VarietySummary | null,
  diseaseIri: string
): "resistant" | "susceptible" | "unknown" {
  if (variety === null) {
    return "unknown";
  }
  if (variety.resistantTo.some((disease) => disease.iri === diseaseIri)) {
    return "resistant";
  }
  if (variety.susceptibleTo.some((disease) => disease.iri === diseaseIri)) {
    return "susceptible";
  }
  return "unknown";
}

function explainWithPhase(
  base: string,
  phaseMatch: PhaseMatch,
  phaseLabel: string | null
): string {
  if (phaseLabel === null) {
    return base;
  }

  if (phaseMatch === "match") {
    return `${base} ${phaseLabel} juga tercatat sebagai fase rentan penyakit ini.`;
  }

  if (phaseMatch === "mismatch") {
    return `${base} ${phaseLabel} tidak tercatat sebagai fase rentan kandidat ini.`;
  }

  return `${base} Data fase pertumbuhan untuk kandidat ini belum tersedia.`;
}

export async function diagnose(
  input: DiagnosisInput,
  requestId?: string
): Promise<DiagnosisResult> {
  const dataset = await getDiagnosisDataset(input.plantId);
  const plant = dataset.plant;
  const plantIri = plant.iri;
  const plantLabel = plant.label;

  const varieties =
    input.varietyId === null ? [] : await listVarieties(input.plantId);
  const selectedVariety =
    input.varietyId === null
      ? null
      : varieties.find(
          (item) => item.id === input.varietyId || item.iri === input.varietyId
        ) ?? null;

  if (input.varietyId !== null && selectedVariety === null) {
    throw new InvalidRequestError(
      "Varietas tidak dikenali untuk tanaman ini",
      [
        {
          field: "varietyId",
          message: `Varietas tidak ditemukan pada tanaman ${input.plantId}: ${input.varietyId}`,
        },
      ]
    );
  }

  const varietyId = selectedVariety?.id ?? null;
  const varietyIri = selectedVariety?.iri ?? null;
  const varietyLabel = selectedVariety?.label ?? null;

  const selectedPhase =
    input.phaseId === null ? null : findPhase(dataset, input.phaseId);

  if (input.phaseId !== null && selectedPhase === null) {
    throw new InvalidRequestError(
      "Fase pertumbuhan tidak dikenali untuk tanaman ini",
      [
        {
          field: "phaseId",
          message: `Fase tidak ditemukan pada tanaman ${input.plantId}: ${input.phaseId}`,
        },
      ]
    );
  }

  const phaseId = selectedPhase?.id ?? null;
  const phaseIri = selectedPhase?.iri ?? null;
  const phaseLabel = selectedPhase?.label ?? null;

  const diseasesWithSymptoms = dataset.diseases.filter(
    (disease) => disease.symptoms.length > 0
  );

  const warnings: string[] = [];

  const { unique: selectedIds, hadDuplicates } = dedupePreservingOrder(
    input.symptomIds
  );

  if (hadDuplicates) {
    warnings.push("DUPLICATE_SYMPTOM_IDS_IGNORED");
  }

  const conditionByKey = new Map<string, DiagnosisConditionView>();
  for (const group of dataset.conditionOptions) {
    const view: DiagnosisConditionView = { id: group.id, label: group.label };
    conditionByKey.set(group.id, view);
    conditionByKey.set(group.label, view);
  }

  const { unique: uniqueConditionIds, hadDuplicates: duplicateConditions } =
    dedupePreservingOrder(input.conditionIds);

  if (duplicateConditions) {
    warnings.push("DUPLICATE_CONDITION_IDS_IGNORED");
  }

  const selectedConditions: DiagnosisConditionView[] = [];
  const unknownConditions: string[] = [];

  for (const key of uniqueConditionIds) {
    const condition = conditionByKey.get(key);
    if (condition === undefined) {
      unknownConditions.push(key);
    } else if (!selectedConditions.some((item) => item.id === condition.id)) {
      selectedConditions.push(condition);
    }
  }

  if (unknownConditions.length > 0) {
    throw new InvalidRequestError(
      "Ada kondisi lingkungan yang tidak dikenali untuk tanaman ini",
      unknownConditions.map((id) => ({
        field: "conditionIds",
        message: `Kondisi tidak ditemukan pada tanaman ${input.plantId}: ${id}`,
      }))
    );
  }

  if (diseasesWithSymptoms.length === 0) {
    warnings.push("NO_DISEASE_DATA_FOR_PLANT");
    return {
      input: {
        plantId: input.plantId,
        plantIri,
        plantLabel,
        varietyId,
        varietyIri,
        varietyLabel,
        phaseId,
        phaseIri,
        phaseLabel,
        symptomIds: selectedIds,
        symptoms: [],
        conditionIds: selectedConditions.map((item) => item.id),
        conditions: selectedConditions,
        topN: input.topN,
      },
      candidates: [],
      reasoning: {
        status: "DEGRADED",
        modelVersion: REASONING_MODEL_VERSION,
        ontologyVersion: null,
        checksum: null,
        categoryCounts: null,
        categorySource: null,
      },
      warnings,
      message:
        "Tidak ada data penyakit untuk tanaman ini di knowledge base.",
    };
  }

  const symptomsById = symptomIndex(diseasesWithSymptoms);
  const selectedSymptoms: DiagnosisSymptomView[] = [];
  const unknownSymptoms: string[] = [];

  for (const id of selectedIds) {
    const symptom = symptomsById.get(id);
    if (symptom === undefined) {
      unknownSymptoms.push(id);
    } else {
      selectedSymptoms.push(symptom);
    }
  }

  if (unknownSymptoms.length > 0) {
    throw new InvalidRequestError(
      "Ada gejala yang tidak dikenali untuk tanaman ini",
      unknownSymptoms.map((id) => ({
        field: "symptomIds",
        message: `Gejala tidak ditemukan pada tanaman ${input.plantId}: ${id}`,
      }))
    );
  }

  const selected = selectedSymptoms.map((symptom) => symptom.id);

  const reasoningResult = reason(dataset, selected, {
    topN: input.topN,
    phaseIri,
    conditionGroups: selectedConditions.map((condition) => condition.id),
  });
  const top = reasoningResult.candidates;
  const topIris = top.map((candidate) => candidate.disease.iri);

  for (const warning of reasoningResult.warnings) {
    if (!warnings.includes(warning)) {
      warnings.push(warning);
    }
  }

  let reasoning: DiagnosisReasoningInfo = {
    status: "DEGRADED",
    modelVersion: REASONING_MODEL_VERSION,
    ontologyVersion: null,
    checksum: null,
    categoryCounts: null,
    categorySource: null,
  };
  let categories: Record<string, string> = {};

  try {
    const [fusekiData, status] = await Promise.all([
      getFusekiDiseaseCategories(topIris),
      getReasoningStatus(requestId),
    ]);

    categories = fusekiData.categories;
    reasoning = toReasoningInfo(status, fusekiData.counts, "FUSEKI");
  } catch (fusekiError) {
    try {
      const [categoryData, status] = await Promise.all([
        getDiseaseCategories(topIris, requestId),
        getReasoningStatus(requestId),
      ]);

      categories = categoryData.categories;
      reasoning = toReasoningInfo(status, categoryData.counts, "JAVA");
    } catch (error) {
      warnings.push("REASONING_UNAVAILABLE");
      console.warn(
        `[${requestId ?? "-"}] Diagnosis berjalan tanpa reasoning API:`,
        error instanceof Error ? error.message : String(error)
      );
      console.warn(
        `[${requestId ?? "-"}] Kategori Fuseki gagal:`,
        fusekiError instanceof Error ? fusekiError.message : String(fusekiError)
      );
    }
  }

  const controlsByDisease = await getControlsForDiseases(topIris);

  let unclassifiedCount = 0;

  const candidates: DiagnosisCandidate[] = top.map((candidate) => {
    const category = categories[candidate.disease.iri] ?? null;
    if (category === null && reasoning.status === "UP") {
      unclassifiedCount++;
    }

    return {
      diseaseId: candidate.disease.id,
      diseaseIri: candidate.disease.iri,
      label: candidate.disease.label,
      score: candidate.score,
      matchRatio: candidate.scoreComponents.completeness,
      coverage: candidate.scoreComponents.coverage,
      matchedCount: candidate.matchedSymptoms.length,
      selectedCount: selected.length,
      totalSymptoms: candidate.disease.symptoms.length,
      matchedSymptoms: candidate.matchedSymptoms.map(toSymptomView),
      unmatchedSelectedSymptoms: candidate.unexplainedSymptoms.map(
        toSymptomView
      ),
      category,
      varietyMatch: varietyMatch(selectedVariety, candidate.disease.iri),
      controls: controlsByDisease[candidate.disease.iri] ?? [],
      riskFactors: candidate.disease.riskFactors.map((factor) => ({
        id: factor.id,
        iri: factor.iri,
        label: factor.label,
      })),
      conditionMatchCount: candidate.conditionMatchCount,
      phaseMatch: candidate.phaseMatch,
      evidence: candidate.evidence,
      explanation: explainWithPhase(
        explainCandidate(candidate),
        candidate.phaseMatch,
        phaseLabel
      ),
      scoreComponents: candidate.scoreComponents,
    };
  });

  if (candidates.length === 0) {
    if (!warnings.includes("NO_MATCHING_DISEASE")) {
      warnings.push("NO_MATCHING_DISEASE");
    }
  }

  if (unclassifiedCount > 0) {
    warnings.push("DISEASE_CATEGORY_UNCLASSIFIED");
  }

  return {
    input: {
      plantId: input.plantId,
      plantIri,
      plantLabel,
      varietyId,
      varietyIri,
      varietyLabel,
      phaseId,
      phaseIri,
      phaseLabel,
      symptomIds: selected,
      symptoms: selectedSymptoms,
      conditionIds: selectedConditions.map((item) => item.id),
      conditions: selectedConditions,
      topN: input.topN,
    },
    candidates,
    reasoning,
    warnings,
    message: buildMessage(candidates.length, reasoningResult.totalMatched),
  };
}

function toReasoningInfo(
  status: ReasoningStatus,
  counts: Record<string, number>,
  categorySource: "FUSEKI" | "JAVA"
): DiagnosisReasoningInfo {
  return {
    status: status.ready ? "UP" : "DEGRADED",
    modelVersion: REASONING_MODEL_VERSION,
    ontologyVersion: status.version ?? null,
    checksum: status.checksum ?? null,
    categoryCounts: counts,
    categorySource,
  };
}

function toSymptomView(symptom: DiagnosisSymptom): DiagnosisSymptomView {
  return {
    id: symptom.id,
    iri: symptom.iri,
    label: symptom.label,
    definition: symptom.definition,
    image: symptom.image,
  };
}

function buildMessage(candidateCount: number, totalMatched: number): string {
  if (candidateCount === 0) {
    return "Tidak ada penyakit yang cocok dengan gejala yang dipilih.";
  }
  if (candidateCount === totalMatched) {
    return `Ditemukan ${totalMatched} kandidat penyakit berdasarkan gejala yang dipilih.`;
  }
  return `Menampilkan ${candidateCount} dari ${totalMatched} kandidat penyakit yang cocok.`;
}
