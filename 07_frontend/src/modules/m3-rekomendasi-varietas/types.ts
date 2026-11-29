import type { NamedEntity } from "../../types/api";

export type ResistanceStatus = "tahan" | "rentan" | "tidak_tercatat";

export interface M3Plant extends NamedEntity {
  scientificName: string | null;
  growthConditions: NamedEntity[];
}

export interface M3Disease extends NamedEntity {}

export interface M3Evidence {
  id: string;
  iri: string;
  quote: string | null;
  document: string | null;
  page: string | null;
}

export interface M3Variety extends NamedEntity {
  resistance: ResistanceStatus;
  resistantTo: NamedEntity[];
  susceptibleTo: NamedEntity[];
  comment: string | null;
  evidence: M3Evidence[];
}

export interface RekomendasiVarietasResult {
  plant: M3Plant;
  disease: M3Disease;
  context: {
    varietyId: string | null;
    varietyLabel: string | null;
    note: string | null;
  };
  varieties: M3Variety[];
  summary: {
    total: number;
    resistant: number;
    susceptible: number;
    notRecorded: number;
    withEvidence: number;
    hasResistantData: boolean;
  };
  notes: string[];
}

export interface RekomendasiVarietasRequest {
  plantId: string;
  diseaseId: string;
  varietyId?: string;
}
