import type {
  DiseaseDetail,
  DiseaseReasoningFacts,
  DiseaseRecommendations,
  DiseaseSummary,
} from "../../types/api";
import { apiRequest } from "./client";

interface ListResponse {
  count: number;
  items: DiseaseSummary[];
}

export async function listDiseases(
  plantId?: string
): Promise<DiseaseSummary[]> {
  const query =
    plantId === undefined
      ? ""
      : `?plantId=${encodeURIComponent(plantId)}`;
  const data = await apiRequest<ListResponse>(`/api/diseases${query}`);
  return data.items;
}

export async function getDisease(id: string): Promise<DiseaseDetail> {
  return apiRequest<DiseaseDetail>(
    `/api/diseases/${encodeURIComponent(id)}`
  );
}

export async function getDiseaseReasoning(
  id: string
): Promise<DiseaseReasoningFacts> {
  return apiRequest<DiseaseReasoningFacts>(
    `/api/diseases/${encodeURIComponent(id)}/reasoning`
  );
}

export async function getDiseaseRecommendations(
  id: string
): Promise<DiseaseRecommendations> {
  return apiRequest<DiseaseRecommendations>(
    `/api/diseases/${encodeURIComponent(id)}/recommendations`
  );
}
