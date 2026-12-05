import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { requestContext } from "./middleware/request-context.js";
import { ok } from "./lib/response.js";
import authRouter from "./routes/auth.routes.js";
import healthRouter from "./routes/health.routes.js";
import plantsRouter from "./routes/plants.routes.js";
import diseasesRouter from "./routes/diseases.routes.js";
import symptomsRouter from "./routes/symptoms.routes.js";
import phasesRouter from "./routes/phases.routes.js";
import varietiesRouter from "./routes/varieties.routes.js";
import diagnosisRouter from "./modules/m1-diagnosis/routes.js";
import identifikasiPatogenRouter from "./modules/m2-identifikasi-patogen/routes.js";
import rekomendasiVarietasRouter from "./modules/m3-rekomendasi-varietas/routes.js";
import kerentananFaseRouter from "./modules/m4-kerentanan-fase/routes.js";
import rekomendasiPengendalianRouter from "./modules/m5-rekomendasi-pengendalian/routes.js";
import conditionsRouter from "./routes/conditions.routes.js";
import practicesRouter from "./routes/practices.routes.js";
import knowledgeRouter from "./routes/knowledge.routes.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", env.trustProxy ? 1 : false);

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);

app.use(requestContext);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json(
    ok(res, {
      message: "KBR Plant Disease Expert System API",
      status: "running",
      endpoints: [
        "GET /api/health",
        "GET /api/health/live",
        "GET /api/health/ready",
        "GET /api/health/fuseki",
        "GET /api/health/ontology",
        "GET /api/health/database",
        "POST /api/auth/register",
        "POST /api/auth/login",
        "POST /api/auth/logout",
        "GET /api/auth/me",
        "GET /api/plants",
        "GET /api/plants/:id",
        "GET /api/diseases",
        "GET /api/diseases/:id",
        "GET /api/diseases/:id/reasoning",
        "GET /api/diseases/:id/recommendations",
        "GET /api/symptoms",
        "GET /api/phases",
        "GET /api/varieties",
        "GET /api/conditions?plantId=...",
        "GET /api/practices",
        "GET /api/knowledge/stats",
        "POST /api/modules/diagnosis",
        "GET /api/modules/identifikasi-patogen",
        "POST /api/modules/rekomendasi-varietas",
        "GET /api/modules/kerentanan-fase",
        "GET /api/modules/rekomendasi-pengendalian",
        "POST /api/diagnosis",
      ],
    })
  );
});

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/plants", plantsRouter);
app.use("/api/diseases", diseasesRouter);
app.use("/api/symptoms", symptomsRouter);
app.use("/api/phases", phasesRouter);
app.use("/api/varieties", varietiesRouter);
app.use("/api/conditions", conditionsRouter);
app.use("/api/practices", practicesRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/modules/diagnosis", diagnosisRouter);
app.use(
  "/api/modules/identifikasi-patogen",
  identifikasiPatogenRouter
);
app.use("/api/modules/rekomendasi-varietas", rekomendasiVarietasRouter);
app.use("/api/modules/kerentanan-fase", kerentananFaseRouter);
app.use(
  "/api/modules/rekomendasi-pengendalian",
  rekomendasiPengendalianRouter
);
app.use("/api/diagnosis", diagnosisRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
