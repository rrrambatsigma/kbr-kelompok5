import { apiRequest } from "./client";
import type { EnvironmentOptionGroup } from "../../types/api";

interface EnvironmentOptionsResponse {
  count: number;
  items: EnvironmentOptionGroup[];
}

export async function listEnvironmentOptions(): Promise<
  EnvironmentOptionGroup[]
> {
  const response = await apiRequest<EnvironmentOptionsResponse>(
    "/api/conditions/options"
  );
  return response.items;
}
