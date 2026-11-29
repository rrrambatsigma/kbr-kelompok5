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
import type {
  KerentananFaseQuery,
  KerentananFaseResult,
  M4Entity,
  M4Phase,
} from "./types.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
`;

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

  const [plantResult, phaseResult, diseaseResult, totalResult, withPhaseResult] =
    await Promise.all([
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
        SELECT ?phase ?label
        WHERE {
          ?phase a owl:Class ;
                 rdfs:subClassOf+ ptp:FasePertumbuhan .
          OPTIONAL { ?phase rdfs:label ?label }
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
        SELECT (COUNT(DISTINCT ?disease) AS ?n)
        WHERE { ?disease a ptp:Penyakit }
      `),
      select(`
        ${PREFIXES}
        SELECT (COUNT(DISTINCT ?disease) AS ?n)
        WHERE { ?disease ptp:menyerangFase ?phase }
      `),
    ]);

  const plantRow = plantResult.results.bindings[0];

  if (plantRow === undefined) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

  type PhaseAccumulator = {
    iri: string;
    label: string | undefined;
    diseases: Map<string, M4Entity>;
  };

  const phaseAcc = new Map<string, PhaseAccumulator>();

  for (const row of phaseResult.results.bindings) {
    const phaseIri = termValue(row, "phase");
    if (phaseIri === undefined) {
      continue;
    }
    phaseAcc.set(phaseIri, {
      iri: phaseIri,
      label: termValue(row, "label"),
      diseases: new Map<string, M4Entity>(),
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

    phase.diseases.set(diseaseIri, {
      id: localName(diseaseIri),
      iri: diseaseIri,
      label: labelOf(row, diseaseIri, "diseaseLabel"),
    });
  }

  const phases: M4Phase[] = [...phaseAcc.values()]
    .map((phase) => ({
      id: localName(phase.iri),
      iri: phase.iri,
      label: phase.label ?? localName(phase.iri),
      order: phaseOrder(localName(phase.iri)),
      diseaseCount: phase.diseases.size,
      diseases: [...phase.diseases.values()].sort(
        (left, right) =>
          left.label.localeCompare(right.label, "id") ||
          left.iri.localeCompare(right.iri)
      ),
    }))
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

  const plantDiseaseCount = phases.reduce(
    (total, phase) => total + phase.diseaseCount,
    0
  );

  const notes: string[] = [];

  if (totalDiseases > 0) {
    notes.push(
      `Data fase baru tersedia untuk ${diseasesWithPhase} dari ${totalDiseases} penyakit.`
    );
  }

  if (plantDiseaseCount === 0) {
    notes.push("Belum ada tautan penyakit–fase untuk tanaman ini.");
  }

  notes.push(
    "Relasi fase bersifat level tanaman; belum ada relasi varietas × fase."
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
    notes,
  };
}
