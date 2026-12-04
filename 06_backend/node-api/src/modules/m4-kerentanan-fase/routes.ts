import { Router } from "express";

import { InvalidRequestError } from "../../lib/errors.js";
import { ok } from "../../lib/response.js";
import { phaseVulnerability } from "./service.js";
import type { KerentananFaseQuery } from "./types.js";

const router = Router();

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new InvalidRequestError(`Parameter ${field} harus berupa string`, [
      { field, message: `${field} harus berupa string` },
    ]);
  }

  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

router.get("/", async (req, res) => {
  const plantId = req.query["plantId"];

  if (typeof plantId !== "string" || plantId.trim() === "") {
    throw new InvalidRequestError("Parameter plantId wajib diisi", [
      { field: "plantId", message: "plantId wajib diisi" },
    ]);
  }

  const query: KerentananFaseQuery = {
    plantId: plantId.trim(),
  };

  const phaseId = optionalString(req.query["phaseId"], "phaseId");
  if (phaseId !== undefined) {
    query.phaseId = phaseId;
  }

  const varietyId = optionalString(req.query["varietyId"], "varietyId");
  if (varietyId !== undefined) {
    query.varietyId = varietyId;
  }

  const data = await phaseVulnerability(query);
  res.json(ok(res, data));
});

export default router;
