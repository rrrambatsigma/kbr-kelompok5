import { apiRequest } from "./client";
import type { PracticeOption } from "../../types/api";

interface PracticeListResponse {
  count: number;
  items: PracticeOption[];
}

export async function listPractices(
  plantId?: string
): Promise<PracticeOption[]> {
  const query =
    plantId === undefined || plantId.trim() === ""
      ? ""
      : `?plantId=${encodeURIComponent(plantId.trim())}`;
  const response = await apiRequest<PracticeListResponse>(
    `/api/practices${query}`
  );
  return response.items;
}
