export type ResistanceStatus = "tahan" | "rentan" | "tidak_tercatat";

export interface RekomendasiVarietasQuery {
  plantId: string;
  diseaseId?: string;
  varietyId?: string;
  conditionIds?: string[];
  practiceIds?: string[];
}

export interface M3ValueRange {
  min: number | null;
  max: number | null;
  unit: string | null;
  label: string;
  sourceId: string | null;
  locator: string | null;
}

export interface M3Entity {
  id: string;
  iri: string;
  label: string;
  range?: M3ValueRange | null;
  frequency?: string | null;
}

export interface M3RuleRef {
  id: string;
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

export type M3ReasonTone = "positive" | "warning" | "neutral";

export interface M3VarietyReason {
  id: string;
  label: string;
  detail: string;
  tone: M3ReasonTone;
}

export interface M3VarietyImpact {
  total: number;
  resistant: number;
  susceptible: number;
  unknown: number;
  resistantLabels: string[];
  susceptibleLabels: string[];
  unknownLabels: string[];
}

export interface M3Variety extends M3Entity {
  resistance: ResistanceStatus;
  resistantTo: M3Entity[];
  susceptibleTo: M3Entity[];
  comment: string | null;
  evidence: M3Evidence[];
  characteristics: M3Characteristic[];
  recommendationScore: number;
  recommendationReasons: M3VarietyReason[];
}

export type EnvironmentAssessmentStatus =
  | "sesuai"
  | "sesuai_sebagian"
  | "tidak_sesuai"
  | "belum_diisi"
  | "tidak_tercatat";

export interface M3EnvironmentAssessment {
  key: string;
  label: string;
  selected: M3Entity[];
  suitable: M3Entity[];
  status: EnvironmentAssessmentStatus;
  riskDiseases: M3EnvironmentRisk[];
  varietyImpact: M3VarietyImpact | null;
  explanation: string;
  rules: M3RuleRef[];
}

export interface M3EnvironmentRisk extends M3Entity {
  conditions: M3Entity[];
}

export interface RekomendasiVarietasResult {
  plant: M3Plant;
  disease: M3Disease | null;
  context: {
    varietyId: string | null;
    varietyLabel: string | null;
    conditions: M3Entity[];
    practices: M3Entity[];
    recommendedPractices: M3Entity[];
    note: string | null;
  };
  environmentAssessment: M3EnvironmentAssessment[];
  environmentRisk: M3EnvironmentRisk[];
  varieties: M3Variety[];
  coverage: {
    riskDiseases: number;
    diseasesWithData: number;
    missingDiseases: string[];
  };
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
