import type { ConditionGroup } from "../../types/api";
import { apiRequest } from "./client";

interface ListResponse {
  count: number;
  items: ConditionGroup[];
}

export async function listConditions(
  plantId: string
): Promise<ConditionGroup[]> {
  const data = await apiRequest<ListResponse>(
    `/api/conditions?plantId=${encodeURIComponent(plantId)}`
  );
  return data.items;
}
