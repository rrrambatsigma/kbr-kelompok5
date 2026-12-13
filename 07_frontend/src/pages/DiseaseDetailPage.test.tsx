import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DiseaseDetailPage } from "./DiseaseDetailPage";
import type { PathogenIdentification } from "../modules/m2-identifikasi-patogen/types";
import {
  getDisease,
  getDiseaseReasoning,
  getDiseaseRecommendations,
} from "../services/api/diseases";
import { getDiseasePathogenInfo } from "../services/api/pathogens";
import type {
  DiseaseDetail,
  DiseaseReasoningFacts,
  DiseaseRecommendations,
} from "../types/api";

vi.mock("../services/api/diseases", () => ({
  getDisease: vi.fn(),
  getDiseaseReasoning: vi.fn(),
  getDiseaseRecommendations: vi.fn(),
}));
vi.mock("../services/api/pathogens", () => ({
  getDiseasePathogenInfo: vi.fn(),
}));

const detail: DiseaseDetail = {
  id: "PenyakitBlasPadi",
  iri: "http://test.local/PenyakitBlasPadi",
  label: "Penyakit Blas",
  plantId: "Padi",
  plantLabel: "Padi",
  symptomCount: 1,
  description: "Deskripsi blas.",
  severity: "Kehilangan hasil.",
  symptoms: [
    {
      id: "GejalaBlasBercakDaun",
      iri: "http://test.local/GejalaBlasBercakDaun",
      label: "Bercak daun",
      partId: "Daun",
      partLabel: "Daun",
      code: "BercakDaun",
      definition: "Bercak atau noda berwarna berbeda pada daun.",
      isGeneric: false,
    },
  ],
  controls: [],
  pathogens: [
    {
      id: "MagnaportheGrisea",
      iri: "http://test.local/MagnaportheGrisea",
      label: "Magnaporthe grisea",
      scientificName: "Magnaporthe grisea",
    },
  ],
  parts: [],
  phases: [],
  riskFactors: [],
  plantGrowthConditions: [],
};

const reasoning: DiseaseReasoningFacts = {
  diseaseId: "PenyakitBlasPadi",
  source: "fuseki",
  categories: [],
  parts: [],
};

const recommendations: DiseaseRecommendations = {
  diseaseId: "PenyakitBlasPadi",
  source: "SWRL",
  available: false,
  diagnosisId: null,
  diagnosisLabel: null,
  controls: [],
  varieties: [],
  relatedDiseases: [],
};

const pathogenInfo: PathogenIdentification = {
  disease: {
    id: "PenyakitBlasPadi",
    iri: "http://test.local/PenyakitBlasPadi",
    label: "Penyakit Blas",
    englishName: null,
    description: "Deskripsi blas.",
    severity: null,
    plant: {
      id: "Padi",
      iri: "http://test.local/Padi",
      label: "Padi",
      scientificName: "Oryza sativa",
    },
  },
  context: {
    plantId: "Padi",
    varietyId: null,
    varietyLabel: null,
    note: null,
  },
  pathogens: [
    {
      id: "MagnaportheGrisea",
      iri: "http://test.local/MagnaportheGrisea",
      label: "Magnaporthe grisea",
      scientificName: "Magnaporthe grisea",
      taxon: "Jamur",
      description: null,
      commonNames: [],
      taxonomy: {
        kingdom: null,
        phylum: null,
        class: null,
        order: null,
        family: null,
        genus: null,
      },
      hostPlants: [],
      evidence: [],
      relatedDiseases: [
        {
          id: "PenyakitHawarPelepahDaunPadi",
          iri: "http://test.local/PenyakitHawarPelepahDaunPadi",
          label: "Penyakit Hawar Pelepah Daun",
        },
      ],
    },
  ],
  hostPlants: [
    {
      id: "Padi",
      iri: "http://test.local/Padi",
      label: "Padi",
      scientificName: "Oryza sativa",
    },
  ],
  symptoms: [],
  references: [
    {
      id: "BukuDOC002",
      iri: "http://test.local/BukuDOC002",
      label: "Penyakit Tanaman dan Pengendaliannya",
      title: "Penyakit Tanaman dan Pengendaliannya",
      year: "2021",
      url: null,
      author: null,
    },
  ],
  meta: {
    pathogenCount: 1,
    symptomCount: 1,
    referenceCount: 1,
  },
};

describe("DiseaseDetailPage (Eksplorasi Penyakit)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getDisease).mockResolvedValue(detail);
    vi.mocked(getDiseaseReasoning).mockResolvedValue(reasoning);
    vi.mocked(getDiseaseRecommendations).mockResolvedValue(recommendations);
    vi.mocked(getDiseasePathogenInfo).mockResolvedValue(pathogenInfo);
  });

  it("menampilkan patogen, tipe, penyakit terkait, dan referensi", async () => {
    render(
      <MemoryRouter initialEntries={["/knowledge-base/PenyakitBlasPadi"]}>
        <Routes>
          <Route path="/knowledge-base/:id" element={<DiseaseDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Magnaporthe grisea")).toBeTruthy();
    expect(screen.getAllByText("Jamur").length).toBeGreaterThan(0);
    expect(screen.getByText("Penyakit Hawar Pelepah Daun")).toBeTruthy();
    expect(
      screen.getByText("Bercak atau noda berwarna berbeda pada daun.")
    ).toBeTruthy();
    expect(
      screen.getByText("Penyakit Tanaman dan Pengendaliannya")
    ).toBeTruthy();
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });
});
