import { apiRequest } from "./client";
import type { EnvironmentOptionGroup } from "../../types/api";

interface EnvironmentOptionsResponse {
  count: number;
  items: EnvironmentOptionGroup[];
}

export async function listEnvironmentOptions(
  plantId?: string
): Promise<EnvironmentOptionGroup[]> {
  const query =
    plantId === undefined || plantId.trim() === ""
      ? ""
      : `?plantId=${encodeURIComponent(plantId)}`;
  const response = await apiRequest<EnvironmentOptionsResponse>(
    `/api/conditions/options${query}`
  );
  return response.items;
}
