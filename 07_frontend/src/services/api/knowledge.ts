import type { KnowledgeStats } from "../../types/api";
import { apiRequest } from "./client";

export async function getKnowledgeStats(): Promise<KnowledgeStats> {
  return apiRequest<KnowledgeStats>("/api/knowledge/stats");
}
