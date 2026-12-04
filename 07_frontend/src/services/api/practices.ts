import { apiRequest } from "./client";
import type { PracticeOption } from "../../types/api";

interface PracticeListResponse {
  count: number;
  items: PracticeOption[];
}

export async function listPractices(): Promise<PracticeOption[]> {
  const response = await apiRequest<PracticeListResponse>("/api/practices");
  return response.items;
}
