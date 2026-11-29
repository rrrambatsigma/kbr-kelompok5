import { apiRequest } from "../../services/api/client";
import type { DiagnosisRequest, DiagnosisResult } from "./types";

export async function submitDiagnosis(
  request: DiagnosisRequest
): Promise<DiagnosisResult> {
  return apiRequest<DiagnosisResult>("/api/modules/diagnosis", {
    method: "POST",
    body: JSON.stringify({
      plantId: request.plantId,
      ...(request.varietyId === undefined
        ? {}
        : { varietyId: request.varietyId }),
      ...(request.phaseId === undefined
        ? {}
        : { phaseId: request.phaseId }),
      symptomIds: request.symptomIds,
      ...(request.conditionIds === undefined
        ? {}
        : { conditionIds: request.conditionIds }),
      topN: request.topN ?? 5,
    }),
  });
}
