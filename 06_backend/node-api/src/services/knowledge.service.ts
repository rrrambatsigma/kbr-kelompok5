import { ptpNamespace } from "../config/fuseki.js";
import { PHASE_ORDER, DISEASE_CATEGORY_PRIORITY } from "../config/ontology.js";
import { InvalidRequestError, NotFoundError } from "../lib/errors.js";
import {
  ask,
  localName,
  requireIntegerTerm,
  select,
  termValue,
  type SparqlBinding,
} from "./fuseki.service.js";
import { imageFor, type EntityImage } from "./media.service.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
`;

const SAFE_IRI = /^https?:\/\/[^\s<>"{}|\\^`]+$/;
const SAFE_LOCAL_NAME = /^[A-Za-z_][A-Za-z0-9_.-]*$/;

export function toIri(raw: string): string {
  const trimmed = raw.trim();

  if (SAFE_IRI.test(trimmed)) {
    return trimmed;
  }

  if (!SAFE_LOCAL_NAME.test(trimmed)) {
    throw new InvalidRequestError(
      `ID tidak valid: "${raw}". Gunakan local name atau IRI penuh.`
    );
  }

  return `${ptpNamespace}${trimmed}`;
}

export interface NamedEntity {
  id: string;
  iri: string;
  label: string;
}

export interface PlantSummary extends NamedEntity {
  scientificName: string | null;
  diseaseCount: number;
  growthConditions: NamedEntity[];
  image: EntityImage | null;
}

export interface DiseaseSummary extends NamedEntity {
  plantId: string | null;
  plantLabel: string | null;
  symptomCount: number;
  description: string | null;
  severity: string | null;
  image: EntityImage | null;
}

export interface SymptomSummary extends NamedEntity {
  partId: string | null;
  partLabel: string | null;
  canonicalId: string | null;
  canonicalLabel: string | null;
  code: string | null;
  definition: string | null;
  image: EntityImage | null;
  isGeneric: boolean;
  observationCount?: number;
  diseaseCount?: number;
}

export interface PhaseSummary extends NamedEntity {
  diseaseCount: number;
}

export interface VarietySummary extends NamedEntity {
  plantId: string;
  plantLabel: string | null;
  resistantTo: NamedEntity[];
  susceptibleTo: NamedEntity[];
}

export interface ControlSummary extends NamedEntity {
  description: string | null;
}

export interface PathogenSummary extends NamedEntity {
  scientificName: string | null;
}

export interface RiskFactorEvidence {
  quote: string | null;
  source: string | null;
  locator: string | null;
  quality: string | null;
}

export interface RiskFactorSummary extends NamedEntity {
  category: string | null;
  description: string | null;
  evidence: RiskFactorEvidence | null;
}

export interface DiseaseDetail extends DiseaseSummary {
  symptoms: SymptomSummary[];
  controls: ControlSummary[];
  pathogens: PathogenSummary[];
  parts: NamedEntity[];
  phases: NamedEntity[];
  riskFactors: RiskFactorSummary[];
  plantGrowthConditions: NamedEntity[];
}

export interface CanonicalSymptom {
  id: string;
  iri: string;
  label: string;
  definition: string | null;
  image: EntityImage | null;
}

export interface DiagnosisSymptom {
  id: string;
  iri: string;
  label: string;
  definition: string | null;
  image: EntityImage | null;
  part?: string | null;
  canonical: CanonicalSymptom | null;
}

export interface DiagnosisDisease {
  id: string;
  iri: string;
  label: string;
  symptoms: DiagnosisSymptom[];
  riskFactors: NamedEntity[];
  conditionGroups: string[];
  phases: NamedEntity[];
  description: string | null;
  severity: string | null;
}

export interface ConditionGroup {
  id: string;
  label: string;
  kind: "risk" | "growth";
  diseaseCount: number;
}

export interface PracticeSummary extends NamedEntity {
  definition: string | null;
  frequency: string | null;
  /**
   * true untuk kelas sarana produksi (subtree `Pupuk`, mis. Pupuk Urea).
   * Frontend M3 hanya menampilkan praktik budidaya, bukan jenis pupuk.
   */
  isInput: boolean;
}

export interface EnvironmentValueRange {
  min: number | null;
  max: number | null;
  unit: string | null;
  label: string;
  sourceId: string | null;
  locator: string | null;
}

export interface EnvironmentOption extends NamedEntity {
  range?: EnvironmentValueRange | null;
}

export interface EnvironmentOptionGroup {
  key: string;
  label: string;
  options: EnvironmentOption[];
}

/**
 * Dimensi kuesioner lingkungan M3. ID diambil dari individu ontology
 * `Kondisi*`; label/IRI tetap dibaca dari Fuseki, bukan dikarang di UI.
 */
const ENVIRONMENT_OPTION_GROUPS: Array<{
  key: string;
  label: string;
  ids: string[];
}> = [
  {
    key: "curahHujan",
    label: "Curah hujan",
    ids: [
      "KondisiCurahHujanRendah",
      "KondisiCurahHujanSedang",
      "KondisiCurahHujanTinggi",
    ],
  },
  {
    key: "suhu",
    label: "Suhu udara",
    ids: [
      "KondisiSuhuDingin",
      "KondisiSuhuSedang",
      "KondisiSuhuHangat",
    ],
  },
  {
    key: "tanah",
    label: "Kondisi tanah",
    ids: [
      "KondisiTanahAsam",
      "KondisiTanahNetral",
      "KondisiTanahBasa",
    ],
  },
  {
    key: "kelembapanUdara",
    label: "Kelembapan udara",
    ids: [
      "KondisiKelembapanUdaraRendah",
      "KondisiKelembapanUdaraSedang",
      "KondisiKelembapanUdaraTinggi",
    ],
  },
  {
    key: "cahaya",
    label: "Intensitas cahaya",
    ids: [
      "KondisiCahayaRendah",
      "KondisiCahayaSedang",
      "KondisiCahayaTinggi",
    ],
  },
];

/**
 * Rentang kategori mengikuti ambang numerik SWRL di
 * `04_ontology/kb/catalog.ttl`. Dipakai hanya untuk memberi konteks angka pada
 * pilihan kuesioner; rentang kebutuhan tanaman tetap dibaca dari ontology.
 */
export const CONDITION_THRESHOLD_RANGES: Record<
  string,
  { min: number | null; max: number | null; unit: string | null }
> = {
  KondisiCurahHujanRendah: { min: null, max: 1000, unit: "mm" },
  KondisiCurahHujanSedang: { min: 1000, max: 2500, unit: "mm" },
  KondisiCurahHujanTinggi: { min: 2500, max: null, unit: "mm" },
  KondisiSuhuDingin: { min: null, max: 20, unit: "°C" },
  KondisiSuhuSedang: { min: 20, max: 27, unit: "°C" },
  KondisiSuhuHangat: { min: 27, max: null, unit: "°C" },
  KondisiKelembapanUdaraRendah: { min: null, max: 60, unit: "%" },
  KondisiKelembapanUdaraSedang: { min: 60, max: 80, unit: "%" },
  KondisiKelembapanUdaraTinggi: { min: 80, max: null, unit: "%" },
  KondisiCahayaRendah: { min: null, max: 8, unit: "jam" },
  KondisiCahayaSedang: { min: 8, max: 12, unit: "jam" },
  KondisiCahayaTinggi: { min: 12, max: null, unit: "jam" },
  KondisiTanahAsam: { min: null, max: 6.5, unit: "pH" },
  KondisiTanahNetral: { min: 6.5, max: 7.5, unit: "pH" },
  KondisiTanahBasa: { min: 7.5, max: null, unit: "pH" },
};

/**
 * Jembatan kategori M3 ke kelas klasifikasi SWRL. Enam kelas ini adalah
 * kategori lingkungan yang sudah ada di kuesioner M3 tetapi belum punya
 * observasi numerik sehingga aturan SWRL-nya belum pernah firing.
 */
export const SWRL_M3_CONDITION_CLASSES: Record<string, string> = {
  KondisiSuhuDingin: "SuhuRendah",
  KondisiCurahHujanRendah: "CurahHujanRendah",
  KondisiCurahHujanSedang: "CurahHujanSedang",
  KondisiTanahAsam: "pHMasam",
  KondisiTanahNetral: "pHNetral",
  KondisiTanahBasa: "pHBasa",
};

function thresholdRangeForCondition(
  conditionId: string
): EnvironmentValueRange | null {
  const threshold = CONDITION_THRESHOLD_RANGES[conditionId];
  if (threshold === undefined) {
    return null;
  }
  return {
    min: threshold.min,
    max: threshold.max,
    unit: threshold.unit,
    label: rangeLabel(threshold.min, threshold.max, threshold.unit),
    sourceId: null,
    locator: "Ambang numerik ontology",
  };
}

export function environmentGroupForCondition(conditionId: string): string | null {
  const normalized = conditionId.trim();
  if (normalized === "") {
    return null;
  }
  for (const group of ENVIRONMENT_OPTION_GROUPS) {
    if (group.ids.includes(normalized)) {
      return group.key;
    }
  }
  return null;
}

export async function listEnvironmentOptions(
  plantId?: string
): Promise<EnvironmentOptionGroup[]> {
  const allIds = ENVIRONMENT_OPTION_GROUPS.flatMap((group) => group.ids);
  const values = allIds.map((id) => `<${toIri(id)}>`).join(" ");

  const result = await select(`
    ${PREFIXES}
    SELECT ?condition ?label ?definition
    WHERE {
      VALUES ?condition { ${values} }
      OPTIONAL { ?condition rdfs:label ?label }
      OPTIONAL { ?condition rdfs:comment ?definition }
    }
  `);

  const byIri = new Map<
    string,
    {
      id: string;
      iri: string;
      label: string;
      definition: string | null;
      range: EnvironmentValueRange | null;
    }
  >();

  let rangeByIri = new Map<string, EnvironmentValueRange>();
  if (plantId !== undefined && plantId.trim() !== "") {
    const plantIri = toIri(plantId.trim());
    const rangeResult = await select(`
      ${PREFIXES}
      SELECT ?condition ?min ?max ?unit ?source ?locator
      WHERE {
        <${plantIri}> ptp:memilikiKebutuhanLingkungan ?requirement .
        ?requirement ptp:menggambarkanKondisi ?condition .
        OPTIONAL { ?requirement ptp:nilaiMin ?min }
        OPTIONAL { ?requirement ptp:nilaiMaks ?max }
        OPTIONAL { ?requirement ptp:satuan ?unit }
        OPTIONAL {
          ?requirement ptp:didukungOleh ?evidence .
          OPTIONAL { ?evidence ptp:dokumenSumber ?source }
          OPTIONAL { ?evidence ptp:locatorSumber ?locator }
        }
      }
    `);
    for (const row of rangeResult.results.bindings) {
      const conditionIri = termValue(row, "condition");
      if (conditionIri === undefined || rangeByIri.has(conditionIri)) {
        continue;
      }
      const min = parseOptionalNumber(row["min"]);
      const max = parseOptionalNumber(row["max"]);
      const unit = termValue(row, "unit") ?? null;
      if (min === null && max === null) {
        continue;
      }
      rangeByIri.set(conditionIri, {
        min,
        max,
        unit,
        label: rangeLabel(min, max, unit),
        sourceId: termValue(row, "source") ?? null,
        locator: termValue(row, "locator") ?? null,
      });
    }
  }

  for (const row of result.results.bindings) {
    const iri = termValue(row, "condition");
    if (iri === undefined) {
      continue;
    }
    const plantRange = rangeByIri.get(iri) ?? null;
    byIri.set(iri, {
      id: localName(iri),
      iri,
      label: labelOrFallback(row, iri),
      definition: termValue(row, "definition") ?? null,
      range: plantRange ?? thresholdRangeForCondition(localName(iri)),
    });
  }

  return ENVIRONMENT_OPTION_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    options: group.ids
      .map((id) => byIri.get(toIri(id)))
      .filter(
        (
          item
        ): item is {
          id: string;
          iri: string;
          label: string;
          definition: string | null;
          range: EnvironmentValueRange | null;
        } => item !== undefined
      )
      .map(({ id, iri, label, range }) => ({ id, iri, label, range })),
  })).filter((group) => group.options.length > 0);
}

function parseOptionalNumber(binding: { value: string } | undefined): number | null {
  if (binding === undefined) {
    return null;
  }
  const parsed = Number(binding.value);
  return Number.isFinite(parsed) ? parsed : null;
}

function rangeLabel(
  min: number | null,
  max: number | null,
  unit: string | null
): string {
  const suffix = unit === null || unit === "" ? "" : ` ${unit}`;
  if (min !== null && max !== null && min === max) {
    return `${min}${suffix}`;
  }
  if (min !== null && max !== null) {
    return `${min}–${max}${suffix}`;
  }
  if (min !== null) {
    return `≥ ${min}${suffix}`;
  }
  return `≤ ${max}${suffix}`;
}

export interface KnowledgeStats {
  plants: number;
  diseases: number;
  symptomObservations: number;
  canonicalConcepts: number;
  controls: number;
  varieties: number;
  phases: number;
  swrlRules: number;
  triples: number;
}

export interface DiagnosisDatasetStats {
  diseaseCount: number;
  diseaseWithSymptomsCount: number;
  symptomObservationCount: number;
  canonicalObservationCount: number;
  canonicalConceptCount: number;
}

/**
 * Bentuk data ternormalisasi yang menjadi input mesin reasoning.
 *
 * Layer ini sengaja tidak mengetahui SPARQL/ontology mentah; engine hanya
 * menerima struktur ini. Dengan begitu ontology sementara bisa diganti tanpa
 * mengubah engine.
 */
export interface DiagnosisDataset {
  plant: PlantSummary;
  diseases: DiagnosisDisease[];
  /** Semua kelas fase yang bisa dipilih, termasuk yang belum punya tautan. */
  phaseOptions: PhaseSummary[];
  /** Kondisi lingkungan yang bisa dipilih untuk tanaman ini. */
  conditionOptions: ConditionGroup[];
  stats: DiagnosisDatasetStats;
}

function buildConditionOptions(
  plant: PlantSummary,
  diseases: DiagnosisDisease[]
): ConditionGroup[] {
  const riskGroups = new Map<string, Set<string>>();

  for (const disease of diseases) {
    for (const group of disease.conditionGroups) {
      const linked = riskGroups.get(group) ?? new Set<string>();
      linked.add(disease.iri);
      riskGroups.set(group, linked);
    }
  }

  const options: ConditionGroup[] = [...riskGroups.entries()].map(
    ([label, linked]) => ({
      id: label,
      label,
      kind: "risk",
      diseaseCount: linked.size,
    })
  );

  for (const condition of plant.growthConditions) {
    if (options.some((item) => item.id === condition.label)) {
      continue;
    }
    options.push({
      id: condition.label,
      label: condition.label,
      kind: "growth",
      diseaseCount: 0,
    });
  }

  return options.sort(
    (left, right) =>
      (left.kind === right.kind ? 0 : left.kind === "growth" ? -1 : 1) ||
      left.label.localeCompare(right.label, "id")
  );
}

function humanizeLocalName(iri: string): string {
  return localName(iri)
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function labelOrFallback(binding: SparqlBinding, iri: string): string {
  return termValue(binding, "label") ?? humanizeLocalName(iri);
}

export async function plantExists(id: string): Promise<boolean> {
  const iri = toIri(id);
  return ask(`
    ${PREFIXES}
    ASK { <${iri}> a ptp:TanamanPangan }
  `);
}

export async function listPlants(): Promise<PlantSummary[]> {
  const [result, conditionRows] = await Promise.all([
    select(`
      ${PREFIXES}
      SELECT ?plant ?label ?scientificName
             (COUNT(DISTINCT ?disease) AS ?diseaseCount)
      WHERE {
        ?plant a ptp:TanamanPangan .
        OPTIONAL { ?plant rdfs:label ?label }
        OPTIONAL { ?plant ptp:namaIlmiah ?scientificName }
        OPTIONAL { ?disease ptp:menyerangTanaman ?plant }
      }
      GROUP BY ?plant ?label ?scientificName
      ORDER BY ?label
    `),
    rows(`
      ${PREFIXES}
      SELECT ?plant ?condition ?label
      WHERE {
        ?plant a ptp:TanamanPangan ;
               ptp:memilikiKondisiTumbuh ?condition .
        OPTIONAL { ?condition rdfs:label ?label }
      }
      ORDER BY ?label
    `),
  ]);

  const growthByPlant = new Map<string, NamedEntity[]>();

  for (const row of conditionRows) {
    const plantIri = termValue(row, "plant");
    const conditionIri = termValue(row, "condition");

    if (plantIri === undefined || conditionIri === undefined) {
      continue;
    }

    const list = growthByPlant.get(plantIri) ?? [];
    if (!list.some((item) => item.iri === conditionIri)) {
      list.push({
        id: localName(conditionIri),
        iri: conditionIri,
        label: labelOrFallback(row, conditionIri),
      });
    }
    growthByPlant.set(plantIri, list);
  }

  return result.results.bindings.map((binding) => {
    const iri = termValue(binding, "plant");
    if (iri === undefined) {
      throw new InvalidRequestError("Fuseki mengembalikan tanaman tanpa IRI");
    }
    return {
      id: localName(iri),
      iri,
      label: labelOrFallback(binding, iri),
      scientificName: termValue(binding, "scientificName") ?? null,
      diseaseCount: requireIntegerTerm(binding, "diseaseCount"),
      growthConditions: growthByPlant.get(iri) ?? [],
      image: imageFor("plant", localName(iri)),
    };
  });
}

export async function listPhases(plantId?: string): Promise<PhaseSummary[]> {
  const plantIri = plantId === undefined ? null : toIri(plantId);

  if (plantId !== undefined && !(await plantExists(plantId))) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const plantFilter =
    plantIri === null ? "" : `FILTER(?plant = <${plantIri}>)`;

  const phaseScope =
    plantIri === null
      ? `?phase a owl:Class ;
              rdfs:subClassOf+ ptp:FasePertumbuhan .`
      : `{
          ?phase a owl:Class ;
                 rdfs:subClassOf+ ptp:FasePertumbuhan .
          FILTER EXISTS {
            ?disease ptp:menyerangTanaman <${plantIri}> ;
                     ptp:menyerangFase ?scopePhase .
            ?scopePhase a ?scopeType .
            ?scopeType rdfs:subClassOf* ?phase .
          }
        }
        UNION
        {
          <${plantIri}> ptp:memilikiFasePertumbuhan ?scopePhase .
          ?scopePhase a ?phase .
          ?phase rdfs:subClassOf* ptp:FasePertumbuhan .
          FILTER(?phase != ptp:FasePertumbuhan)
        }`;

  const result = await select(`
    ${PREFIXES}
    SELECT ?phase ?label (COUNT(DISTINCT ?disease) AS ?diseaseCount)
    WHERE {
      ${phaseScope}
      OPTIONAL { ?phase rdfs:label ?label }
      OPTIONAL {
        ?disease ptp:menyerangTanaman ?plant ;
                 ptp:menyerangFase ?phaseIndividual .
        ?phaseIndividual a ?phaseType .
        ?phaseType rdfs:subClassOf* ?phase .
        ${plantFilter}
      }
    }
    GROUP BY ?phase ?label
  `);

  const phases = result.results.bindings.map((binding) => {
    const iri = termValue(binding, "phase");
    if (iri === undefined) {
      throw new InvalidRequestError("Fuseki mengembalikan fase tanpa IRI");
    }
    return {
      id: localName(iri),
      iri,
      label: labelOrFallback(binding, iri),
      diseaseCount: requireIntegerTerm(binding, "diseaseCount"),
    };
  });

  return phases.sort((left, right) => {
    const leftOrder = PHASE_ORDER.indexOf(
      left.id as (typeof PHASE_ORDER)[number]
    );
    const rightOrder = PHASE_ORDER.indexOf(
      right.id as (typeof PHASE_ORDER)[number]
    );
    return (
      (leftOrder === -1 ? PHASE_ORDER.length : leftOrder) -
        (rightOrder === -1 ? PHASE_ORDER.length : rightOrder) ||
      left.label.localeCompare(right.label, "id")
    );
  });
}

export async function listVarieties(
  plantId?: string
): Promise<VarietySummary[]> {
  const plantIri = plantId === undefined ? null : toIri(plantId);

  if (plantId !== undefined && !(await plantExists(plantId))) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const plantFilter =
    plantIri === null ? "" : `FILTER(?plant = <${plantIri}>)`;

  const varietyRows = await rows(`
    ${PREFIXES}
    SELECT ?variety ?label ?plant ?plantLabel
    WHERE {
      ?plant a ptp:TanamanPangan ;
             ptp:memilikiVarietas ?variety .
      OPTIONAL { ?variety rdfs:label ?label }
      OPTIONAL { ?plant rdfs:label ?plantLabel }
      ${plantFilter}
    }
    ORDER BY ?label
  `);

  const resistanceRows = await rows(`
    ${PREFIXES}
    SELECT ?variety ?disease ?diseaseLabel ?relation
    WHERE {
      ?variety ?relation ?disease .
      FILTER(?relation IN (ptp:tahanTerhadap, ptp:rentanTerhadap))
      OPTIONAL { ?disease rdfs:label ?diseaseLabel }
    }
    ORDER BY ?diseaseLabel
  `);

  const resistant = new Map<string, NamedEntity[]>();
  const susceptible = new Map<string, NamedEntity[]>();

  for (const row of resistanceRows) {
    const varietyIri = termValue(row, "variety");
    const diseaseIri = termValue(row, "disease");
    const relation = termValue(row, "relation");

    if (varietyIri === undefined || diseaseIri === undefined || relation === undefined) {
      continue;
    }

    const target = relation === `${ptpNamespace}tahanTerhadap`
      ? resistant
      : susceptible;
    const list = target.get(varietyIri) ?? [];
    list.push({
      id: localName(diseaseIri),
      iri: diseaseIri,
      label: termValue(row, "diseaseLabel") ?? localName(diseaseIri),
    });
    target.set(varietyIri, list);
  }

  const seen = new Set<string>();

  return varietyRows
    .map((binding) => {
      const iri = requireTerm(binding, "variety", "varietas");
      const plantValue = requireTerm(binding, "plant", "tanaman");
      return {
        id: localName(iri),
        iri,
        label: labelOrFallback(binding, iri),
        plantId: localName(plantValue),
        plantLabel: termValue(binding, "plantLabel") ?? null,
        resistantTo: resistant.get(iri) ?? [],
        susceptibleTo: susceptible.get(iri) ?? [],
      };
    })
    .filter((item) => {
      if (seen.has(item.iri)) {
        return false;
      }
      seen.add(item.iri);
      return true;
    });
}

export interface PlantDetail extends PlantSummary {
  diseases: DiseaseSummary[];
  phases: NamedEntity[];
}

export async function getPlant(id: string): Promise<PlantDetail> {
  const iri = toIri(id);
  const plants = await listPlants();
  const plant = plants.find((item) => item.iri === iri);

  if (plant === undefined) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${id}`);
  }

  const [diseases, phaseRows] = await Promise.all([
    listDiseases(id),
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?phase ?label
      WHERE {
        <${iri}> ptp:memilikiFasePertumbuhan ?phase .
        OPTIONAL { ?phase rdfs:label ?label }
      }
      ORDER BY ?label
    `),
  ]);

  return { ...plant, diseases, phases: namedEntities(phaseRows, "phase") };
}

export interface FusekiCategoryData {
  categories: Record<string, string>;
  counts: Record<string, number>;
}

export interface DiseaseReasoningFacts {
  diseaseId: string;
  categories: NamedEntity[];
  parts: NamedEntity[];
  source: "fuseki";
}

function categoryFilter(): string {
  return DISEASE_CATEGORY_PRIORITY.map((item) => `ptp:${item}`).join(", ");
}

export async function getFusekiDiseaseCategories(
  diseaseIris: string[]
): Promise<FusekiCategoryData> {
  const counts: Record<string, number> = {};
  const countRows = await rows(`
    ${PREFIXES}
    SELECT ?category (COUNT(DISTINCT ?disease) AS ?count)
    WHERE {
      ?disease a ?category .
      FILTER(?category IN (${categoryFilter()}))
    }
    GROUP BY ?category
  `);

  for (const row of countRows) {
    const categoryIri = requireTerm(row, "category", "kategori");
    counts[localName(categoryIri)] = requireIntegerTerm(row, "count");
  }

  const categories: Record<string, string> = {};

  if (diseaseIris.length > 0) {
    const values = diseaseIris.map((iri) => `<${iri}>`).join(" ");
    const categoryRows = await rows(`
      ${PREFIXES}
      SELECT ?disease ?category
      WHERE {
        VALUES ?disease { ${values} }
        ?disease a ?category .
        FILTER(?category IN (${categoryFilter()}))
      }
    `);

    const byDisease = new Map<string, string[]>();
    for (const row of categoryRows) {
      const diseaseIri = requireTerm(row, "disease", "penyakit");
      const category = localName(requireTerm(row, "category", "kategori"));
      const list = byDisease.get(diseaseIri) ?? [];
      list.push(category);
      byDisease.set(diseaseIri, list);
    }

    for (const [diseaseIri, list] of byDisease) {
      const selected = DISEASE_CATEGORY_PRIORITY.find((item) =>
        list.includes(item)
      );
      if (selected !== undefined) {
        categories[diseaseIri] = selected;
      }
    }
  }

  return { categories, counts };
}

export async function getDiseaseReasoning(
  id: string
): Promise<DiseaseReasoningFacts> {
  const iri = toIri(id);

  const [categoryRows, partRows] = await Promise.all([
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?category ?label
      WHERE {
        VALUES ?disease { <${iri}> }
        ?disease a ?category .
        FILTER(?category IN (${categoryFilter()}))
        OPTIONAL { ?category rdfs:label ?label }
      }
      ORDER BY ?category
    `),
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?part ?label
      WHERE {
        VALUES ?disease { <${iri}> }
        ?disease ptp:menyerangBagian ?part .
        OPTIONAL { ?part rdfs:label ?label }
      }
      ORDER BY ?label
    `),
  ]);

  return {
    diseaseId: localName(iri),
    source: "fuseki",
    categories: categoryRows.map((row) => {
      const categoryIri = requireTerm(row, "category", "kategori");
      return {
        id: localName(categoryIri),
        iri: categoryIri,
        label: labelOrFallback(row, categoryIri),
      };
    }),
    parts: partRows.map((row) => {
      const partIri = requireTerm(row, "part", "bagian");
      return {
        id: localName(partIri),
        iri: partIri,
        label: labelOrFallback(row, partIri),
      };
    }),
  };
}

export async function listDiseases(plantId?: string): Promise<DiseaseSummary[]> {
  const plantIri = plantId === undefined ? null : toIri(plantId);

  if (plantId !== undefined && !(await plantExists(plantId))) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const plantFilter =
    plantIri === null ? "" : `FILTER(?plant = <${plantIri}>)`;

  const [result, symptomRows] = await Promise.all([
    select(`
      ${PREFIXES}
      SELECT ?disease ?label ?plant ?plantLabel ?description
             (SAMPLE(?severity) AS ?severity)
             (COUNT(DISTINCT ?symptom) AS ?symptomCount)
      WHERE {
        ?disease a ptp:Penyakit .
        OPTIONAL { ?disease rdfs:label ?label }
        OPTIONAL { ?disease ptp:deskripsiPenyakit ?description }
        OPTIONAL { ?disease ptp:tingkatKeparahan ?severity }
        OPTIONAL {
          ?disease ptp:menyerangTanaman ?plant .
          OPTIONAL { ?plant rdfs:label ?plantLabel }
        }
        OPTIONAL { ?disease ptp:memilikiGejala ?symptom }
        ${plantFilter}
      }
      GROUP BY ?disease ?label ?plant ?plantLabel ?description
      ORDER BY ?label
    `),
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?disease ?symptom
      WHERE {
        ?disease a ptp:Penyakit ;
                 ptp:memilikiGejala ?observation .
        ?observation ptp:memilikiGejalaKanonik ?symptom .
      }
    `),
  ]);

  const imagesByDisease = new Map<string, EntityImage>();
  for (const row of symptomRows) {
    const diseaseIri = termValue(row, "disease");
    const symptomIri = termValue(row, "symptom");
    if (
      diseaseIri === undefined ||
      symptomIri === undefined ||
      imagesByDisease.has(diseaseIri)
    ) {
      continue;
    }
    const image = imageFor("symptom", localName(symptomIri));
    if (image !== null) {
      imagesByDisease.set(diseaseIri, image);
    }
  }

  return result.results.bindings.map((binding) => {
    const iri = termValue(binding, "disease");
    if (iri === undefined) {
      throw new InvalidRequestError("Fuseki mengembalikan penyakit tanpa IRI");
    }
    const plantValue = termValue(binding, "plant");

    return {
      id: localName(iri),
      iri,
      label: labelOrFallback(binding, iri),
      plantId: plantValue === undefined ? null : localName(plantValue),
      plantLabel: termValue(binding, "plantLabel") ?? null,
      symptomCount: requireIntegerTerm(binding, "symptomCount"),
      description: termValue(binding, "description") ?? null,
      severity: termValue(binding, "severity") ?? null,
      image: imagesByDisease.get(iri) ?? null,
    };
  });
}

async function rows(query: string): Promise<SparqlBinding[]> {
  const result = await select(query);
  return result.results.bindings;
}

export async function getDisease(id: string): Promise<DiseaseDetail> {
  const iri = toIri(id);

  const infoRows = await rows(`
    ${PREFIXES}
    SELECT ?disease ?label ?plant ?plantLabel ?description ?severity
    WHERE {
      VALUES ?disease { <${iri}> }
      ?disease a ptp:Penyakit .
      OPTIONAL { ?disease rdfs:label ?label }
      OPTIONAL { ?disease ptp:deskripsiPenyakit ?description }
      OPTIONAL { ?disease ptp:tingkatKeparahan ?severity }
      OPTIONAL {
        ?disease ptp:menyerangTanaman ?plant .
        OPTIONAL { ?plant rdfs:label ?plantLabel }
      }
    }
  `);

  const info = infoRows[0];

  if (info === undefined) {
    throw new NotFoundError(`Penyakit tidak ditemukan: ${id}`);
  }

  const [
    symptomRows,
    controlRows,
    pathogenRows,
    partRows,
    phaseRows,
    riskRows,
    growthRows,
  ] = await Promise.all([
      rows(`
        ${PREFIXES}
        SELECT ?symptom ?label
               (SAMPLE(?part) AS ?part)
               (SAMPLE(?partLabel) AS ?partLabel)
               (SAMPLE(?code) AS ?code)
               (SAMPLE(?canonical) AS ?canonical)
               (SAMPLE(?canonicalLabel) AS ?canonicalLabel)
               (SAMPLE(?definition) AS ?definition)
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:memilikiGejala ?symptom .
          OPTIONAL { ?symptom rdfs:label ?label }
          OPTIONAL {
            ?symptom ptp:terdapatPada ?part .
            OPTIONAL { ?part rdfs:label ?partLabel }
          }
          OPTIONAL {
            ?symptom ptp:memilikiGejalaKanonik ?canonical .
            OPTIONAL { ?canonical rdfs:label ?canonicalLabel }
            OPTIONAL { ?canonical ptp:kodeGejala ?code }
            OPTIONAL { ?canonical skos:definition ?definition }
          }
        }
        GROUP BY ?symptom ?label
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT ?control ?label
               (SAMPLE(?globalDescription) AS ?globalDescription)
               (GROUP_CONCAT(DISTINCT ?quote; separator=" ") AS ?quotes)
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:dikendalikanDengan ?control .
          OPTIONAL { ?control rdfs:label ?label }
          OPTIONAL { ?control ptp:deskripsiPengendalian ?globalDescription }
          OPTIONAL {
            ?disease ptp:didukungOleh ?evidence .
            ?evidence a ptp:BuktiPengendalian ;
                      ptp:kutipanSumber ?quote .
            ?control ptp:didukungOleh ?evidence .
          }
        }
        GROUP BY ?control ?label
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?pathogen ?label ?scientificName
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:disebabkanOleh ?pathogen .
          OPTIONAL { ?pathogen rdfs:label ?label }
          OPTIONAL { ?pathogen ptp:namaIlmiahPatogen ?scientificName }
        }
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?part ?label
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:menyerangBagian ?part .
          OPTIONAL { ?part rdfs:label ?label }
        }
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?phase ?label
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:menyerangFase ?phase .
          OPTIONAL { ?phase rdfs:label ?label }
        }
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT ?factor
               (SAMPLE(?label) AS ?label)
               (SAMPLE(?category) AS ?category)
               (SAMPLE(?condition) AS ?condition)
               (SAMPLE(?definition) AS ?definition)
               (SAMPLE(?quote) AS ?quote)
               (SAMPLE(?source) AS ?source)
               (SAMPLE(?locator) AS ?locator)
               (SAMPLE(?quality) AS ?quality)
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:dipengaruhiOleh ?factor .
          OPTIONAL { ?factor rdfs:label ?label }
          OPTIONAL { ?factor ptp:klasifikasiTurunan ?category }
          OPTIONAL { ?factor ptp:kondisi ?condition }
          OPTIONAL { ?factor skos:definition ?definition }
          OPTIONAL {
            ?factor ptp:didukungOleh ?evidence .
            OPTIONAL { ?evidence ptp:kutipanSumber ?quote }
            OPTIONAL { ?evidence ptp:dokumenSumber ?source }
            OPTIONAL { ?evidence ptp:identifierSumber ?locator }
            OPTIONAL { ?evidence ptp:catatanKualitas ?quality }
          }
        }
        GROUP BY ?factor
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?condition ?label
        WHERE {
          VALUES ?disease { <${iri}> }
          ?disease ptp:menyerangTanaman ?plant .
          ?plant ptp:memilikiKondisiTumbuh ?condition .
          OPTIONAL { ?condition rdfs:label ?label }
        }
        ORDER BY ?label
      `),
    ]);

  const plantIri = termValue(info, "plant");
  const detailImage =
    symptomRows
      .map((binding) => {
        const symptomIri = requireTerm(binding, "symptom", "gejala");
        return imageFor(
          "symptom",
          optionalLocalName(termValue(binding, "canonical")) ??
            localName(symptomIri)
        );
      })
      .find((image) => image !== null) ?? null;

  return {
    id: localName(iri),
    iri,
    label: labelOrFallback(info, iri),
    plantId: plantIri === undefined ? null : localName(plantIri),
    plantLabel: termValue(info, "plantLabel") ?? null,
    description: termValue(info, "description") ?? null,
    severity: termValue(info, "severity") ?? null,
    image: detailImage,
    symptomCount: symptomRows.length,
    symptoms: symptomRows.map((binding) => {
      const symptomIri = requireTerm(binding, "symptom", "gejala");
      const partId = optionalLocalName(termValue(binding, "part"));
      return {
        id: localName(symptomIri),
        iri: symptomIri,
        label: labelOrFallback(binding, symptomIri),
        partId,
        partLabel: termValue(binding, "partLabel") ?? null,
        canonicalId: optionalLocalName(termValue(binding, "canonical")),
        canonicalLabel: termValue(binding, "canonicalLabel") ?? null,
        code: termValue(binding, "code") ?? null,
        definition: termValue(binding, "definition") ?? null,
        image: imageFor(
          "symptom",
          optionalLocalName(termValue(binding, "canonical")) ??
            localName(symptomIri)
        ),
        isGeneric: partId === "TidakSpesifik",
      };
    }),
    controls: controlRows.map((binding) => {
      const controlIri = requireTerm(binding, "control", "pengendalian");
      const quotes = termValue(binding, "quotes");
      return {
        id: localName(controlIri),
        iri: controlIri,
        label: labelOrFallback(binding, controlIri),
        description:
          (quotes !== undefined && quotes.trim() !== "" ? quotes : null) ??
          termValue(binding, "globalDescription") ??
          null,
      };
    }),
    pathogens: pathogenRows.map((binding) => {
      const pathogenIri = requireTerm(binding, "pathogen", "patogen");
      return {
        id: localName(pathogenIri),
        iri: pathogenIri,
        label: labelOrFallback(binding, pathogenIri),
        scientificName: termValue(binding, "scientificName") ?? null,
      };
    }),
    parts: namedEntities(partRows, "part"),
    phases: namedEntities(phaseRows, "phase"),
    riskFactors: riskFactors(riskRows),
    plantGrowthConditions: namedEntities(growthRows, "condition"),
  };
}

function requireTerm(
  binding: SparqlBinding,
  key: string,
  description: string
): string {
  const value = termValue(binding, key);
  if (value === undefined) {
    throw new InvalidRequestError(`Fuseki mengembalikan ${description} tanpa IRI`);
  }
  return value;
}

function optionalLocalName(value: string | undefined): string | null {
  return value === undefined ? null : localName(value);
}

function namedEntities(
  bindings: SparqlBinding[],
  key: string
): NamedEntity[] {
  return bindings.map((binding) => {
    const iri = requireTerm(binding, key, key);
    return {
      id: localName(iri),
      iri,
      label: labelOrFallback(binding, iri),
    };
  });
}

function riskFactors(bindings: SparqlBinding[]): RiskFactorSummary[] {
  return bindings.map((binding) => {
    const iri = requireTerm(binding, "factor", "faktor risiko");
    const quote = termValue(binding, "quote") ?? null;
    const source = termValue(binding, "source") ?? null;
    const locator = termValue(binding, "locator") ?? null;
    const quality = termValue(binding, "quality") ?? null;
    const hasEvidence =
      quote !== null || source !== null || locator !== null || quality !== null;

    return {
      id: localName(iri),
      iri,
      label: labelOrFallback(binding, iri),
      category: termValue(binding, "category") ?? null,
      description:
        termValue(binding, "condition") ??
        termValue(binding, "definition") ??
        null,
      evidence: hasEvidence ? { quote, source, locator, quality } : null,
    };
  });
}

export async function listSymptoms(plantId?: string): Promise<SymptomSummary[]> {
  const plantIri = plantId === undefined ? null : toIri(plantId);

  if (plantId !== undefined && !(await plantExists(plantId))) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const query =
    plantIri === null
      ? `
        ${PREFIXES}
        SELECT ?symptom ?label
               (SAMPLE(?part) AS ?part)
               (SAMPLE(?partLabel) AS ?partLabel)
               (SAMPLE(?code) AS ?code)
               (SAMPLE(?definition) AS ?definition)
               (COUNT(DISTINCT ?disease) AS ?diseaseCount)
               (COUNT(DISTINCT ?observation) AS ?observationCount)
        WHERE {
          ?disease ptp:memilikiGejala ?observation .
          ?observation ptp:memilikiGejalaKanonik ?symptom .
          OPTIONAL { ?symptom rdfs:label ?label }
          OPTIONAL { ?symptom ptp:kodeGejala ?code }
          OPTIONAL { ?symptom skos:definition ?definition }
          OPTIONAL {
            ?observation ptp:terdapatPada ?part .
            OPTIONAL { ?part rdfs:label ?partLabel }
          }
        }
        GROUP BY ?symptom ?label
        ORDER BY ?label
      `
      : `
        ${PREFIXES}
        SELECT ?symptom ?label
               (SAMPLE(?part) AS ?part)
               (SAMPLE(?partLabel) AS ?partLabel)
               (SAMPLE(?code) AS ?code)
               (SAMPLE(?definition) AS ?definition)
               (COUNT(DISTINCT ?disease) AS ?diseaseCount)
               (COUNT(DISTINCT ?observation) AS ?observationCount)
        WHERE {
          ?disease ptp:menyerangTanaman <${plantIri}> ;
                   ptp:memilikiGejala ?observation .
          ?observation ptp:memilikiGejalaKanonik ?symptom .
          OPTIONAL { ?symptom rdfs:label ?label }
          OPTIONAL { ?symptom ptp:kodeGejala ?code }
          OPTIONAL { ?symptom skos:definition ?definition }
          OPTIONAL {
            ?observation ptp:terdapatPada ?part .
            OPTIONAL { ?part rdfs:label ?partLabel }
          }
        }
        GROUP BY ?symptom ?label
        ORDER BY ?label
      `;

  const bindings = await rows(query);

  return bindings.map((binding) => {
    const iri = requireTerm(binding, "symptom", "gejala");
    const id = localName(iri);
    const label = labelOrFallback(binding, iri);
    const partId = optionalLocalName(termValue(binding, "part"));
    return {
      id,
      iri,
      label,
      partId,
      partLabel: termValue(binding, "partLabel") ?? null,
      canonicalId: id,
      canonicalLabel: label,
      code: termValue(binding, "code") ?? null,
      definition: termValue(binding, "definition") ?? null,
      image: imageFor("symptom", id),
      isGeneric: partId === "TidakSpesifik",
      observationCount: requireIntegerTerm(binding, "observationCount"),
      diseaseCount: requireIntegerTerm(binding, "diseaseCount"),
    };
  });
}

export async function getDiagnosisDataset(
  plantId: string
): Promise<DiagnosisDataset> {
  const plantIri = toIri(plantId);

  const [plants, diseaseRows, symptomRows, riskRows, phaseRows, phaseOptions] =
    await Promise.all([
      listPlants(),
      rows(`
        ${PREFIXES}
        SELECT ?disease ?label ?description ?severity
        WHERE {
          ?disease a ptp:Penyakit ;
                   ptp:menyerangTanaman <${plantIri}> .
          OPTIONAL { ?disease rdfs:label ?label }
          OPTIONAL { ?disease ptp:deskripsiPenyakit ?description }
          OPTIONAL { ?disease ptp:tingkatKeparahan ?severity }
        }
        ORDER BY ?label
      `),
      rows(`
        ${PREFIXES}
        SELECT ?disease ?symptom ?symptomLabel ?canonical ?canonicalLabel
               ?canonicalDefinition ?part
        WHERE {
          ?disease ptp:menyerangTanaman <${plantIri}> ;
                   ptp:memilikiGejala ?symptom .
          OPTIONAL { ?symptom rdfs:label ?symptomLabel }
          OPTIONAL { ?symptom ptp:terdapatPada ?part }
          OPTIONAL {
            ?symptom ptp:memilikiGejalaKanonik ?canonical .
            OPTIONAL { ?canonical rdfs:label ?canonicalLabel }
            OPTIONAL { ?canonical skos:definition ?canonicalDefinition }
          }
        }
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?disease ?factor ?factorLabel ?group
        WHERE {
          ?disease ptp:menyerangTanaman <${plantIri}> ;
                   ptp:dipengaruhiOleh ?factor .
          OPTIONAL { ?factor rdfs:label ?factorLabel }
          OPTIONAL { ?factor ptp:klasifikasiTurunan ?group }
        }
        ORDER BY ?factorLabel
      `),
      rows(`
        ${PREFIXES}
        SELECT DISTINCT ?disease ?phase ?label
        WHERE {
          ?disease ptp:menyerangTanaman <${plantIri}> ;
                   ptp:menyerangFase ?phaseIndividual .
          ?phaseIndividual a ?phase .
          ?phase rdfs:subClassOf+ ptp:FasePertumbuhan .
          OPTIONAL { ?phase rdfs:label ?label }
        }
        ORDER BY ?label
      `),
      listPhases(plantId),
    ]);

  const plant = plants.find((item) => item.iri === plantIri);

  if (plant === undefined) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const byDisease = new Map<string, DiagnosisDisease>();

  const ensureDisease = (
    iri: string,
    binding: SparqlBinding
  ): DiagnosisDisease => {
    let disease = byDisease.get(iri);

    if (disease === undefined) {
      disease = {
        id: localName(iri),
        iri,
        label: labelOrFallback(binding, iri),
        symptoms: [],
        riskFactors: [],
        conditionGroups: [],
        phases: [],
        description: termValue(binding, "description") ?? null,
        severity: termValue(binding, "severity") ?? null,
      };
      byDisease.set(iri, disease);
    }

    return disease;
  };

  // Penyakit tetap dimasukkan walau belum punya gejala, supaya layer data
  // jujur tentang isi ontology dan engine bisa memberi warning yang tepat.
  for (const row of diseaseRows) {
    ensureDisease(requireTerm(row, "disease", "penyakit"), row);
  }

  for (const row of symptomRows) {
    const disease = ensureDisease(
      requireTerm(row, "disease", "penyakit"),
      row
    );
    const symptomIri = requireTerm(row, "symptom", "gejala");

    if (disease.symptoms.some((item) => item.iri === symptomIri)) {
      continue;
    }

    const canonicalIri = termValue(row, "canonical");
    const definition = termValue(row, "canonicalDefinition") ?? null;
    const symptomLocal = localName(symptomIri);
    const canonicalLocal =
      canonicalIri === undefined ? null : localName(canonicalIri);
    const image = imageFor("symptom", canonicalLocal ?? symptomLocal);

    disease.symptoms.push({
      id: symptomLocal,
      iri: symptomIri,
      label: termValue(row, "symptomLabel") ?? localName(symptomIri),
      definition,
      image,
      part: optionalLocalName(termValue(row, "part")),
      canonical:
        canonicalIri === undefined
          ? null
          : {
              id: localName(canonicalIri),
              iri: canonicalIri,
              label:
                termValue(row, "canonicalLabel") ?? localName(canonicalIri),
              definition,
              image,
            },
    });
  }

  for (const row of riskRows) {
    const disease = byDisease.get(
      requireTerm(row, "disease", "penyakit")
    );

    if (disease === undefined) {
      continue;
    }

    const factorIri = requireTerm(row, "factor", "faktor risiko");
    const factorLabel =
      termValue(row, "factorLabel") ?? localName(factorIri);

    if (!disease.riskFactors.some((item) => item.iri === factorIri)) {
      disease.riskFactors.push({
        id: localName(factorIri),
        iri: factorIri,
        label: factorLabel,
      });
    }

    const group = termValue(row, "group") ?? factorLabel;
    if (!disease.conditionGroups.includes(group)) {
      disease.conditionGroups.push(group);
    }
  }

  for (const row of phaseRows) {
    const disease = byDisease.get(
      requireTerm(row, "disease", "penyakit")
    );

    if (disease === undefined) {
      continue;
    }

    const phaseIri = requireTerm(row, "phase", "fase pertumbuhan");

    if (!disease.phases.some((item) => item.iri === phaseIri)) {
      disease.phases.push({
        id: localName(phaseIri),
        iri: phaseIri,
        label: labelOrFallback(row, phaseIri),
      });
    }
  }

  const diseases = [...byDisease.values()];

  // Urutan stabil: penting untuk hasil diagnosis yang deterministik.
  diseases.sort(
    (left, right) =>
      left.label.localeCompare(right.label, "id") ||
      left.iri.localeCompare(right.iri)
  );

  for (const disease of diseases) {
    disease.symptoms.sort(
      (left, right) =>
        left.label.localeCompare(right.label, "id") ||
        left.iri.localeCompare(right.iri)
    );
    disease.riskFactors.sort(
      (left, right) =>
        left.label.localeCompare(right.label, "id") ||
        left.iri.localeCompare(right.iri)
    );
    disease.phases.sort(
      (left, right) =>
        left.label.localeCompare(right.label, "id") ||
        left.iri.localeCompare(right.iri)
    );
  }

  const observedSymptoms = new Set<string>();
  const canonicalObservations = new Set<string>();
  const canonicalConcepts = new Set<string>();

  for (const disease of diseases) {
    for (const symptom of disease.symptoms) {
      observedSymptoms.add(symptom.iri);

      if (symptom.canonical !== null) {
        canonicalObservations.add(symptom.iri);
        canonicalConcepts.add(symptom.canonical.iri);
      }
    }
  }

  return {
    plant,
    diseases,
    phaseOptions,
    conditionOptions: buildConditionOptions(plant, diseases),
    stats: {
      diseaseCount: diseases.length,
      diseaseWithSymptomsCount: diseases.filter(
        (disease) => disease.symptoms.length > 0
      ).length,
      symptomObservationCount: observedSymptoms.size,
      canonicalObservationCount: canonicalObservations.size,
      canonicalConceptCount: canonicalConcepts.size,
    },
  };
}

export async function getControlsForDiseases(
  diseaseIris: string[]
): Promise<Record<string, NamedEntity[]>> {
  if (diseaseIris.length === 0) {
    return {};
  }

  const values = diseaseIris.map((iri) => `<${iri}>`).join(" ");

  const bindings = await rows(`
    ${PREFIXES}
    SELECT DISTINCT ?disease ?control ?label
    WHERE {
      VALUES ?disease { ${values} }
      ?disease ptp:dikendalikanDengan ?control .
      OPTIONAL { ?control rdfs:label ?label }
    }
    ORDER BY ?label
  `);

  const result: Record<string, NamedEntity[]> = {};

  for (const binding of bindings) {
    const diseaseIri = requireTerm(binding, "disease", "penyakit");
    const controlIri = requireTerm(binding, "control", "pengendalian");
    const list = result[diseaseIri] ?? [];
    if (!list.some((item) => item.iri === controlIri)) {
      list.push({
        id: localName(controlIri),
        iri: controlIri,
        label: labelOrFallback(binding, controlIri),
      });
    }
    result[diseaseIri] = list;
  }

  return result;
}

async function countOf(query: string): Promise<number> {
  const bindings = await rows(query);
  return requireIntegerTerm(bindings[0] ?? {}, "n");
}

export async function getKnowledgeStats(): Promise<KnowledgeStats> {
  const countPrefixes = `
    ${PREFIXES}
    PREFIX swrl: <http://www.w3.org/2003/11/swrl#>
  `;

  const [
    triples,
    plants,
    diseases,
    symptomObservations,
    canonicalConcepts,
    controls,
    varieties,
    phases,
    swrlRules,
  ] = await Promise.all([
    countOf(`SELECT (COUNT(*) AS ?n) WHERE { ?s ?p ?o }`),
    countOf(`${countPrefixes} SELECT (COUNT(DISTINCT ?s) AS ?n) WHERE { ?s a ptp:TanamanPangan }`),
    countOf(`${countPrefixes} SELECT (COUNT(DISTINCT ?s) AS ?n) WHERE { ?s a ptp:Penyakit }`),
    countOf(`${countPrefixes} SELECT (COUNT(*) AS ?n) WHERE { ?s ptp:memilikiGejala ?o }`),
    countOf(
      `${countPrefixes} SELECT (COUNT(DISTINCT ?o) AS ?n) WHERE { ?s ptp:memilikiGejalaKanonik ?o }`
    ),
    countOf(
      `${countPrefixes} SELECT (COUNT(DISTINCT ?o) AS ?n) WHERE { ?s ptp:dikendalikanDengan ?o }`
    ),
    countOf(
      `${countPrefixes} SELECT (COUNT(DISTINCT ?o) AS ?n) WHERE { ?s ptp:memilikiVarietas ?o }`
    ),
    countOf(
      `${countPrefixes} SELECT (COUNT(DISTINCT ?phase) AS ?n) WHERE {
        ?phase a owl:Class ;
               rdfs:subClassOf+ ptp:FasePertumbuhan .
      }`
    ),
    countOf(`${countPrefixes} SELECT (COUNT(*) AS ?n) WHERE { ?s a swrl:Imp }`),
  ]);

  return {
    plants,
    diseases,
    symptomObservations,
    canonicalConcepts,
    controls,
    varieties,
    phases,
    swrlRules,
    triples,
  };
}

export async function listConditionGroups(
  plantId: string
): Promise<ConditionGroup[]> {
  const dataset = await getDiagnosisDataset(plantId);
  return dataset.conditionOptions;
}

/**
 * Praktik budidaya yang tercatat untuk satu tanaman melalui ontology:
 * `TanamanPangan ptp:memilikiPraktikAnjuran ?practice`,
 * lalu ambil kelas `FaktorBudidaya` dari praktik tersebut.
 *
 * Yang dikembalikan adalah kelas praktik (mis. Pemupukan Berimbang, Jarak
 * Tanam), bukan daftar praktik umum yang tidak terkait tanaman.
 */
export async function listPlantPractices(
  plantId: string
): Promise<PracticeSummary[]> {
  const plantIri = toIri(plantId);

  if (!(await plantExists(plantId))) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${plantId}`);
  }

  const [result, inputClasses] = await Promise.all([
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?practiceClass ?label ?definition ?frequency
      WHERE {
        <${plantIri}> ptp:memilikiPraktikAnjuran ?practice .
        ?practice a ?practiceClass .
        ?practiceClass rdfs:subClassOf* ptp:FaktorBudidaya .
        FILTER(?practiceClass != ptp:FaktorBudidaya)
        OPTIONAL { ?practiceClass rdfs:label ?label }
        OPTIONAL { ?practiceClass rdfs:comment ?definition }
        OPTIONAL { ?practiceClass ptp:frekuensi ?frequency }
      }
      ORDER BY ?label
    `),
    rows(`
      ${PREFIXES}
      SELECT DISTINCT ?practiceClass
      WHERE {
        ?practiceClass rdfs:subClassOf* <${toIri("Pupuk")}> .
      }
    `),
  ]);

  const inputIris = new Set(
    inputClasses
      .map((row) => termValue(row, "practiceClass"))
      .filter((iri): iri is string => iri !== undefined)
  );

  const practices: PracticeSummary[] = [];
  const seen = new Set<string>();

  for (const row of result) {
    const iri = termValue(row, "practiceClass");
    if (iri === undefined || seen.has(iri)) {
      continue;
    }
    seen.add(iri);
    practices.push({
      id: localName(iri),
      iri,
      label: labelOrFallback(row, iri),
      definition: termValue(row, "definition") ?? null,
      frequency: termValue(row, "frequency") ?? null,
      isInput: inputIris.has(iri),
    });
  }

  return practices.sort((left, right) =>
    left.label.localeCompare(right.label, "id")
  );
}

export interface DiseaseRecommendations {
  diseaseId: string;
  source: "SWRL";
  available: boolean;
  diagnosisId: string | null;
  diagnosisLabel: string | null;
  controls: NamedEntity[];
  varieties: NamedEntity[];
  relatedDiseases: NamedEntity[];
}

export async function getDiseaseRecommendations(
  id: string
): Promise<DiseaseRecommendations> {
  const iri = toIri(id);
  const diagnosisIri = `${ptpNamespace}Diagnosis${localName(iri)}`;

  const [infoRows, itemRows] = await Promise.all([
    rows(`
      ${PREFIXES}
      SELECT ?label
      WHERE {
        VALUES ?diagnosis { <${diagnosisIri}> }
        ?diagnosis a ptp:Diagnosis .
        OPTIONAL { ?diagnosis rdfs:label ?label }
      }
    `),
    rows(`
      ${PREFIXES}
      SELECT ?kind ?item ?label
      WHERE {
        VALUES ?diagnosis { <${diagnosisIri}> }
        {
          ?diagnosis ptp:merekomendasikanPengendalian ?item .
          BIND("control" AS ?kind)
        }
        UNION
        {
          ?diagnosis ptp:merekomendasikanVarietas ?item .
          BIND("variety" AS ?kind)
        }
        UNION
        {
          ?diagnosis ptp:menandaiRisikoLingkungan ?item .
          BIND("related" AS ?kind)
        }
        OPTIONAL { ?item rdfs:label ?label }
      }
      ORDER BY ?kind ?label
    `),
  ]);

  const available = infoRows.length > 0;
  const controls: NamedEntity[] = [];
  const varieties: NamedEntity[] = [];
  const relatedDiseases: NamedEntity[] = [];

  for (const row of itemRows) {
    const itemIri = termValue(row, "item");
    const kind = termValue(row, "kind");

    if (itemIri === undefined || kind === undefined) {
      continue;
    }
    if (kind === "related" && itemIri === iri) {
      continue;
    }

    const item: NamedEntity = {
      id: localName(itemIri),
      iri: itemIri,
      label: labelOrFallback(row, itemIri),
    };

    if (kind === "control") {
      controls.push(item);
    } else if (kind === "variety") {
      varieties.push(item);
    } else if (kind === "related") {
      relatedDiseases.push(item);
    }
  }

  return {
    diseaseId: localName(iri),
    source: "SWRL",
    available,
    diagnosisId: available ? localName(diagnosisIri) : null,
    diagnosisLabel: infoRows[0] === undefined
      ? null
      : termValue(infoRows[0], "label") ?? null,
    controls,
    varieties,
    relatedDiseases,
  };
}
