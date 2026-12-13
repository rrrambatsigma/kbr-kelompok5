import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listEnvironmentOptions } from "../../services/api/environment";
import { listPlants } from "../../services/api/plants";
import { listPractices } from "../../services/api/practices";
import { listVarieties } from "../../services/api/varieties";
import { getVarietyRecommendation } from "./api";
import { RekomendasiVarietasPage } from "./RekomendasiVarietasPage";
import { RekomendasiVarietasResultPage } from "./RekomendasiVarietasResultPage";
import type { RekomendasiVarietasResult } from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("../../services/api/varieties", () => ({ listVarieties: vi.fn() }));
vi.mock("../../services/api/practices", () => ({ listPractices: vi.fn() }));
vi.mock("../../services/api/environment", () => ({
  listEnvironmentOptions: vi.fn(),
}));
vi.mock("./api", () => ({ getVarietyRecommendation: vi.fn() }));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

const plantWithConditions = {
  ...plant,
  growthConditions: [
    {
      id: "KondisiCurahHujanTinggi",
      iri: "http://test.local/KondisiCurahHujanTinggi",
      label: "Curah hujan tinggi",
    },
    {
      id: "KondisiSuhuHangat",
      iri: "http://test.local/KondisiSuhuHangat",
      label: "Suhu hangat",
    },
  ],
};

const environmentOptions = [
  {
    key: "curahHujan",
    label: "Curah hujan",
    options: [
      {
        id: "KondisiCurahHujanRendah",
        iri: "http://test.local/KondisiCurahHujanRendah",
        label: "Curah hujan rendah",
      },
      {
        id: "KondisiCurahHujanTinggi",
        iri: "http://test.local/KondisiCurahHujanTinggi",
        label: "Curah hujan tinggi",
      },
    ],
  },
  {
    key: "suhu",
    label: "Suhu udara",
    options: [
      {
        id: "KondisiSuhuHangat",
        iri: "http://test.local/KondisiSuhuHangat",
        label: "Suhu hangat",
      },
    ],
  },
];

const result: RekomendasiVarietasResult = {
  plant: {
    id: plant.id,
    iri: plant.iri,
    label: plant.label,
    scientificName: plant.scientificName,
    growthConditions: [],
  },
  disease: null,
  context: {
    varietyId: "VarietasBondoyudo",
    varietyLabel: "Bondoyudo",
    conditions: [
      {
        id: "Suhu hangat",
        iri: "urn:condition",
        label: "Suhu hangat",
        range: {
          min: 23,
          max: 27,
          unit: "°C",
          label: "23–27 °C",
          sourceId: "SRC_EXT_058",
          locator: "Suhu",
        },
      },
    ],
    practices: [
      {
        id: "PemupukanBerimbang",
        iri: "urn:practice",
        label: "Pemupukan berimbang",
        frequency: "2–3 kali/musim",
      },
    ],
    recommendedPractices: [
      {
        id: "PraktikPemupukanBerimbang",
        iri: "urn:recommended-practice",
        label: "Pemupukan Berimbang",
      },
    ],
    note: "Varietas pembanding ditampilkan paling atas.",
  },
  environmentAssessment: [
    {
      key: "curahHujan",
      label: "Curah hujan",
      selected: [
        {
          id: "KondisiCurahHujanTinggi",
          iri: "urn:condition-rain",
          label: "Curah hujan tinggi",
          range: {
            min: 1000,
            max: 2000,
            unit: "mm",
            label: "1000–2000 mm",
            sourceId: "SRC_EXT_040",
            locator: "Climate requirement",
          },
        },
      ],
      suitable: [
        {
          id: "KondisiCurahHujanTinggi",
          iri: "urn:condition-rain",
          label: "Curah hujan tinggi",
        },
      ],
      status: "sesuai",
      riskDiseases: [
        {
          id: "PenyakitBlasPadi",
          iri: "urn:disease-blast",
          label: "Penyakit Blas Padi",
          conditions: [
            {
              id: "KondisiCurahHujanTinggi",
              iri: "urn:condition-rain",
              label: "Curah hujan tinggi",
            },
          ],
        },
      ],
      varietyImpact: {
        total: 1,
        resistant: 0,
        susceptible: 0,
        unknown: 1,
        resistantLabels: [],
        susceptibleLabels: [],
        unknownLabels: ["Bondoyudo"],
      },
      explanation:
        "Curah hujan tinggi sesuai dengan kondisi tumbuh Padi. Kondisi ini tertaut ke risiko Penyakit Blas Padi. Dari 1 varietas Padi, 0 tahan, 0 rentan, dan 1 belum tercatat.",
      rules: [{ id: "RuleRisikoLingkungan", label: "Risiko lingkungan" }],
    },
  ],
  environmentRisk: [
    {
      id: "PenyakitBlasPadi",
      iri: "urn:disease-blast",
      label: "Penyakit Blas Padi",
      conditions: [
        {
          id: "KondisiCurahHujanTinggi",
          iri: "urn:condition-rain",
          label: "Curah hujan tinggi",
        },
      ],
    },
  ],
  varieties: [
    {
      id: "VarietasBondoyudo",
      iri: "http://test.local/VarietasBondoyudo",
      label: "Bondoyudo",
      resistance: "tidak_tercatat",
      resistantTo: [],
      susceptibleTo: [],
      comment: "Varietas tanaman yang disebut pada sumber.",
      evidence: [
        {
          id: "BuktiVarietasPadi",
          iri: "http://test.local/BuktiVarietasPadi",
          quote: "Bondoyudo memiliki umur genjah dan hasil tinggi.",
          document: "DOC002",
          page: "84",
        },
      ],
      characteristics: [
        {
          id: "ketahananPenyakit",
          label: "Ketahanan penyakit",
          value: "Belum tercatat",
          status: "not_recorded",
          source: null,
        },
        {
          id: "umurPanen",
          label: "Umur panen",
          value: "Genjah",
          status: "recorded",
          source: "DOC002 · 84",
        },
        {
          id: "potensiHasil",
          label: "Potensi hasil",
          value: "Tinggi",
          status: "recorded",
          source: "DOC002 · 84",
        },
        {
          id: "tinggiTanaman",
          label: "Tinggi tanaman",
          value: "Belum tercatat",
          status: "not_recorded",
          source: null,
        },
      ],
      recommendationScore: 0.8,
      recommendationReasons: [
        {
          id: "belum-tercatat-PenyakitBlasPadi",
          label: "Ketahanan belum tercatat",
          detail: "Belum ada data ketahanan terhadap Penyakit Blas Padi.",
          tone: "neutral",
        },
        {
          id: "karakteristik-agronomis",
          label: "Karakteristik agronomis",
          detail: "2 karakteristik tercatat: Umur panen dan Potensi hasil.",
          tone: "positive",
        },
        {
          id: "dukungan-sumber",
          label: "Dukungan sumber",
          detail: "1 bukti sumber tercatat.",
          tone: "positive",
        },
      ],
    },
  ],
  coverage: {
    riskDiseases: 1,
    diseasesWithData: 0,
    missingDiseases: ["Penyakit Blas Padi"],
  },
  summary: {
    total: 1,
    resistant: 0,
    susceptible: 0,
    notRecorded: 1,
    withEvidence: 1,
    withCharacteristics: 1,
    hasResistantData: false,
  },
  notes: ["Data karakteristik masih terbatas."],
};

describe("RekomendasiVarietasPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(listVarieties).mockResolvedValue([]);
    vi.mocked(listPractices).mockResolvedValue([]);
    vi.mocked(listEnvironmentOptions).mockResolvedValue(environmentOptions);
    vi.mocked(getVarietyRecommendation).mockResolvedValue(result);
  });

  it("halaman input tidak memanggil endpoint hasil dan tombol menunggu tanaman", async () => {
    render(
      <MemoryRouter initialEntries={["/rekomendasi-varietas"]}>
        <RekomendasiVarietasPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("button", { name: /Lanjut ke lingkungan/i })
    ).toBeDisabled();
    expect(screen.getAllByText(/Wajib/i).length).toBeGreaterThan(0);
    expect(vi.mocked(getVarietyRecommendation)).not.toHaveBeenCalled();
  });

  it("menampilkan kuesioner lingkungan dan praktik dari data tanaman terpilih", async () => {
    vi.mocked(listPlants).mockResolvedValue([plantWithConditions]);
    vi.mocked(listPractices).mockResolvedValue([
      {
        id: "PraktikPemupukanBerimbang",
        iri: "http://test.local/PraktikPemupukanBerimbang",
        label: "Pemupukan Berimbang",
        definition: "Pemupukan tepat jenis, dosis, waktu, dan cara.",
        isInput: false,
      },
      {
        id: "PupukUrea",
        iri: "http://test.local/PupukUrea",
        label: "Pupuk Urea",
        definition: "Jenis pupuk yang diaplikasikan.",
        isInput: true,
      },
    ]);

    const environment = render(
      <MemoryRouter
        initialEntries={["/rekomendasi-varietas?plantId=Padi"]}
      >
        <RekomendasiVarietasPage />
      </MemoryRouter>
    );

    expect(await environment.findByText("Curah hujan")).toBeTruthy();
    expect(
      (await environment.findAllByText("Curah hujan tinggi")).length
    ).toBeGreaterThan(0);
    expect(environment.queryByText("Suhu hangat")).toBeTruthy();
    environment.unmount();

    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-varietas?plantId=Padi&conditionIds=KondisiCurahHujanTinggi",
        ]}
      >
        <RekomendasiVarietasPage />
      </MemoryRouter>
    );

    expect(
      (await screen.findAllByText(/Apakah Anda menerapkan Pemupukan Berimbang/i))
        .length
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("Pemupukan tepat jenis, dosis, waktu, dan cara.")
    ).toBeTruthy();
    expect(screen.queryByText(/Pupuk Urea/)).toBeNull();
    expect(vi.mocked(listPractices)).toHaveBeenCalledWith("Padi");
  });

  it("menampilkan rekomendasi dan karakteristik dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-varietas/result?plantId=Padi&varietyId=VarietasBondoyudo",
        ]}
      >
        <RekomendasiVarietasResultPage />
      </MemoryRouter>
    );

    expect((await screen.findAllByText("Bondoyudo")).length).toBeGreaterThan(0);
    expect(screen.getByText("Rekomendasi varietas")).toBeTruthy();
    expect(screen.getByText("Ringkasan input")).toBeTruthy();
    expect(
      screen.getByText((content) => content.includes("23–27 °C"))
    ).toBeTruthy();
    expect(
      screen.getAllByText((content) => content.includes("2–3 kali/musim"))
        .length
    ).toBeGreaterThan(0);
    expect(screen.getByText("Kesesuaian lingkungan")).toBeTruthy();
    expect(screen.getByText("Penyakit risiko lingkungan")).toBeTruthy();
    expect(screen.getAllByText("Penyakit Blas Padi").length).toBeGreaterThan(0);
    expect(screen.getByText(/Curah hujan tinggi sesuai/)).toBeTruthy();
    expect(screen.getByText(/Dasar: Risiko lingkungan/)).toBeTruthy();
    expect(
      screen.getByText(/Data ketahanan tersedia untuk 0 dari 1 penyakit risiko/)
    ).toBeTruthy();
    expect(screen.getByText("Mengapa direkomendasikan")).toBeTruthy();
    expect(
      screen.getByText(/Belum ada data ketahanan terhadap Penyakit Blas Padi/)
    ).toBeTruthy();
    expect(screen.getByText("Detail & sumber")).toBeTruthy();
    expect(screen.getByText("Praktik anjuran tanaman")).toBeTruthy();
    expect(screen.getAllByText("Umur panen").length).toBeGreaterThan(0);
    expect(screen.getByText("Genjah")).toBeTruthy();
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });
});
