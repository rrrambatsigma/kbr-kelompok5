import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import { getVarietyRecommendation } from "./api";
import { RekomendasiVarietasPage } from "./RekomendasiVarietasPage";
import type { RekomendasiVarietasResult } from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("../../services/api/diseases", () => ({ listDiseases: vi.fn() }));
vi.mock("../../services/api/varieties", () => ({ listVarieties: vi.fn() }));
vi.mock("./api", () => ({ getVarietyRecommendation: vi.fn() }));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [
    {
      id: "KondisiCurahHujanTinggi",
      iri: "http://test.local/KondisiCurahHujanTinggi",
      label: "Curah hujan tinggi",
    },
  ],
};

const disease = {
  id: "PenyakitTungroPadi",
  iri: "http://test.local/PenyakitTungroPadi",
  label: "Penyakit Tungro",
  plantId: "Padi",
  plantLabel: "Padi",
  symptomCount: 4,
  description: "Deskripsi tungro.",
  severity: null,
};

const result: RekomendasiVarietasResult = {
  plant: {
    id: plant.id,
    iri: plant.iri,
    label: plant.label,
    scientificName: plant.scientificName,
    growthConditions: plant.growthConditions,
  },
  disease: {
    id: disease.id,
    iri: disease.iri,
    label: disease.label,
  },
  context: {
    varietyId: null,
    varietyLabel: null,
    note: null,
  },
  varieties: [
    {
      id: "VarietasBondoyudo",
      iri: "http://test.local/VarietasBondoyudo",
      label: "Bondoyudo",
      resistance: "tahan",
      resistantTo: [{ id: disease.id, iri: disease.iri, label: disease.label }],
      susceptibleTo: [],
      comment: "Varietas tanaman yang disebut pada sumber.",
      evidence: [
        {
          id: "BuktiVarietasPadi",
          iri: "http://test.local/BuktiVarietasPadi",
          quote: "Varietas tahan Tungro.",
          document: "DOC002",
          page: "84",
        },
      ],
    },
  ],
  summary: {
    total: 1,
    resistant: 1,
    susceptible: 0,
    notRecorded: 0,
    withEvidence: 1,
    hasResistantData: true,
  },
  notes: [
    "Karakteristik varietas, kondisi lingkungan, dan teknik budidaya belum tersedia di ontology.",
  ],
};

describe("RekomendasiVarietasPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(listDiseases).mockResolvedValue([disease]);
    vi.mocked(listVarieties).mockResolvedValue([]);
    vi.mocked(getVarietyRecommendation).mockResolvedValue(result);
  });

  it("menampilkan varietas tahan dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-varietas?plantId=Padi&diseaseId=PenyakitTungroPadi",
        ]}
      >
        <RekomendasiVarietasPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Bondoyudo")).toBeTruthy();
    expect(screen.getByText("Varietas tahan")).toBeTruthy();
    expect(screen.getByText("1 varietas tahan")).toBeTruthy();
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });

  it("menampilkan pesan jika penyakit pada tautan tidak ditemukan", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-varietas?plantId=Padi&diseaseId=TidakAda",
        ]}
      >
        <RekomendasiVarietasPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Penyakit pada tautan tidak ditemukan/)
    ).toBeTruthy();
    expect(vi.mocked(getVarietyRecommendation)).not.toHaveBeenCalled();
  });
});
