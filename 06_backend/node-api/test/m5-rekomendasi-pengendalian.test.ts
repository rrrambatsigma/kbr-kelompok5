import assert from "node:assert/strict";
import test from "node:test";

import app from "../src/app.js";
import {
  controlTypeLabel,
  controlTypeOrder,
} from "../src/modules/m5-rekomendasi-pengendalian/control-types.js";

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

test("M5 memetakan tipe pengendalian", () => {
  assert.equal(controlTypeLabel("PengendalianKulturTeknis"), "Kultur teknis");
  assert.equal(controlTypeLabel("PengendalianBiologis"), "Biologis");
  assert.equal(controlTypeLabel("TidakDikenal"), "Lainnya");
  assert.ok(
    controlTypeOrder("PengendalianKulturTeknis") <
      controlTypeOrder("PengendalianBiologis")
  );
});

test("M5 menolak request tanpa diseaseId", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/rekomendasi-pengendalian`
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

test("M5 menolak diseaseId kosong", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/rekomendasi-pengendalian?diseaseId=%20`
    );
    const body = (await response.json()) as { error: { code: string } };

    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_REQUEST");
  });
});

test("M5 menolak plantId yang bukan string", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/modules/rekomendasi-pengendalian?diseaseId=PenyakitBlasPadi&plantId=1&plantId=2`
    );
    const body = (await response.json()) as {
      error: { details: Array<{ field: string }> | null };
    };

    assert.equal(response.status, 400);
    assert.equal(body.error.details?.[0]?.field, "plantId");
  });
});
