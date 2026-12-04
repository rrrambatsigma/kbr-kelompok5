import { apiRequest } from "../../services/api/client";
import type {
  PathogenIdentification,
  PathogenIdentificationRequest,
} from "./types";

export async function getPathogenIdentification(
  request: PathogenIdentificationRequest
): Promise<PathogenIdentification> {
  const query = new URLSearchParams({ diseaseId: request.diseaseId });

  if (request.plantId !== undefined) {
    query.set("plantId", request.plantId);
  }
  if (request.varietyId !== undefined) {
    query.set("varietyId", request.varietyId);
  }

  return apiRequest<PathogenIdentification>(
    `/api/modules/identifikasi-patogen?${query.toString()}`
  );
}
