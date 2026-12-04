import { PHASE_ORDER } from "../../config/ontology.js";
import { ptpNamespace } from "../../config/fuseki.js";
import { InvalidRequestError, NotFoundError } from "../../lib/errors.js";
import {
  ask,
  localName,
  select,
  termValue,
  type SparqlBinding,
} from "../../services/fuseki.service.js";
import { toIri } from "../../services/knowledge.service.js";
import { imageFor } from "../../services/media.service.js";
import type {
  KerentananFaseQuery,
  KerentananFaseResult,
  M4Coverage,
  M4Disease,
  M4Entity,
  M4Pathogen,
  M4Phase,
  M4Symptom,
} from "./types.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
`;

const KNOWN_TAXA = new Set([
  "Jamur",
  "Bakteri",
  "Virus",
  "Oomycete",
  "Fitoplasma",
  "Nematoda",
  "PatogenLainnya",
]);

function labelOf(binding: SparqlBinding, iri: string, ...keys: string[]): string {
  for (const key of keys) {
    const value = termValue(binding, key);
    if (value !== undefined && value.trim() !== "") {
      return value;
    }
  }
  return localName(iri);
}

function phaseOrder(id: string): number {
  const index = PHASE_ORDER.indexOf(id as (typeof PHASE_ORDER)[number]);
  return index === -1 ? PHASE_ORDER.length + 1 : index + 1;
}

function numeric(value: string | undefined): number | null {
  if (value === undefined || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function taxonOf(binding: SparqlBinding): string | null {
  const iri = termValue(binding, "taxon");
  if (iri === undefined) {
    return null;
  }
  const local = localName(iri);
  return KNOWN_TAXA.has(local) ? local : null;
}

type PhaseMeta = {
  description: string | null;
  start: number | null;
  end: number | null;
  unit: string | null;
};

type DiseaseInfo = {
  description: string | null;
  severity: string | null;
  pathogens: Map<string, M4Pathogen>;
  symptoms: Map<string, M4Symptom>;
};

function diseaseInfo(): DiseaseInfo {
  return {
    description: null,
    severity: null,
    pathogens: new Map<string, M4Pathogen>(),
    symptoms: new Map<string, M4Symptom>(),
  };
}

export async function phaseVulnerability(
  query: KerentananFaseQuery
): Promise<KerentananFaseResult> {
  const plantIri = toIri(query.plantId);

  const plantExists = await ask(`
    ${PREFIXES}
    ASK { <${plantIri}> a ptp:TanamanPangan }
  `);

  if (!plantExists) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

  let variety: M4Entity | null = null;

  if (query.varietyId !== undefined) {
    const requestedVarietyIri = toIri(query.varietyId);
    const varietyResult = await select(`
      ${PREFIXES}
      SELECT ?variety ?label
      WHERE {
        <${plantIri}> ptp:memilikiVarietas ?variety .
        OPTIONAL { ?variety rdfs:label ?label }
      }
    `);

    const row = varietyResult.results.bindings.find(
      (item) => termValue(item, "variety") === requestedVarietyIri
    );

    if (row === undefined) {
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

    variety = {
      id: localName(requestedVarietyIri),
      iri: requestedVarietyIri,
      label: labelOf(row, requestedVarietyIri, "label"),
    };
  }

  const [
    plantResult,
    phaseResult,
    phaseMetaResult,
    diseaseResult,
    diseaseInfoResult,
    symptomResult,
    totalResult,
    withPhaseResult,
    linkCountResult,
    sourceResult,
  ] = await Promise.all([
    select(`
      ${PREFIXES}
      SELECT ?plant ?label ?scientificName
      WHERE {
        VALUES ?plant { <${plantIri}> }
        ?plant a ptp:TanamanPangan .
        OPTIONAL { ?plant rdfs:label ?label }
        OPTIONAL { ?plant ptp:namaIlmiah ?scientificName }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT DISTINCT ?phase ?label ?description
      WHERE {
        {
          ?phase a owl:Class ;
                 rdfs:subClassOf+ ptp:FasePertumbuhan .
          FILTER EXISTS {
            ?disease ptp:menyerangTanaman <${plantIri}> ;
                     ptp:menyerangFase ?phaseIndividual .
            ?phaseIndividual a ?phaseType .
            ?phaseType rdfs:subClassOf* ?phase .
          }
        }
        UNION
        {
          <${plantIri}> ptp:memilikiFasePertumbuhan ?phaseIndividual .
          ?phaseIndividual a ?phase .
          ?phase rdfs:subClassOf* ptp:FasePertumbuhan .
          FILTER(?phase != ptp:FasePertumbuhan)
        }
        OPTIONAL { ?phase rdfs:label ?label }
        OPTIONAL { ?phase skos:definition ?description }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT ?phase ?class ?description ?start ?end ?unit
      WHERE {
        <${plantIri}> ptp:memilikiFasePertumbuhan ?phase .
        ?phase a ?class .
        ?class rdfs:subClassOf* ptp:FasePertumbuhan .
        FILTER(?class != ptp:FasePertumbuhan)
        OPTIONAL { ?class skos:definition ?description }
        OPTIONAL { ?phase ptp:mulaiFase ?start }
        OPTIONAL { ?phase ptp:selesaiFase ?end }
        OPTIONAL { ?phase ptp:satuanFase ?unit }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT DISTINCT ?disease ?diseaseLabel ?phase
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> ;
                 ptp:menyerangFase ?phaseIndividual .
        ?phaseIndividual a ?phase .
        ?phase rdfs:subClassOf* ptp:FasePertumbuhan .
        FILTER(?phase != ptp:FasePertumbuhan)
        OPTIONAL { ?disease rdfs:label ?diseaseLabel }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT DISTINCT ?disease ?diseaseLabel ?description ?severity
             ?pathogen ?pathogenLabel ?taxon
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> .
        OPTIONAL { ?disease rdfs:label ?diseaseLabel }
        OPTIONAL { ?disease ptp:deskripsiPenyakit ?description }
        OPTIONAL { ?disease ptp:tingkatKeparahan ?severity }
        OPTIONAL {
          ?disease ptp:disebabkanOleh ?pathogen .
          OPTIONAL { ?pathogen rdfs:label ?pathogenLabel }
          OPTIONAL { ?pathogen a ?taxon }
        }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT DISTINCT ?disease ?symptom ?symptomLabel ?definition
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> ;
                 ptp:memilikiGejala ?observation .
        ?observation ptp:memilikiGejalaKanonik ?symptom .
        OPTIONAL { ?symptom rdfs:label ?symptomLabel }
        OPTIONAL { ?symptom skos:definition ?definition }
      }
    `),
    select(`
      ${PREFIXES}
      SELECT (COUNT(DISTINCT ?disease) AS ?n)
      WHERE { ?disease ptp:menyerangTanaman <${plantIri}> }
    `),
    select(`
      ${PREFIXES}
      SELECT (COUNT(DISTINCT ?disease) AS ?n)
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> ;
                 ptp:menyerangFase ?phase .
      }
    `),
    select(`
      ${PREFIXES}
      SELECT (COUNT(*) AS ?n)
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> ;
                 ptp:menyerangFase ?phase .
      }
    `),
    select(`
      ${PREFIXES}
      SELECT DISTINCT ?source
      WHERE {
        ?disease ptp:menyerangTanaman <${plantIri}> ;
                 ptp:menyerangFase ?phase .
        ?phase ptp:didukungOleh ?evidence .
        ?evidence ptp:identifierSumber ?source .
      }
    `),
  ]);

  const plantRow = plantResult.results.bindings[0];

  if (plantRow === undefined) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

  const phaseMeta = new Map<string, PhaseMeta>();

  for (const row of phaseMetaResult.results.bindings) {
    const classIri = termValue(row, "class");
    if (classIri === undefined) {
      continue;
    }
    const current = phaseMeta.get(classIri);
    const start = numeric(termValue(row, "start"));
    const end = numeric(termValue(row, "end"));
    const unit = termValue(row, "unit") ?? null;
    const description = termValue(row, "description") ?? null;

    phaseMeta.set(classIri, {
      description: current?.description ?? description,
      start:
        start === null
          ? current?.start ?? null
          : current?.start === null || current?.start === undefined
            ? start
            : Math.min(current.start, start),
      end:
        end === null
          ? current?.end ?? null
          : current?.end === null || current?.end === undefined
            ? end
            : Math.max(current.end, end),
      unit: current?.unit ?? unit,
    });
  }

  const diseaseDetails = new Map<string, DiseaseInfo>();

  const ensureDiseaseInfo = (iri: string): DiseaseInfo => {
    let info = diseaseDetails.get(iri);
    if (info === undefined) {
      info = diseaseInfo();
      diseaseDetails.set(iri, info);
    }
    return info;
  };

  for (const row of diseaseInfoResult.results.bindings) {
    const diseaseIri = termValue(row, "disease");
    if (diseaseIri === undefined) {
      continue;
    }
    const info = ensureDiseaseInfo(diseaseIri);
    info.description = info.description ?? termValue(row, "description") ?? null;
    info.severity = info.severity ?? termValue(row, "severity") ?? null;

    const pathogenIri = termValue(row, "pathogen");
    if (pathogenIri !== undefined) {
      info.pathogens.set(pathogenIri, {
        id: localName(pathogenIri),
        iri: pathogenIri,
        label: labelOf(row, pathogenIri, "pathogenLabel"),
        taxon: taxonOf(row),
      });
    }
  }

  for (const row of symptomResult.results.bindings) {
    const diseaseIri = termValue(row, "disease");
    const symptomIri = termValue(row, "symptom");
    if (diseaseIri === undefined || symptomIri === undefined) {
      continue;
    }
    const info = ensureDiseaseInfo(diseaseIri);
    const symptomLocal = localName(symptomIri);
    info.symptoms.set(symptomIri, {
      id: symptomLocal,
      iri: symptomIri,
      label: labelOf(row, symptomIri, "symptomLabel"),
      definition: termValue(row, "definition") ?? null,
      image: imageFor("symptom", symptomLocal),
    });
  }

  const phaseAcc = new Map<
    string,
    {
      iri: string;
      label: string | undefined;
      description: string | undefined;
      diseases: Map<string, M4Disease>;
    }
  >();

  for (const row of phaseResult.results.bindings) {
    const phaseIri = termValue(row, "phase");
    if (phaseIri === undefined) {
      continue;
    }
    phaseAcc.set(phaseIri, {
      iri: phaseIri,
      label: termValue(row, "label"),
      description: termValue(row, "description"),
      diseases: new Map<string, M4Disease>(),
    });
  }

  for (const row of diseaseResult.results.bindings) {
    const phaseIri = termValue(row, "phase");
    const diseaseIri = termValue(row, "disease");

    if (phaseIri === undefined || diseaseIri === undefined) {
      continue;
    }

    const phase = phaseAcc.get(phaseIri);
    if (phase === undefined || phase.diseases.has(diseaseIri)) {
      continue;
    }

    const info = diseaseDetails.get(diseaseIri);

    phase.diseases.set(diseaseIri, {
      id: localName(diseaseIri),
      iri: diseaseIri,
      label: labelOf(row, diseaseIri, "diseaseLabel"),
      description: info?.description ?? null,
      severity: info?.severity ?? null,
      pathogens: [...(info?.pathogens.values() ?? [])].sort(
        (left, right) => left.label.localeCompare(right.label, "id")
      ),
      symptoms: [...(info?.symptoms.values() ?? [])].sort(
        (left, right) => left.label.localeCompare(right.label, "id")
      ),
    });
  }

  const phases: M4Phase[] = [...phaseAcc.values()]
    .map((phase) => {
      const meta = phaseMeta.get(phase.iri);
      return {
        id: localName(phase.iri),
        iri: phase.iri,
        label: phase.label ?? localName(phase.iri),
        order: phaseOrder(localName(phase.iri)),
        start: meta?.start ?? null,
        end: meta?.end ?? null,
        unit: meta?.unit ?? null,
        description: meta?.description ?? phase.description ?? null,
        diseaseCount: phase.diseases.size,
        diseases: [...phase.diseases.values()].sort(
          (left, right) =>
            left.label.localeCompare(right.label, "id") ||
            left.iri.localeCompare(right.iri)
        ),
      };
    })
    .filter(
      (phase) =>
        phase.diseaseCount > 0 && !phase.id.startsWith("FasePanen")
    )
    .sort(
      (left, right) =>
        left.order - right.order || left.label.localeCompare(right.label, "id")
    );

  let selectedPhase: M4Phase | null = null;

  if (query.phaseId !== undefined) {
    const requestedPhaseIri = toIri(query.phaseId);
    selectedPhase =
      phases.find((phase) => phase.iri === requestedPhaseIri) ?? null;

    if (selectedPhase === null) {
      throw new InvalidRequestError("Fase pertumbuhan tidak dikenal", [
        {
          field: "phaseId",
          message: `Fase tidak ditemukan: ${query.phaseId}`,
        },
      ]);
    }
  }

  const totalDiseases = Number(
    termValue(totalResult.results.bindings[0] ?? {}, "n") ?? "0"
  );
  const diseasesWithPhase = Number(
    termValue(withPhaseResult.results.bindings[0] ?? {}, "n") ?? "0"
  );
  const linkCount = Number(
    termValue(linkCountResult.results.bindings[0] ?? {}, "n") ?? "0"
  );
  const sources = sourceResult.results.bindings
    .map((row) => termValue(row, "source"))
    .filter((source): source is string => source !== undefined)
    .sort((left, right) => left.localeCompare(right, "id"));
  const needsReview = sources.includes("KURASI_PAKAR");

  const coverage: M4Coverage = {
    totalDiseases,
    diseasesWithPhase,
    links: linkCount,
    sources,
    needsReview,
  };

  const plantDiseaseCount = phases.reduce(
    (total, phase) => total + phase.diseaseCount,
    0
  );

  const notes: string[] = [];

  if (totalDiseases > 0) {
    notes.push(
      `Data fase tersedia untuk ${diseasesWithPhase} dari ${totalDiseases} penyakit pada tanaman ini.`
    );
  }

  if (needsReview) {
    notes.push(
      "Sebagian tautan fase masih berupa kurasi pakar dan perlu verifikasi sumber."
    );
  }

  if (plantDiseaseCount === 0) {
    notes.push("Belum ada tautan penyakit–fase untuk tanaman ini.");
  }

  notes.push(
    "Rentang umur fase diambil dari timeline tanaman; fase tanpa data penyakit tidak ditampilkan."
  );

  if (variety !== null) {
    notes.push(
      "Varietas hanya sebagai konteks; hasil kerentanan tetap level tanaman."
    );
  }

  return {
    plant: {
      id: localName(plantIri),
      iri: plantIri,
      label: labelOf(plantRow, plantIri, "label"),
      scientificName: termValue(plantRow, "scientificName") ?? null,
    },
    context: {
      varietyId: variety?.id ?? null,
      varietyLabel: variety?.label ?? null,
      note:
        variety === null
          ? null
          : "Varietas hanya sebagai konteks; hasil kerentanan tetap level tanaman.",
    },
    phases,
    selectedPhase,
    coverage,
    notes,
  };
}
