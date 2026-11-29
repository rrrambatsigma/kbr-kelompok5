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

test("M4 menolak request tanpa plantId", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/modules/kerentanan-fase`);
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string; details: Array<{ field: string }> | null };
    };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "INVALID_REQUEST");
    assert.equal(body.error.details?.[0]?.field, "plantId");
  });
});

test("M4 menolak plantId kosong", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/kerentanan-fase?plantId=%20`
    );
    const body = (await response.json()) as { error: { code: string } };

    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_REQUEST");
  });
});

test("M4 menolak phaseId yang bukan string", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/kerentanan-fase?plantId=Padi&phaseId=1&phaseId=2`
    );
    const body = (await response.json()) as {
      error: { details: Array<{ field: string }> | null };
    };

    assert.equal(response.status, 400);
    assert.equal(body.error.details?.[0]?.field, "phaseId");
  });
});
