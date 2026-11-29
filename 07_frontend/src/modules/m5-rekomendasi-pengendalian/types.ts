import type { NamedEntity } from "../../types/api";

export interface M5Plant extends NamedEntity {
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

export interface M5Control extends NamedEntity {
  description: string | null;
  types: M5ControlType[];
  evidence: M5Evidence[];
}

export interface RekomendasiPengendalianResult {
  disease: NamedEntity;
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

export interface RekomendasiPengendalianRequest {
  diseaseId: string;
  plantId?: string;
}
