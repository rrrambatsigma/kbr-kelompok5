import type { EntityImage } from "../../services/media.service.js";

export interface IdentifyPathogenQuery {
  diseaseId: string;
  plantId?: string;
  varietyId?: string;
}

export interface M2Entity {
  id: string;
  iri: string;
  label: string;
}

export interface M2Plant extends M2Entity {
  scientificName: string | null;
}

export interface M2Disease extends M2Entity {
  englishName: string | null;
  description: string | null;
  severity: string | null;
  plant: M2Plant | null;
}

export interface M2Context {
  plantId: string | null;
  varietyId: string | null;
  varietyLabel: string | null;
  note: string | null;
}

export interface M2PathogenTaxonomy {
  kingdom: string | null;
  phylum: string | null;
  class: string | null;
  order: string | null;
  family: string | null;
  genus: string | null;
}

export interface M2PathogenEvidence {
  id: string;
  claim: string | null;
  quote: string | null;
  document: string | null;
  page: string | null;
  locator: string | null;
  sourceTitle: string | null;
  sourceUrl: string | null;
  sourceYear: string | null;
  sourceAuthor: string | null;
}

export interface M2Pathogen extends M2Entity {
  scientificName: string | null;
  taxon: string | null;
  description: string | null;
  commonNames: string[];
  taxonomy: M2PathogenTaxonomy;
  hostPlants: M2Plant[];
  relatedDiseases: M2Entity[];
  evidence: M2PathogenEvidence[];
}

export interface M2Symptom extends M2Entity {
  partId: string | null;
  partLabel: string | null;
  code: string | null;
  definition: string | null;
  image: EntityImage | null;
  canonicalId: string | null;
  canonicalLabel: string | null;
}

export interface M2Reference extends M2Entity {
  title: string | null;
  year: string | null;
  url: string | null;
  author: string | null;
}

export interface IdentifyPathogenResult {
  disease: M2Disease;
  context: M2Context;
  pathogens: M2Pathogen[];
  hostPlants: M2Plant[];
  symptoms: M2Symptom[];
  references: M2Reference[];
  meta: {
    pathogenCount: number;
    symptomCount: number;
    referenceCount: number;
  };
}
