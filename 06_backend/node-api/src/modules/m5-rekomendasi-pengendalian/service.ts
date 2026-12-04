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
import {
  controlTypeLabel,
  controlTypeOrder,
} from "./control-types.js";
import type {
  M5Control,
  M5ControlType,
  M5Evidence,
  RekomendasiPengendalianQuery,
  RekomendasiPengendalianResult,
} from "./types.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
`;

const PENGENDALIAN = `${ptpNamespace}Pengendalian`;

function labelOf(binding: SparqlBinding, iri: string, key: string): string {
  const value = termValue(binding, key);
  if (value !== undefined && value.trim() !== "") {
    return value;
  }
  return humanizeIri(iri);
}

function humanizeIri(iri: string): string {
  return localName(iri)
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

interface ControlAccumulator {
  iri: string;
  label: string | undefined;
  description: string | null;
  types: Map<string, M5ControlType>;
  evidence: Map<string, M5Evidence>;
}

function buildControls(
  bindings: SparqlBinding[],
  typeKey = "type"
): M5Control[] {
  const accumulators = new Map<string, ControlAccumulator>();

  for (const row of bindings) {
    const controlIri = termValue(row, "control");
    if (controlIri === undefined) {
      continue;
    }

    let entry = accumulators.get(controlIri);
    if (entry === undefined) {
      entry = {
        iri: controlIri,
        label: termValue(row, "label"),
        description:
          termValue(row, "description") ??
          termValue(row, "definition") ??
          null,
        types: new Map<string, M5ControlType>(),
        evidence: new Map<string, M5Evidence>(),
      };
      accumulators.set(controlIri, entry);
    } else {
      if (entry.label === undefined) {
        entry.label = termValue(row, "label");
      }
      if (entry.description === null) {
        entry.description = termValue(row, "description") ?? null;
      }
    }

    const typeIri = termValue(row, typeKey);
    if (typeIri !== undefined) {
      const typeId = localName(typeIri);
      if (!entry.types.has(typeId)) {
        entry.types.set(typeId, {
          id: typeId,
          label: controlTypeLabel(typeId),
          order: controlTypeOrder(typeId),
        });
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

  const controls = [...accumulators.values()].map((entry) => {
    const types = [...entry.types.values()].sort(
      (left, right) => left.order - right.order || left.label.localeCompare(right.label, "id")
    );

    return {
      id: localName(entry.iri),
      iri: entry.iri,
      label: entry.label !== undefined ? entry.label : humanizeIri(entry.iri),
      description: entry.description,
      types,
      evidence: [...entry.evidence.values()],
    } satisfies M5Control;
  });

  return controls.sort((left, right) => {
    const leftOrder = left.types[0]?.order ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = right.types[0]?.order ?? Number.MAX_SAFE_INTEGER;
    return (
      leftOrder - rightOrder ||
      left.label.localeCompare(right.label, "id")
    );
  });
}

export async function recommendControls(
  query: RekomendasiPengendalianQuery
): Promise<RekomendasiPengendalianResult> {
  const diseaseIri = toIri(query.diseaseId);

  const infoResult = await select(`
    ${PREFIXES}
    SELECT ?disease ?diseaseLabel ?plant ?plantLabel ?plantScientific
    WHERE {
      VALUES ?disease { <${diseaseIri}> }
      ?disease a ptp:Penyakit .
      OPTIONAL {
        ?disease ptp:menyerangTanaman ?plant .
        OPTIONAL { ?plant rdfs:label ?plantLabel }
        OPTIONAL { ?plant ptp:namaIlmiah ?plantScientific }
      }
      OPTIONAL { ?disease rdfs:label ?diseaseLabel }
    }
  `);

  const info = infoResult.results.bindings[0];

  if (info === undefined) {
    throw new NotFoundError(`Penyakit tidak ditemukan: ${query.diseaseId}`);
  }

  const diseasePlantIri = termValue(info, "plant") ?? null;

  if (query.plantId !== undefined) {
    const requestedPlantIri = toIri(query.plantId);
    const plantExists = await ask(`
      ${PREFIXES}
      ASK { <${requestedPlantIri}> a ptp:TanamanPangan }
    `);

    if (!plantExists) {
      throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
    }

    if (diseasePlantIri !== null && diseasePlantIri !== requestedPlantIri) {
      throw new InvalidRequestError(
        "Penyakit bukan milik tanaman yang dipilih",
        [
          {
            field: "plantId",
            message: `Penyakit ${query.diseaseId} bukan penyakit tanaman ${query.plantId}`,
          },
        ]
      );
    }
  }

  const [specificResult, generalResult] = await Promise.all([
    select(`
      ${PREFIXES}
      SELECT ?control ?label ?description ?definition ?type ?evidence ?quote ?document ?page
      WHERE {
        VALUES ?disease { <${diseaseIri}> }
        ?disease ptp:dikendalikanDengan ?control .
        FILTER(STRSTARTS(STR(?control), "${ptpNamespace}"))
        OPTIONAL { ?control rdfs:label ?label }
        OPTIONAL { ?control ptp:deskripsiPengendalian ?description }
        OPTIONAL { ?control skos:definition ?definition }
        OPTIONAL {
          ?control a ?type .
          ?type rdfs:subClassOf* <${PENGENDALIAN}> .
          FILTER(?type != <${PENGENDALIAN}>)
          FILTER(STRSTARTS(STR(?type), "${ptpNamespace}"))
        }
        OPTIONAL {
          ?disease ptp:didukungOleh ?evidence .
          ?evidence a ptp:BuktiPengendalian ;
                    ptp:kutipanSumber ?quote .
          ?control ptp:didukungOleh ?evidence .
          OPTIONAL { ?evidence ptp:dokumenSumber ?document }
          OPTIONAL { ?evidence ptp:halamanSumber ?page }
        }
      }
    `),
    diseasePlantIri === null
      ? Promise.resolve({ results: { bindings: [] as SparqlBinding[] } })
      : select(`
          ${PREFIXES}
          SELECT ?control ?label ?description ?definition ?type ?evidence ?quote ?document ?page
          WHERE {
            VALUES ?plant { <${diseasePlantIri}> }
            ?plant ptp:pengendalianUmum ?control .
            FILTER(STRSTARTS(STR(?control), "${ptpNamespace}"))
            OPTIONAL { ?control rdfs:label ?label }
            OPTIONAL { ?control ptp:deskripsiPengendalian ?description }
            OPTIONAL { ?control skos:definition ?definition }
            OPTIONAL {
              ?control a ?type .
              ?type rdfs:subClassOf* <${PENGENDALIAN}> .
              FILTER(?type != <${PENGENDALIAN}>)
              FILTER(STRSTARTS(STR(?type), "${ptpNamespace}"))
            }
            OPTIONAL {
              ?control ptp:didukungOleh ?evidence .
              ?evidence a ptp:BuktiPengendalian ;
                        ptp:kutipanSumber ?quote .
              OPTIONAL { ?evidence ptp:dokumenSumber ?document }
              OPTIONAL { ?evidence ptp:halamanSumber ?page }
            }
          }
        `),
  ]);

  const controls = buildControls(specificResult.results.bindings);
  const generalControls = buildControls(generalResult.results.bindings);

  const withDescription = controls.filter(
    (control) => control.description !== null
  ).length;
  const withEvidence = controls.filter(
    (control) => control.evidence.length > 0
  ).length;
  const fallbackUsed =
    controls.length === 0 && generalControls.length > 0;

  const notes: string[] = [];

  if (controls.length === 0 && generalControls.length === 0) {
    notes.push("Belum ada pengendalian tercatat untuk penyakit ini.");
  }

  if (fallbackUsed) {
    notes.push(
      "Belum ada pengendalian spesifik; ditampilkan pengendalian umum tanaman."
    );
  }

  if (controls.length - withDescription > 0) {
    notes.push(
      `${controls.length - withDescription} aksi pengendalian belum punya deskripsi.`
    );
  }

  if (controls.length - withEvidence > 0) {
    notes.push(
      `${controls.length - withEvidence} aksi pengendalian belum punya bukti sumber.`
    );
  }

  if (generalControls.length === 0) {
    notes.push("Belum ada pengendalian umum untuk tanaman ini.");
  }

  return {
    disease: {
      id: localName(diseaseIri),
      iri: diseaseIri,
      label: labelOf(info, diseaseIri, "diseaseLabel"),
    },
    plant:
      diseasePlantIri === null
        ? null
        : {
            id: localName(diseasePlantIri),
            iri: diseasePlantIri,
            label: labelOf(info, diseasePlantIri, "plantLabel"),
            scientificName: termValue(info, "plantScientific") ?? null,
          },
    controls,
    generalControls,
    summary: {
      total: controls.length,
      withDescription,
      withEvidence,
      generalCount: generalControls.length,
      fallbackUsed,
    },
    notes,
  };
}
