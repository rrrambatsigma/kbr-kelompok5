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

export interface M3Characteristic {
  id: string;
  label: string;
  value: string;
  status: "recorded" | "not_recorded";
  source: string | null;
}

export interface M3Match {
  id: string;
  label: string;
  matched: boolean;
}

export interface M3Variety extends NamedEntity {
  resistance: ResistanceStatus;
  resistantTo: NamedEntity[];
  susceptibleTo: NamedEntity[];
  comment: string | null;
  evidence: M3Evidence[];
  characteristics: M3Characteristic[];
  environment: M3Match[];
  practices: M3Match[];
  recommendationScore: number;
}

export interface RekomendasiVarietasResult {
  plant: M3Plant;
  disease: M3Disease | null;
  context: {
    varietyId: string | null;
    varietyLabel: string | null;
    conditions: NamedEntity[];
    practices: NamedEntity[];
    note: string | null;
  };
  varieties: M3Variety[];
  summary: {
    total: number;
    resistant: number;
    susceptible: number;
    notRecorded: number;
    withEvidence: number;
    withCharacteristics: number;
    hasResistantData: boolean;
  };
  notes: string[];
}

export interface RekomendasiVarietasRequest {
  plantId: string;
  diseaseId?: string;
  varietyId?: string;
  conditionIds?: string[];
  practiceIds?: string[];
}
