import { apiRequest } from "./client";
import type { ConditionGroup } from "../../types/api";

interface ConditionListResponse {
  count: number;
  items: ConditionGroup[];
}

export async function listConditions(
  plantId: string
): Promise<ConditionGroup[]> {
  const response = await apiRequest<ConditionListResponse>(
    `/api/conditions?plantId=${encodeURIComponent(plantId)}`
  );
  return response.items;
}
