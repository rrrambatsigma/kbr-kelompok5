import type { NamedEntity } from "./api";

export interface PathogenTaxonomy {
  kingdom: string | null;
  phylum: string | null;
  class: string | null;
  order: string | null;
  family: string | null;
  genus: string | null;
}

export interface PathogenEvidence {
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

export interface PathogenDetailFields {
  description?: string | null;
  commonNames?: string[];
  taxonomy?: PathogenTaxonomy | null;
  hostPlants?: NamedEntity[];
  evidence?: PathogenEvidence[];
}
