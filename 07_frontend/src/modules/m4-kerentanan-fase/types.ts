import type { NamedEntity } from "../../types/api";

export interface M4Entity extends NamedEntity {}

export interface M4Plant extends M4Entity {
  scientificName: string | null;
}

export interface M4Phase extends M4Entity {
  order: number;
  diseaseCount: number;
  diseases: M4Entity[];
}

export interface KerentananFaseResult {
  plant: M4Plant;
  context: {
    varietyId: string | null;
    varietyLabel: string | null;
    note: string | null;
  };
  phases: M4Phase[];
  selectedPhase: M4Phase | null;
  notes: string[];
}

export interface KerentananFaseRequest {
  plantId: string;
  phaseId?: string;
  varietyId?: string;
}
