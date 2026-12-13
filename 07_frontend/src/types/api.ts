export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
  };
}

export interface ApiErrorPayload {
  success: false;
  data: null;
  error: {
    code: string;
    message: string;
    details: Array<{ field?: string; message: string }> | null;
  };
  meta: {
    requestId: string;
    timestamp: string;
  };
}

export interface NamedEntity {
  id: string;
  iri: string;
  label: string;
}

export interface EntityImage {
  url: string;
  alt: string;
  caption: string | null;
  credit: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
}

export interface Plant extends NamedEntity {
  scientificName: string | null;
  diseaseCount: number;
  growthConditions: NamedEntity[];
  image?: EntityImage | null;
}

export interface Symptom extends NamedEntity {
  partId: string | null;
  partLabel: string | null;
  canonicalId?: string | null;
  canonicalLabel?: string | null;
  code: string | null;
  definition: string | null;
  image?: EntityImage | null;
  isGeneric: boolean;
  observationCount?: number;
  diseaseCount?: number;
}

export interface ConditionView {
  id: string;
  label: string;
}

export interface ConditionGroup {
  id: string;
  label: string;
  kind: "risk" | "growth";
  diseaseCount: number;
}

export interface PracticeOption {
  id: string;
  label: string;
  iri?: string;
  definition?: string | null;
  frequency?: string | null;
  isInput?: boolean;
}

export interface EnvironmentValueRange {
  min: number | null;
  max: number | null;
  unit: string | null;
  label: string;
  sourceId: string | null;
  locator: string | null;
}

export interface EnvironmentOption extends NamedEntity {
  range?: EnvironmentValueRange | null;
}

export interface EnvironmentOptionGroup {
  key: string;
  label: string;
  options: EnvironmentOption[];
}

export interface KnowledgeStats {
  plants: number;
  diseases: number;
  symptomObservations: number;
  canonicalConcepts: number;
  controls: number;
  varieties: number;
  phases: number;
  swrlRules: number;
  triples: number;
}

export interface Phase extends NamedEntity {
  diseaseCount: number;
}

export interface Variety extends NamedEntity {
  plantId: string;
  plantLabel: string | null;
  resistantTo: NamedEntity[];
  susceptibleTo: NamedEntity[];
}

export interface DiseaseSummary extends NamedEntity {
  plantId: string | null;
  plantLabel: string | null;
  symptomCount: number;
  description: string | null;
  severity: string | null;
  image?: EntityImage | null;
}

export interface DiseaseSymptom extends NamedEntity {
  partId: string | null;
  partLabel: string | null;
  code: string | null;
  definition: string | null;
  image?: EntityImage | null;
  isGeneric: boolean;
}

export interface Control extends NamedEntity {
  description: string | null;
}

export interface Pathogen extends NamedEntity {
  scientificName: string | null;
}

export interface RiskFactorEvidence {
  quote?: string | null;
  source?: string | null;
  locator?: string | null;
  quality?: string | null;
}

export interface RiskFactor extends NamedEntity {
  category?: string | null;
  description?: string | null;
  evidence?: RiskFactorEvidence | null;
}

export interface DiseaseDetail extends DiseaseSummary {
  symptoms: DiseaseSymptom[];
  controls: Control[];
  pathogens: Pathogen[];
  parts: NamedEntity[];
  phases: NamedEntity[];
  riskFactors: RiskFactor[];
  plantGrowthConditions: NamedEntity[];
}

export interface DiseaseRecommendations {
  diseaseId: string;
  source: "SWRL";
  available: boolean;
  diagnosisId: string | null;
  diagnosisLabel: string | null;
  controls: NamedEntity[];
  varieties: NamedEntity[];
  relatedDiseases: NamedEntity[];
}

interface EvidenceBase {
  ruleId: string;
  weight: number;
}

export interface SymptomEvidence extends EvidenceBase {
  type: "exact" | "canonical";
  symptomId: string;
  symptomLabel: string;
  matchedObservationId: string;
  canonicalSymptomId: string | null;
  canonicalSymptomLabel: string | null;
}

export type ReasoningEvidence = SymptomEvidence;

export interface ScoreComponents {
  evidenceStrength: number;
  completeness: number;
  coverage: number;
  phase: number;
}

export interface DiagnosisSymptom {
  id: string;
  iri: string;
  label: string;
  definition: string | null;
  image?: EntityImage | null;
}

export interface DiagnosisCandidate {
  diseaseId: string;
  diseaseIri: string;
  label: string;
  score: number;
  matchRatio: number;
  coverage: number;
  matchedCount: number;
  selectedCount: number;
  totalSymptoms: number;
  matchedSymptoms: DiagnosisSymptom[];
  unmatchedSelectedSymptoms: DiagnosisSymptom[];
  category: string | null;
  varietyMatch: "resistant" | "susceptible" | "unknown";
  controls: NamedEntity[];
  riskFactors: NamedEntity[];
  conditionMatchCount: number;
  phaseMatch: "match" | "mismatch" | "unknown";
  evidence: ReasoningEvidence[];
  explanation: string;
  scoreComponents: ScoreComponents;
}

export interface DiagnosisReasoningInfo {
  status: "UP" | "DEGRADED";
  modelVersion: string;
  ontologyVersion: string | null;
  checksum: string | null;
  categoryCounts: Record<string, number> | null;
  categorySource: "FUSEKI" | "JAVA" | null;
}

export interface DiseaseReasoningFacts {
  diseaseId: string;
  source: "fuseki";
  categories: NamedEntity[];
  parts: NamedEntity[];
}

export interface DiagnosisResult {
  input: {
    plantId: string;
    plantIri: string;
    plantLabel: string | null;
    varietyId: string | null;
    varietyIri: string | null;
    varietyLabel: string | null;
    phaseId: string | null;
    phaseIri: string | null;
    phaseLabel: string | null;
    symptomIds: string[];
    symptoms: DiagnosisSymptom[];
    conditionIds: string[];
    conditions: ConditionView[];
    topN: number;
  };
  candidates: DiagnosisCandidate[];
  reasoning: DiagnosisReasoningInfo;
  warnings: string[];
  message: string;
}

export interface DiagnosisRequest {
  plantId: string;
  varietyId?: string;
  symptomIds: string[];
  topN?: number;
}

export interface HealthStatus {
  status: "UP" | "DOWN";
  latencyMs: number;
  dependencies: Record<
    string,
    {
      status: "UP" | "DOWN";
      detail: string | null;
      ontologyStatus?: string;
    }
  >;
}
