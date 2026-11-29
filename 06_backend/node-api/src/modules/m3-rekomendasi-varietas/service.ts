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
import { rankVarieties, resistanceStatus } from "./ranking.js";
import type {
  M3Entity,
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

function toEntity(
  iri: string,
  label: string | undefined
): M3Entity {
  return {
    id: localName(iri),
    iri,
    label: label ?? localName(iri),
  };
}

export async function recommendVarieties(
  query: RekomendasiVarietasQuery
): Promise<RekomendasiVarietasResult> {
  const plantIri = toIri(query.plantId);
  const diseaseIri = toIri(query.diseaseId);

  const plantExists = await ask(`
    ${PREFIXES}
    ASK { <${plantIri}> a ptp:TanamanPangan }
  `);

  if (!plantExists) {
    throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
  }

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

  const diseasePlantIri = termValue(info, "plant");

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

  const [conditionResult, varietyResult, resistanceResult] = await Promise.all([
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
  ]);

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

    const status = resistanceStatus(
      resistantIris.has(diseaseIri),
      susceptibleIris.has(diseaseIri)
    );

    return {
      id: localName(entry.iri),
      iri: entry.iri,
      label: entry.label ?? localName(entry.iri),
      resistance: status,
      resistantTo,
      susceptibleTo,
      comment: entry.comment,
      evidence: [...entry.evidence.values()],
    };
  });

  const ranked = rankVarieties(varieties);

  let selectedVariety: M3Variety | null = null;
  if (query.varietyId !== undefined) {
    const requestedIri = toIri(query.varietyId);
    selectedVariety = ranked.find((item) => item.iri === requestedIri) ?? null;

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

  const notes: string[] = [];

  if (ranked.length === 0) {
    notes.push("Belum ada varietas tercatat untuk tanaman ini.");
  } else if (resistant === 0) {
    notes.push("Belum ada varietas tahan tercatat untuk penyakit ini.");
  }

  if (withEvidence < ranked.length) {
    notes.push("Sebagian varietas belum punya bukti sumber.");
  }

  if (selectedVariety !== null && selectedVariety.resistance === "tidak_tercatat") {
    notes.push(
      `Varietas ${selectedVariety.label} belum punya catatan ketahanan terhadap penyakit ini.`
    );
  }

  notes.push(
    "Karakteristik varietas, kondisi lingkungan, dan teknik budidaya belum tersedia di ontology."
  );
  notes.push(
    "Kondisi tumbuh tanaman ditampilkan sebagai konteks, bukan filter rekomendasi."
  );

  const plantLabel = termValue(info, "plantLabel");

  return {
    plant: {
      id: localName(plantIri),
      iri: plantIri,
      label: plantLabel ?? localName(plantIri),
      scientificName: termValue(info, "plantScientific") ?? null,
      growthConditions: conditionResult.results.bindings
        .map((row) => {
          const iri = termValue(row, "condition");
          if (iri === undefined) {
            return null;
          }
          return {
            id: localName(iri),
            iri,
            label: labelOf(row, iri, "label"),
          };
        })
        .filter((item): item is M3Entity => item !== null),
    },
    disease: {
      id: localName(diseaseIri),
      iri: diseaseIri,
      label: labelOf(info, diseaseIri, "diseaseLabel"),
    },
    context: {
      varietyId: selectedVariety?.id ?? null,
      varietyLabel: selectedVariety?.label ?? null,
      note:
        selectedVariety === null
          ? null
          : "Varietas hanya sebagai konteks; rekomendasi tetap ditampilkan untuk semua varietas.",
    },
    varieties: ranked,
    summary: {
      total: ranked.length,
      resistant,
      susceptible,
      notRecorded,
      withEvidence,
      hasResistantData: resistant > 0,
    },
    notes,
  };
}
