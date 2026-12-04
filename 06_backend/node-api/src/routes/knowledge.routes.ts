import { Router } from "express";

import { ok } from "../lib/response.js";
import { getKnowledgeStats } from "../services/knowledge.service.js";

const router = Router();

router.get("/stats", async (_req, res) => {
  const stats = await getKnowledgeStats();
  res.json(ok(res, stats));
});

export default router;
