import assert from "node:assert/strict";
import test from "node:test";

import app from "../src/app.js";
import {
  rankVarieties,
  resistanceStatus,
} from "../src/modules/m3-rekomendasi-varietas/ranking.js";

async function withServer(
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));

  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("Server test tidak memiliki alamat TCP");
  }

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error === undefined ? resolve() : reject(error)));
    });
  }
}

async function postJson(
  url: string,
  body: unknown
): Promise<{ status: number; body: unknown }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test("M3 memetakan status ketahanan", () => {
  assert.equal(resistanceStatus(true, false), "tahan");
  assert.equal(resistanceStatus(false, true), "rentan");
  assert.equal(resistanceStatus(false, false), "tidak_tercatat");
});

test("M3 mengurutkan tahan, tidak tercatat, lalu rentan", () => {
  const ranked = rankVarieties([
    { label: "Rentan A", resistance: "rentan" as const },
    { label: "Tidak B", resistance: "tidak_tercatat" as const },
    { label: "Tahan C", resistance: "tahan" as const },
    { label: "Tahan A", resistance: "tahan" as const },
  ]);

  assert.deepEqual(
    ranked.map((item) => item.label),
    ["Tahan A", "Tahan C", "Tidak B", "Rentan A"]
  );
});

test("M3 menolak request tanpa plantId", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(
      `${baseUrl}/api/modules/rekomendasi-varietas`,
      { diseaseId: "PenyakitTungroPadi" }
    );

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { code: string; details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.code, "INVALID_REQUEST");
    assert.equal(body.error.details?.[0]?.field, "plantId");
  });
});

test("M3 menolak conditionIds yang bukan array", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(
      `${baseUrl}/api/modules/rekomendasi-varietas`,
      { plantId: "Padi", conditionIds: "Suhu hangat" }
    );

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.details?.[0]?.field, "conditionIds");
  });
});

test("M3 menolak practiceIds yang bukan array", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(
      `${baseUrl}/api/modules/rekomendasi-varietas`,
      { plantId: "Padi", practiceIds: 1 }
    );

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.details?.[0]?.field, "practiceIds");
  });
});

test("M3 menolak varietyId yang bukan string", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(
      `${baseUrl}/api/modules/rekomendasi-varietas`,
      {
        plantId: "Padi",
        diseaseId: "PenyakitTungroPadi",
        varietyId: 1,
      }
    );

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.details?.[0]?.field, "varietyId");
  });
});
