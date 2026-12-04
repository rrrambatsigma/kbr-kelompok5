import { Router } from "express";

import { InvalidRequestError } from "../lib/errors.js";
import { ok } from "../lib/response.js";
import { listConditionGroups } from "../services/knowledge.service.js";

const router = Router();

router.get("/", async (req, res) => {
  const plantId = req.query["plantId"];

  if (typeof plantId !== "string" || plantId.trim() === "") {
    throw new InvalidRequestError("Parameter plantId wajib diisi", [
      { field: "plantId", message: "plantId wajib diisi" },
    ]);
  }

  const conditions = await listConditionGroups(plantId.trim());
  res.json(ok(res, { count: conditions.length, items: conditions }));
});

export default router;
