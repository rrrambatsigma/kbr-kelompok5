import { apiRequest } from "../../services/api/client";
import type {
  KerentananFaseRequest,
  KerentananFaseResult,
} from "./types";

export async function getPhaseVulnerability(
  request: KerentananFaseRequest
): Promise<KerentananFaseResult> {
  const query = new URLSearchParams({ plantId: request.plantId });

  if (request.phaseId !== undefined) {
    query.set("phaseId", request.phaseId);
  }
  if (request.varietyId !== undefined) {
    query.set("varietyId", request.varietyId);
  }

  return apiRequest<KerentananFaseResult>(
    `/api/modules/kerentanan-fase?${query.toString()}`
  );
}
