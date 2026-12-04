import { apiRequest } from "../../services/api/client";
import type {
  RekomendasiPengendalianRequest,
  RekomendasiPengendalianResult,
} from "./types";

export async function getControlRecommendation(
  request: RekomendasiPengendalianRequest
): Promise<RekomendasiPengendalianResult> {
  const query = new URLSearchParams({ diseaseId: request.diseaseId });

  if (request.plantId !== undefined) {
    query.set("plantId", request.plantId);
  }

  return apiRequest<RekomendasiPengendalianResult>(
    `/api/modules/rekomendasi-pengendalian?${query.toString()}`
  );
}
