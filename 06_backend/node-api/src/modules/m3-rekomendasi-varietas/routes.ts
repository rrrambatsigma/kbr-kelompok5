import { Router } from "express";

import { InvalidRequestError } from "../../lib/errors.js";
import { ok } from "../../lib/response.js";
import { recommendVarieties } from "./service.js";
import type { RekomendasiVarietasQuery } from "./types.js";

const router = Router();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  body: Record<string, unknown>,
  field: string
): string {
  const value = body[field];

  if (typeof value !== "string" || value.trim() === "") {
    throw new InvalidRequestError(`Field ${field} wajib diisi`, [
      { field, message: `${field} wajib diisi` },
    ]);
  }

  return value.trim();
}

router.post("/", async (req, res) => {
  if (!isRecord(req.body)) {
    throw new InvalidRequestError("Body request harus berupa objek JSON");
  }

  const query: RekomendasiVarietasQuery = {
    plantId: requiredString(req.body, "plantId"),
    diseaseId: requiredString(req.body, "diseaseId"),
  };

  const rawVarietyId = req.body["varietyId"];
  if (rawVarietyId !== undefined && rawVarietyId !== null) {
    if (typeof rawVarietyId !== "string" || rawVarietyId.trim() === "") {
      throw new InvalidRequestError(
        "Field varietyId harus berupa string tidak kosong",
        [{ field: "varietyId", message: "varietyId tidak valid" }]
      );
    }
    query.varietyId = rawVarietyId.trim();
  }

  const data = await recommendVarieties(query);
  res.json(ok(res, data));
});

export default router;
