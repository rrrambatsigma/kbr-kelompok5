export interface KerentananFaseQuery {
  plantId: string;
  phaseId?: string;
  varietyId?: string;
}

export interface M4Entity {
  id: string;
  iri: string;
  label: string;
}

export interface M4Plant extends M4Entity {
  scientificName: string | null;
}

export interface M4Pathogen extends M4Entity {
  taxon: string | null;
}

export interface M4Symptom extends M4Entity {
  definition: string | null;
  image: import("../../services/media.service.js").EntityImage | null;
}

export interface M4Disease extends M4Entity {
  description: string | null;
  severity: string | null;
  pathogens: M4Pathogen[];
  symptoms: M4Symptom[];
}

export interface M4Phase extends M4Entity {
  order: number;
  start: number | null;
  end: number | null;
  unit: string | null;
  description: string | null;
  diseaseCount: number;
  diseases: M4Disease[];
}

export interface M4Coverage {
  totalDiseases: number;
  diseasesWithPhase: number;
  links: number;
  sources: string[];
  needsReview: boolean;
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
  coverage: M4Coverage;
  notes: string[];
}
