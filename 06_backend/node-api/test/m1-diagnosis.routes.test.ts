import assert from "node:assert/strict";
import test from "node:test";

import app from "../src/app.js";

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

test("M1 route baru menolak request tanpa plantId", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(`${baseUrl}/api/modules/diagnosis`, {
      symptomIds: ["BercakDaun"],
    });

    assert.equal(result.status, 400);
    const body = result.body as {
      success: boolean;
      error: { code: string };
    };
    assert.equal(body.success, false);
    assert.equal(body.error.code, "INVALID_REQUEST");
  });
});

test("M1 alias lama tetap menolak request tanpa plantId", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(`${baseUrl}/api/diagnosis`, {
      symptomIds: ["BercakDaun"],
    });

    assert.equal(result.status, 400);
    const body = result.body as { error: { code: string } };
    assert.equal(body.error.code, "INVALID_REQUEST");
  });
});

test("M1 menolak conditionIds yang bukan string", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(`${baseUrl}/api/modules/diagnosis`, {
      plantId: "Padi",
      symptomIds: ["BercakDaun"],
      conditionIds: [1],
    });

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.details?.[0]?.field, "conditionIds[0]");
  });
});

test("M1 menolak topN di luar 1-10", async () => {
  await withServer(async (baseUrl) => {
    const result = await postJson(`${baseUrl}/api/modules/diagnosis`, {
      plantId: "Padi",
      symptomIds: ["BercakDaun"],
      topN: 50,
    });

    assert.equal(result.status, 400);
    const body = result.body as {
      error: { details: Array<{ field: string }> | null };
    };
    assert.equal(body.error.details?.[0]?.field, "topN");
  });
});
