export type ResistanceStatus = "tahan" | "rentan" | "tidak_tercatat";

export interface RekomendasiVarietasQuery {
  plantId: string;
  diseaseId?: string;
  varietyId?: string;
  conditionIds?: string[];
  practiceIds?: string[];
}

export interface M3Entity {
  id: string;
  iri: string;
  label: string;
}

export interface M3Plant extends M3Entity {
  scientificName: string | null;
  growthConditions: M3Entity[];
}

export interface M3Disease extends M3Entity {}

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

export interface M3Variety extends M3Entity {
  resistance: ResistanceStatus;
  resistantTo: M3Entity[];
  susceptibleTo: M3Entity[];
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
    conditions: M3Entity[];
    practices: M3Entity[];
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
