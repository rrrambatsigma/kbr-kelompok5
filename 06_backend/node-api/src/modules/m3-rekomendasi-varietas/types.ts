export type ResistanceStatus = "tahan" | "rentan" | "tidak_tercatat";

export interface RekomendasiVarietasQuery {
  plantId: string;
  diseaseId: string;
  varietyId?: string;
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

export interface M3Variety extends M3Entity {
  resistance: ResistanceStatus;
  resistantTo: M3Entity[];
  susceptibleTo: M3Entity[];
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
