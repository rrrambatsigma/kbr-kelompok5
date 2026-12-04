import { Router } from "express";

import { InvalidRequestError } from "../../lib/errors.js";
import { ok } from "../../lib/response.js";
import { recommendControls } from "./service.js";
import type { RekomendasiPengendalianQuery } from "./types.js";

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
  const diseaseId = req.query["diseaseId"];

  if (typeof diseaseId !== "string" || diseaseId.trim() === "") {
    throw new InvalidRequestError("Parameter diseaseId wajib diisi", [
      { field: "diseaseId", message: "diseaseId wajib diisi" },
    ]);
  }

  const query: RekomendasiPengendalianQuery = {
    diseaseId: diseaseId.trim(),
  };

  const plantId = optionalString(req.query["plantId"], "plantId");
  if (plantId !== undefined) {
    query.plantId = plantId;
  }

  const data = await recommendControls(query);
  res.json(ok(res, data));
});

export default router;
