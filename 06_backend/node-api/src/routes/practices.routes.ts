import { Router } from "express";

import { ok } from "../lib/response.js";
import { PRACTICE_OPTIONS } from "../config/practices.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json(ok(res, { count: PRACTICE_OPTIONS.length, items: PRACTICE_OPTIONS }));
});

export default router;
