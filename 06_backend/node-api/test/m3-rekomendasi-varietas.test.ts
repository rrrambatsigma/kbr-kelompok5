import assert from "node:assert/strict";
import test from "node:test";

import app from "../src/app.js";
import {
  buildEnvironmentExplanation,
  buildEnvironmentRules,
  buildVarietyImpact,
  buildVarietyReasons,
  riskDiseasesForGroup,
} from "../src/modules/m3-rekomendasi-varietas/explanations.js";
import {
  rankVarieties,
  resistanceStatus,
} from "../src/modules/m3-rekomendasi-varietas/ranking.js";
import { environmentGroupForCondition } from "../src/services/knowledge.service.js";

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

test("M3 memetakan kondisi lingkungan ke dimensi kuesioner", () => {
  assert.equal(
    environmentGroupForCondition("KondisiCurahHujanTinggi"),
    "curahHujan"
  );
  assert.equal(environmentGroupForCondition("KondisiSuhuHangat"), "suhu");
  assert.equal(environmentGroupForCondition("KondisiTanahNetral"), "tanah");
  assert.equal(
    environmentGroupForCondition("KondisiKelembapanUdaraTinggi"),
    "kelembapanUdara"
  );
  assert.equal(environmentGroupForCondition("KondisiCahayaSedang"), "cahaya");
  assert.equal(environmentGroupForCondition("KondisiMusimHujan"), null);
});

const rainCondition = {
  id: "KondisiCurahHujanTinggi",
  iri: "urn:condition-rain",
  label: "Curah hujan tinggi",
};

const blastRisk = {
  id: "PenyakitBlasPadi",
  iri: "urn:disease-blast",
  label: "Penyakit Blas Padi",
  conditions: [rainCondition],
};

test("M3 menautkan penyakit risiko ke kelompok lingkungan yang dipilih", () => {
  const matched = riskDiseasesForGroup([rainCondition], [blastRisk]);
  assert.deepEqual(
    matched.map((item) => item.id),
    ["PenyakitBlasPadi"]
  );

  const notMatched = riskDiseasesForGroup(
    [
      {
        id: "KondisiSuhuHangat",
        iri: "urn:condition-warm",
        label: "Suhu hangat",
      },
    ],
    [blastRisk]
  );
  assert.deepEqual(notMatched, []);
});

test("M3 menghitung dampak ketahanan varietas per penyakit risiko", () => {
  const impact = buildVarietyImpact(
    [blastRisk],
    [
      {
        label: "Tahan A",
        resistantTo: [blastRisk],
        susceptibleTo: [],
      },
      {
        label: "Rentan B",
        resistantTo: [],
        susceptibleTo: [blastRisk],
      },
      {
        label: "Belum C",
        resistantTo: [],
        susceptibleTo: [],
      },
    ]
  );

  assert.deepEqual(impact, {
    total: 3,
    resistant: 1,
    susceptible: 1,
    unknown: 1,
    resistantLabels: ["Tahan A"],
    susceptibleLabels: ["Rentan B"],
    unknownLabels: ["Belum C"],
  });
});

test("M3 menyusun penjelasan dan dasar aturan per bagian lingkungan", () => {
  const impact = buildVarietyImpact(
    [blastRisk],
    [
      {
        label: "Tahan A",
        resistantTo: [blastRisk],
        susceptibleTo: [],
      },
      {
        label: "Belum B",
        resistantTo: [],
        susceptibleTo: [],
      },
    ]
  );

  const explanation = buildEnvironmentExplanation({
    label: "Curah hujan",
    status: "sesuai",
    selected: [rainCondition],
    plantLabel: "Padi",
    riskDiseases: [blastRisk],
    varietyImpact: impact,
  });

  assert.match(explanation, /Curah hujan tinggi sesuai dengan kondisi tumbuh Padi/);
  assert.match(explanation, /Penyakit Blas Padi/);
  assert.match(explanation, /1 tahan, 0 rentan, dan 1 belum tercatat/);

  const unknownConditionExplanation = buildEnvironmentExplanation({
    label: "Intensitas cahaya",
    status: "tidak_tercatat",
    selected: [
      {
        id: "KondisiCahayaRendah",
        iri: "urn:condition-low-light",
        label: "Cahaya rendah",
      },
    ],
    plantLabel: "Padi",
    riskDiseases: [blastRisk],
    varietyImpact: impact,
  });
  assert.match(unknownConditionExplanation, /belum bisa dinilai/);
  assert.match(unknownConditionExplanation, /Penyakit Blas Padi/);

  assert.deepEqual(
    buildEnvironmentRules([blastRisk], impact).map((rule) => rule.id),
    ["RuleRisikoLingkungan", "RuleRekomendasiVarietasTahan"]
  );
});

test("M3 menyusun alasan rekomendasi varietas", () => {
  const reasons = buildVarietyReasons(
    {
      resistantTo: [blastRisk],
      susceptibleTo: [],
      characteristics: [
        {
          id: "umurPanen",
          label: "Umur panen",
          value: "Genjah",
          status: "recorded",
          source: "DOC002 · 84",
        },
      ],
      evidence: [
        {
          id: "BuktiVarietasPadi",
          iri: "urn:evidence-variety",
          quote: "Varietas ini genjah.",
          document: "DOC002",
          page: "84",
        },
      ],
    },
    [blastRisk]
  );

  assert.ok(
    reasons.some(
      (reason) =>
        reason.id === "tahan-PenyakitBlasPadi" && reason.tone === "positive"
    )
  );
  assert.ok(!reasons.some((reason) => reason.id === "karakteristik-agronomis"));
  assert.ok(!reasons.some((reason) => reason.id === "dukungan-sumber"));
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
