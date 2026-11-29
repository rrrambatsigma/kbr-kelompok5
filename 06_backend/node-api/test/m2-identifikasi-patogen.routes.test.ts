import assert from "node:assert/strict";
import test from "node:test";

import app from "../src/app.js";
import { pickTaxon } from "../src/modules/m2-identifikasi-patogen/service.js";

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

test("M2 memilih tipe patogen PTP dan mengabaikan URI eksternal", () => {
  assert.equal(
    pickTaxon([
      "Fungal_Pathogen",
      "Jamur",
      "https://gwsp.cs.ksu.edu/disease-management/pathogen/Fungal_Pathogen",
    ]),
    "Jamur"
  );
  assert.equal(pickTaxon(["Bacterial_Pathogen", "Bakteri"]), "Bakteri");
  assert.equal(pickTaxon(["Fungal_Pathogen"]), null);
  assert.equal(pickTaxon([]), null);
});

test("M2 menolak request tanpa diseaseId", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/identifikasi-patogen`
    );
    const body = (await response.json()) as {
      success: boolean;
      error: { code: string; details: Array<{ field: string }> | null };
    };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "INVALID_REQUEST");
    assert.equal(body.error.details?.[0]?.field, "diseaseId");
  });
});

test("M2 menolak diseaseId kosong", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/identifikasi-patogen?diseaseId=%20`
    );
    const body = (await response.json()) as {
      error: { code: string };
    };

    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_REQUEST");
  });
});
