/**
 * Tipe khusus Modul 1 (Diagnosis).
 *
 * Tipe entity bersama (Plant, Symptom, Phase, Variety, DiseaseDetail, dll.)
 * tetap berada di `src/types/api.ts` karena dipakai modul lain.
 */
export type {
  ConditionView,
  Confidence,
  ConditionEvidence,
  DiagnosisCandidate,
  DiagnosisReasoningInfo,
  DiagnosisRequest,
  DiagnosisResult,
  DiagnosisSymptom,
  ReasoningEvidence,
  ScoreComponents,
  SymptomEvidence,
} from "../../types/api";
