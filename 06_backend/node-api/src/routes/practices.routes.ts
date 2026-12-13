import { Router } from "express";

import { ok } from "../lib/response.js";
import { PRACTICE_OPTIONS } from "../config/practices.js";
import { listPlantPractices } from "../services/knowledge.service.js";

const router = Router();

router.get("/", async (req, res) => {
  const plantId = req.query["plantId"];

  if (typeof plantId === "string" && plantId.trim() !== "") {
    const practices = await listPlantPractices(plantId.trim());
    res.json(ok(res, { count: practices.length, items: practices }));
    return;
  }

  res.json(
    ok(res, { count: PRACTICE_OPTIONS.length, items: PRACTICE_OPTIONS })
  );
});

export default router;
