export interface RekomendasiPengendalianQuery {
  diseaseId: string;
  plantId?: string;
}

export interface M5Entity {
  id: string;
  iri: string;
  label: string;
}

export interface M5Plant extends M5Entity {
  scientificName: string | null;
}

export interface M5ControlType {
  id: string;
  label: string;
  order: number;
}

export interface M5Evidence {
  id: string;
  iri: string;
  quote: string | null;
  document: string | null;
  page: string | null;
}

export interface M5Control extends M5Entity {
  description: string | null;
  types: M5ControlType[];
  evidence: M5Evidence[];
}

export interface RekomendasiPengendalianResult {
  disease: M5Entity;
  plant: M5Plant | null;
  controls: M5Control[];
  generalControls: M5Control[];
  summary: {
    total: number;
    withDescription: number;
    withEvidence: number;
    generalCount: number;
    fallbackUsed: boolean;
  };
  notes: string[];
}
