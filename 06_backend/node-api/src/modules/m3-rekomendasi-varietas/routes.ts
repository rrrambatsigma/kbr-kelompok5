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

function optionalString(
  body: Record<string, unknown>,
  field: string
): string | undefined {
  const value = body[field];
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw new InvalidRequestError(
      `Field ${field} harus berupa string tidak kosong`,
      [{ field, message: `${field} tidak valid` }]
    );
  }
  return value.trim();
}

function optionalStringArray(
  body: Record<string, unknown>,
  field: string
): string[] | undefined {
  const value = body[field];
  if (value === undefined || value === null) {
    return undefined;
  }
  if (!Array.isArray(value) || value.length > 20) {
    throw new InvalidRequestError(
      `Field ${field} harus berupa array maksimal 20 item`,
      [{ field, message: `${field} tidak valid` }]
    );
  }
  return value.map((item, index) => {
    if (typeof item !== "string" || item.trim() === "") {
      throw new InvalidRequestError(
        `Field ${field}[${index}] harus berupa string tidak kosong`,
        [{ field: `${field}[${index}]`, message: `${field} tidak valid` }]
      );
    }
    return item.trim();
  });
}

router.post("/", async (req, res) => {
  if (!isRecord(req.body)) {
    throw new InvalidRequestError("Body request harus berupa objek JSON");
  }

  const query: RekomendasiVarietasQuery = {
    plantId: requiredString(req.body, "plantId"),
  };

  const diseaseId = optionalString(req.body, "diseaseId");
  if (diseaseId !== undefined) {
    query.diseaseId = diseaseId;
  }

  const varietyId = optionalString(req.body, "varietyId");
  if (varietyId !== undefined) {
    query.varietyId = varietyId;
  }

  const conditionIds = optionalStringArray(req.body, "conditionIds");
  if (conditionIds !== undefined) {
    query.conditionIds = conditionIds;
  }

  const practiceIds = optionalStringArray(req.body, "practiceIds");
  if (practiceIds !== undefined) {
    query.practiceIds = practiceIds;
  }

  const data = await recommendVarieties(query);
  res.json(ok(res, data));
});

export default router;
