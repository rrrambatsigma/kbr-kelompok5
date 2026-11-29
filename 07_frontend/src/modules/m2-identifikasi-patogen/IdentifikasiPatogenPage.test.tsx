import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import { getPathogenIdentification } from "./api";
import { IdentifikasiPatogenPage } from "./IdentifikasiPatogenPage";
import type { PathogenIdentification } from "./types";

vi.mock("../../services/api/plants", () => ({
  listPlants: vi.fn(),
}));
vi.mock("../../services/api/diseases", () => ({
  listDiseases: vi.fn(),
}));
vi.mock("../../services/api/varieties", () => ({
  listVarieties: vi.fn(),
}));
vi.mock("./api", () => ({
  getPathogenIdentification: vi.fn(),
}));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

const disease = {
  id: "PenyakitBlasPadi",
  iri: "http://test.local/PenyakitBlasPadi",
  label: "Penyakit Blas",
  plantId: "Padi",
  plantLabel: "Padi",
  symptomCount: 3,
  description: "Deskripsi blas.",
  severity: "Kehilangan hasil.",
};

const result: PathogenIdentification = {
  disease: {
    id: disease.id,
    iri: disease.iri,
    label: disease.label,
    englishName: null,
    description: disease.description,
    severity: disease.severity,
    plant: {
      id: plant.id,
      iri: plant.iri,
      label: plant.label,
      scientificName: plant.scientificName,
    },
  },
  context: {
    plantId: null,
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
      relatedDiseases: [],
    },
  ],
  hostPlants: [
    {
      id: plant.id,
      iri: plant.iri,
      label: plant.label,
      scientificName: plant.scientificName,
    },
  ],
  symptoms: [
    {
      id: "GejalaBlasBercakDaun",
      iri: "http://test.local/GejalaBlasBercakDaun",
      label: "Bercak daun",
      partId: "Daun",
      partLabel: "Daun",
      code: "BercakDaun",
      canonicalId: "BercakDaun",
      canonicalLabel: "Bercak daun",
    },
  ],
  references: [
    {
      id: "BukuDOC002",
      iri: "http://test.local/BukuDOC002",
      label: "Penyakit Tanaman",
      title: "Penyakit Tanaman",
      year: "2021",
      url: null,
      author: null,
    },
  ],
  meta: {
    pathogenCount: 3,
    symptomCount: 1,
    referenceCount: 1,
  },
};

describe("IdentifikasiPatogenPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(listDiseases).mockResolvedValue([disease]);
    vi.mocked(listVarieties).mockResolvedValue([]);
    vi.mocked(getPathogenIdentification).mockResolvedValue(result);
  });

  it("menampilkan patogen dari deep link dan tidak memakai input teks data", async () => {
    render(
      <MemoryRouter
        initialEntries={["/identifikasi-patogen?diseaseId=PenyakitBlasPadi"]}
      >
        <IdentifikasiPatogenPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Magnaporthe grisea")).toBeTruthy();
    expect(screen.getByText("3 patogen")).toBeTruthy();
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });

  it("menampilkan pesan jika diseaseId pada tautan tidak ditemukan", async () => {
    render(
      <MemoryRouter
        initialEntries={["/identifikasi-patogen?diseaseId=TidakAda"]}
      >
        <IdentifikasiPatogenPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Penyakit pada tautan tidak ditemukan/)
    ).toBeTruthy();
    expect(vi.mocked(getPathogenIdentification)).not.toHaveBeenCalled();
  });
});
