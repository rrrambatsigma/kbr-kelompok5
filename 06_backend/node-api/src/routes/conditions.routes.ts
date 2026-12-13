import { Router } from "express";

import { InvalidRequestError } from "../lib/errors.js";
import { ok } from "../lib/response.js";
import {
  listConditionGroups,
  listEnvironmentOptions,
} from "../services/knowledge.service.js";

const router = Router();

router.get("/options", async (req, res) => {
  const plantId = req.query["plantId"];
  const groups = await listEnvironmentOptions(
    typeof plantId === "string" && plantId.trim() !== ""
      ? plantId.trim()
      : undefined
  );
  res.json(ok(res, { count: groups.length, items: groups }));
});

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
