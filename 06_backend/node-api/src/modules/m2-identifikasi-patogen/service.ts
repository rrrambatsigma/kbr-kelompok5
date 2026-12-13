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
  IdentifyPathogenQuery,
  IdentifyPathogenResult,
  M2Entity,
  M2Pathogen,
  M2PathogenEvidence,
  M2PathogenTaxonomy,
  M2Plant,
  M2Reference,
  M2Symptom,
} from "./types.js";

const PREFIXES = `
PREFIX ptp: <${ptpNamespace}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
PREFIX prov: <http://www.w3.org/ns/prov#>
`;

const TAXON_ORDER = [
  "Jamur",
  "Bakteri",
  "Virus",
  "Oomycete",
  "Fitoplasma",
  "Nematoda",
  "PatogenLainnya",
] as const;

const KNOWN_TAXA = new Set<string>(TAXON_ORDER);

export function pickTaxon(localNames: Iterable<string>): string | null {
  const names = new Set(localNames);
  return TAXON_ORDER.find((taxon) => names.has(taxon)) ?? null;
}

function optionalLocalName(value: string | undefined): string | null {
  return value === undefined ? null : localName(value);
}

function labelOf(binding: SparqlBinding, iri: string, ...keys: string[]): string {
  for (const key of keys) {
    const value = termValue(binding, key);
    if (value !== undefined && value.trim() !== "") {
      return value;
    }
  }
  return localName(iri);
}

export async function identifyPathogen(
  query: IdentifyPathogenQuery
): Promise<IdentifyPathogenResult> {
  const diseaseIri = toIri(query.diseaseId);

  const infoResult = await select(`
    ${PREFIXES}
    SELECT ?disease ?label ?english ?description ?severity
           ?plant ?plantLabel ?plantScientific
    WHERE {
      VALUES ?disease { <${diseaseIri}> }
      ?disease a ptp:Penyakit .
      OPTIONAL { ?disease rdfs:label ?label }
      OPTIONAL { ?disease ptp:namaInggrisPenyakit ?english }
      OPTIONAL { ?disease ptp:deskripsiPenyakit ?description }
      OPTIONAL { ?disease ptp:tingkatKeparahan ?severity }
      OPTIONAL {
        ?disease ptp:menyerangTanaman ?plant .
        OPTIONAL { ?plant rdfs:label ?plantLabel }
        OPTIONAL { ?plant ptp:namaIlmiah ?plantScientific }
      }
    }
  `);

  const info = infoResult.results.bindings[0];

  if (info === undefined) {
    throw new NotFoundError(`Penyakit tidak ditemukan: ${query.diseaseId}`);
  }

  const plantIri = termValue(info, "plant") ?? null;

  if (query.plantId !== undefined) {
    const requestedPlantIri = toIri(query.plantId);
    const exists = await ask(`
      ${PREFIXES}
      ASK { <${requestedPlantIri}> a ptp:TanamanPangan }
    `);

    if (!exists) {
      throw new NotFoundError(`Tanaman tidak ditemukan: ${query.plantId}`);
    }

    if (plantIri !== null && requestedPlantIri !== plantIri) {
      throw new InvalidRequestError(
        "Penyakit tidak menyerang tanaman yang dipilih",
        [
          {
            field: "plantId",
            message: `Penyakit ${query.diseaseId} bukan penyakit tanaman ${query.plantId}`,
          },
        ]
      );
    }
  }

  let variety: M2Entity | null = null;

  if (query.varietyId !== undefined) {
    if (plantIri === null) {
      throw new InvalidRequestError(
        "Varietas tidak dapat divalidasi karena penyakit tidak memiliki tanaman",
        [{ field: "varietyId", message: "Tanaman penyakit tidak ditemukan" }]
      );
    }

    const requestedVarietyIri = toIri(query.varietyId);
    const varietyResult = await select(`
      ${PREFIXES}
      SELECT ?variety ?label
      WHERE {
        <${plantIri}> ptp:memilikiVarietas ?variety .
        OPTIONAL { ?variety rdfs:label ?label }
      }
    `);

    const varietyRow = varietyResult.results.bindings.find(
      (row) => termValue(row, "variety") === requestedVarietyIri
    );

    if (varietyRow === undefined) {
      throw new InvalidRequestError(
        "Varietas tidak ditemukan pada tanaman penyakit ini",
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
      label: labelOf(varietyRow, requestedVarietyIri, "label"),
    };
  }

  const [pathogenResult, hostResult, symptomResult, referenceResult] =
    await Promise.all([
      select(`
        ${PREFIXES}
        SELECT ?pathogen ?label ?scientificName ?taxon
        WHERE {
          VALUES ?disease { <${diseaseIri}> }
          ?disease ptp:disebabkanOleh ?pathogen .
          OPTIONAL { ?pathogen rdfs:label ?label }
          OPTIONAL { ?pathogen ptp:namaIlmiahPatogen ?scientificName }
          OPTIONAL { ?pathogen a ?taxon }
        }
      `),
      select(`
        ${PREFIXES}
        SELECT DISTINCT ?plant ?label ?scientificName
        WHERE {
          VALUES ?disease { <${diseaseIri}> }
          ?disease ptp:menyerangTanaman ?plant .
          OPTIONAL { ?plant rdfs:label ?label }
          OPTIONAL { ?plant ptp:namaIlmiah ?scientificName }
        }
      `),
      select(`
        ${PREFIXES}
        SELECT ?symptom ?label
               (SAMPLE(?part) AS ?part)
               (SAMPLE(?partLabel) AS ?partLabel)
               (SAMPLE(?canonical) AS ?canonical)
               (SAMPLE(?canonicalLabel) AS ?canonicalLabel)
               (SAMPLE(?code) AS ?code)
               (SAMPLE(?definition) AS ?definition)
        WHERE {
          VALUES ?disease { <${diseaseIri}> }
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
      select(`
        ${PREFIXES}
        SELECT DISTINCT ?ref ?title ?year ?url ?author
        WHERE {
          VALUES ?disease { <${diseaseIri}> }
          ?disease ptp:memilikiReferensi ?ref .
          OPTIONAL { ?ref ptp:judulReferensi ?title }
          OPTIONAL { ?ref ptp:tahunTerbit ?year }
          OPTIONAL { ?ref ptp:urlReferensi ?url }
          OPTIONAL { ?ref ptp:namaPenulis ?author }
        }
      `),
    ]);

  const pathogenAcc = new Map<
    string,
    {
      iri: string;
      label: string;
      scientificName: string | null;
      taxa: Set<string>;
    }
  >();

  for (const row of pathogenResult.results.bindings) {
    const pathogenIri = termValue(row, "pathogen");
    if (pathogenIri === undefined) {
      continue;
    }

    let entry = pathogenAcc.get(pathogenIri);
    if (entry === undefined) {
      entry = {
        iri: pathogenIri,
        label: labelOf(row, pathogenIri, "label", "scientificName"),
        scientificName: termValue(row, "scientificName") ?? null,
        taxa: new Set<string>(),
      };
      pathogenAcc.set(pathogenIri, entry);
    }

    const taxonIri = termValue(row, "taxon");
    if (taxonIri !== undefined) {
      const taxon = localName(taxonIri);
      if (KNOWN_TAXA.has(taxon)) {
        entry.taxa.add(taxon);
      }
    }
  }

  const relatedByPathogen = new Map<string, M2Entity[]>();
  const detailByPathogen = new Map<
    string,
    {
      description: string | null;
      commonNames: string[];
      taxonomy: M2PathogenTaxonomy;
      hostPlants: M2Plant[];
      evidence: M2PathogenEvidence[];
    }
  >();

  const emptyTaxonomy = (): M2PathogenTaxonomy => ({
    kingdom: null,
    phylum: null,
    class: null,
    order: null,
    family: null,
    genus: null,
  });

  for (const iri of pathogenAcc.keys()) {
    detailByPathogen.set(iri, {
      description: null,
      commonNames: [],
      taxonomy: emptyTaxonomy(),
      hostPlants: [],
      evidence: [],
    });
  }

  if (pathogenAcc.size > 0) {
    const values = [...pathogenAcc.keys()]
      .map((iri) => `<${iri}>`)
      .join(" ");

    const [relatedResult, detailResult, pathogenHostResult, evidenceResult] =
      await Promise.all([
        select(`
          ${PREFIXES}
          SELECT DISTINCT ?pathogen ?related ?label
          WHERE {
            VALUES ?pathogen { ${values} }
            ?related ptp:disebabkanOleh ?pathogen .
            OPTIONAL { ?related rdfs:label ?label }
          }
        `),
        select(`
          ${PREFIXES}
          SELECT ?pathogen
                 (SAMPLE(?description) AS ?description)
                 (GROUP_CONCAT(DISTINCT STR(?commonName); separator="||") AS ?commonNames)
                 (SAMPLE(?kingdom) AS ?kingdom)
                 (SAMPLE(?phylum) AS ?phylum)
                 (SAMPLE(?class) AS ?class)
                 (SAMPLE(?order) AS ?order)
                 (SAMPLE(?family) AS ?family)
                 (SAMPLE(?genus) AS ?genus)
          WHERE {
            VALUES ?pathogen { ${values} }
            OPTIONAL { ?pathogen ptp:deskripsiPatogen ?description }
            OPTIONAL { ?pathogen skos:altLabel ?commonName }
            OPTIONAL { ?pathogen ptp:kerajaanPatogen ?kingdom }
            OPTIONAL { ?pathogen ptp:filumPatogen ?phylum }
            OPTIONAL { ?pathogen ptp:kelasPatogen ?class }
            OPTIONAL { ?pathogen ptp:ordoPatogen ?order }
            OPTIONAL { ?pathogen ptp:familiPatogen ?family }
            OPTIONAL { ?pathogen ptp:genusPatogen ?genus }
          }
          GROUP BY ?pathogen
        `),
        select(`
          ${PREFIXES}
          SELECT DISTINCT ?pathogen ?plant ?label ?scientificName
          WHERE {
            VALUES ?pathogen { ${values} }
            {
              ?pathogen ptp:memilikiInang ?plant .
            }
            UNION
            {
              ?pathogen ^ptp:disebabkanOleh/ptp:menyerangTanaman ?plant .
            }
            OPTIONAL { ?plant rdfs:label ?label }
            OPTIONAL { ?plant ptp:namaIlmiah ?scientificName }
          }
        `),
        select(`
          ${PREFIXES}
          SELECT DISTINCT ?pathogen ?evidence ?evidenceLabel
                 ?quote ?document ?page ?locator
                 ?title ?year ?url ?author
          WHERE {
            VALUES ?pathogen { ${values} }
            ?pathogen ptp:didukungOleh ?evidence .
            OPTIONAL { ?evidence rdfs:label ?evidenceLabel }
            OPTIONAL { ?evidence ptp:kutipanSumber ?quote }
            OPTIONAL { ?evidence ptp:dokumenSumber ?document }
            OPTIONAL { ?evidence ptp:halamanSumber ?page }
            OPTIONAL { ?evidence ptp:locatorSumber ?locator }
            OPTIONAL {
              ?evidence prov:wasDerivedFrom ?ref .
              OPTIONAL { ?ref ptp:judulReferensi ?title }
              OPTIONAL { ?ref ptp:tahunTerbit ?year }
              OPTIONAL { ?ref ptp:urlReferensi ?url }
              OPTIONAL { ?ref ptp:namaPenulis ?author }
            }
          }
        `),
      ]);

    for (const row of relatedResult.results.bindings) {
      const pathogenIri = termValue(row, "pathogen");
      const relatedIri = termValue(row, "related");

      if (
        pathogenIri === undefined ||
        relatedIri === undefined ||
        relatedIri === diseaseIri
      ) {
        continue;
      }

      const list = relatedByPathogen.get(pathogenIri) ?? [];
      if (!list.some((item) => item.iri === relatedIri)) {
        list.push({
          id: localName(relatedIri),
          iri: relatedIri,
          label: labelOf(row, relatedIri, "label"),
        });
      }
      relatedByPathogen.set(pathogenIri, list);
    }

    for (const row of detailResult.results.bindings) {
      const pathogenIri = termValue(row, "pathogen");
      const detail = pathogenIri ? detailByPathogen.get(pathogenIri) : undefined;
      if (detail === undefined) {
        continue;
      }

      detail.description = termValue(row, "description") ?? null;
      detail.commonNames = (termValue(row, "commonNames") ?? "")
        .split("||")
        .map((value) => value.trim())
        .filter((value) => value !== "");
      detail.taxonomy = {
        kingdom: termValue(row, "kingdom") ?? null,
        phylum: termValue(row, "phylum") ?? null,
        class: termValue(row, "class") ?? null,
        order: termValue(row, "order") ?? null,
        family: termValue(row, "family") ?? null,
        genus: termValue(row, "genus") ?? null,
      };
    }

    for (const row of pathogenHostResult.results.bindings) {
      const pathogenIri = termValue(row, "pathogen");
      const plantIri = termValue(row, "plant");
      const detail = pathogenIri ? detailByPathogen.get(pathogenIri) : undefined;

      if (detail === undefined || plantIri === undefined) {
        continue;
      }

      if (!detail.hostPlants.some((plant) => plant.iri === plantIri)) {
        detail.hostPlants.push({
          id: localName(plantIri),
          iri: plantIri,
          label: labelOf(row, plantIri, "label"),
          scientificName: termValue(row, "scientificName") ?? null,
        });
      }
    }

    for (const row of evidenceResult.results.bindings) {
      const pathogenIri = termValue(row, "pathogen");
      const evidenceIri = termValue(row, "evidence");
      const detail = pathogenIri ? detailByPathogen.get(pathogenIri) : undefined;

      if (detail === undefined || evidenceIri === undefined) {
        continue;
      }

      if (detail.evidence.some((item) => item.id === localName(evidenceIri))) {
        continue;
      }

      detail.evidence.push({
        id: localName(evidenceIri),
        claim: termValue(row, "evidenceLabel") ?? null,
        quote: termValue(row, "quote") ?? null,
        document: termValue(row, "document") ?? null,
        page: termValue(row, "page") ?? null,
        locator: termValue(row, "locator") ?? null,
        sourceTitle: termValue(row, "title") ?? null,
        sourceUrl: termValue(row, "url") ?? null,
        sourceYear: termValue(row, "year") ?? null,
        sourceAuthor: termValue(row, "author") ?? null,
      });
    }
  }

  const pathogens: M2Pathogen[] = [...pathogenAcc.values()].map((entry) => {
    const detail = detailByPathogen.get(entry.iri);
    return {
      id: localName(entry.iri),
      iri: entry.iri,
      label: entry.label,
      scientificName: entry.scientificName,
      taxon: pickTaxon(entry.taxa),
      description: detail?.description ?? null,
      commonNames: detail?.commonNames ?? [],
      taxonomy: detail?.taxonomy ?? emptyTaxonomy(),
      hostPlants: detail?.hostPlants ?? [],
      relatedDiseases: relatedByPathogen.get(entry.iri) ?? [],
      evidence: detail?.evidence ?? [],
    };
  });

  pathogens.sort(
    (left, right) =>
      left.label.localeCompare(right.label, "id") ||
      left.iri.localeCompare(right.iri)
  );

  const hostPlants: M2Plant[] = hostResult.results.bindings
    .map((row) => {
      const iri = termValue(row, "plant");
      if (iri === undefined) {
        return null;
      }
      return {
        id: localName(iri),
        iri,
        label: labelOf(row, iri, "label"),
        scientificName: termValue(row, "scientificName") ?? null,
      } satisfies M2Plant;
    })
    .filter((item): item is M2Plant => item !== null);

  const symptoms: M2Symptom[] = symptomResult.results.bindings
    .map((row) => {
      const iri = termValue(row, "symptom");
      if (iri === undefined) {
        return null;
      }
      const canonicalId = optionalLocalName(termValue(row, "canonical"));
      const symptomId = localName(iri);
      return {
        id: symptomId,
        iri,
        label: labelOf(row, iri, "label"),
        partId: optionalLocalName(termValue(row, "part")),
        partLabel: termValue(row, "partLabel") ?? null,
        code: termValue(row, "code") ?? null,
        definition: termValue(row, "definition") ?? null,
        image: imageFor("symptom", canonicalId ?? symptomId),
        canonicalId,
        canonicalLabel: termValue(row, "canonicalLabel") ?? null,
      } satisfies M2Symptom;
    })
    .filter((item): item is M2Symptom => item !== null);

  const references: M2Reference[] = referenceResult.results.bindings.map(
    (row) => {
      const iri = termValue(row, "ref") ?? "";
      return {
        id: iri === "" ? "" : localName(iri),
        iri,
        label: labelOf(row, iri, "title"),
        title: termValue(row, "title") ?? null,
        year: termValue(row, "year") ?? null,
        url: termValue(row, "url") ?? null,
        author: termValue(row, "author") ?? null,
      };
    }
  );

  const disease = {
    id: localName(diseaseIri),
    iri: diseaseIri,
    label: labelOf(info, diseaseIri, "label"),
    englishName: termValue(info, "english") ?? null,
    description: termValue(info, "description") ?? null,
    severity: termValue(info, "severity") ?? null,
    plant:
      plantIri === null
        ? null
        : {
            id: localName(plantIri),
            iri: plantIri,
            label: labelOf(info, plantIri, "plantLabel"),
            scientificName: termValue(info, "plantScientific") ?? null,
          },
  };

  return {
    disease,
    context: {
      plantId:
        query.plantId !== undefined
          ? localName(toIri(query.plantId))
          : plantIri === null
            ? null
            : localName(plantIri),
      varietyId: variety?.id ?? null,
      varietyLabel: variety?.label ?? null,
      note:
        variety === null
          ? null
          : "Varietas bersifat konteks dan tidak mengubah patogen penyebab.",
    },
    pathogens,
    hostPlants,
    symptoms,
    references,
    meta: {
      pathogenCount: pathogens.length,
      symptomCount: symptoms.length,
      referenceCount: references.length,
    },
  };
}
