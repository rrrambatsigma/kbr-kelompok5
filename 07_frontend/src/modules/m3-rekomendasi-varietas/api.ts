import { apiRequest } from "../../services/api/client";
import type {
  RekomendasiVarietasRequest,
  RekomendasiVarietasResult,
} from "./types";

export async function getVarietyRecommendation(
  request: RekomendasiVarietasRequest
): Promise<RekomendasiVarietasResult> {
  return apiRequest<RekomendasiVarietasResult>(
    "/api/modules/rekomendasi-varietas",
    {
      method: "POST",
      body: JSON.stringify(request),
    }
  );
}
