import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listConditions } from "../../services/api/conditions";
import { listPlants } from "../../services/api/plants";
import { listPractices } from "../../services/api/practices";
import { listVarieties } from "../../services/api/varieties";
import { getVarietyRecommendation } from "./api";
import { RekomendasiVarietasPage } from "./RekomendasiVarietasPage";
import { RekomendasiVarietasResultPage } from "./RekomendasiVarietasResultPage";
import type { RekomendasiVarietasResult } from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("../../services/api/varieties", () => ({ listVarieties: vi.fn() }));
vi.mock("../../services/api/conditions", () => ({ listConditions: vi.fn() }));
vi.mock("../../services/api/practices", () => ({ listPractices: vi.fn() }));
vi.mock("./api", () => ({ getVarietyRecommendation: vi.fn() }));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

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
    conditions: [{ id: "Suhu hangat", iri: "urn:condition", label: "Suhu hangat" }],
    practices: [{ id: "PemupukanBerimbang", iri: "urn:practice", label: "Pemupukan berimbang" }],
    note: "Varietas pembanding ditampilkan paling atas.",
  },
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
        {
          id: "lingkungan",
          label: "Kesesuaian lingkungan",
          value: "Suhu hangat",
          status: "recorded",
          source: null,
        },
        {
          id: "teknikBudidaya",
          label: "Teknik budidaya",
          value: "Pemupukan berimbang",
          status: "recorded",
          source: null,
        },
      ],
      environment: [
        { id: "Suhu hangat", label: "Suhu hangat", matched: true },
      ],
      practices: [
        { id: "PemupukanBerimbang", label: "Pemupukan berimbang", matched: true },
      ],
      recommendationScore: 0.8,
    },
  ],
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
    vi.mocked(listConditions).mockResolvedValue([]);
    vi.mocked(listPractices).mockResolvedValue([]);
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
    expect(screen.getAllByText("Umur panen").length).toBeGreaterThan(0);
    expect(screen.getByText("Genjah")).toBeTruthy();
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });
});
