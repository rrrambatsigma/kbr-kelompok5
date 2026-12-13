import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import { getPathogenIdentification } from "./api";
import { IdentifikasiPatogenPage } from "./IdentifikasiPatogenPage";
import { IdentifikasiPatogenResultPage } from "./IdentifikasiPatogenResultPage";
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
      relatedDiseases: [],
      evidence: [],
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
      definition: "Bercak atau noda berwarna berbeda pada daun.",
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

  it("halaman input tidak memanggil endpoint hasil dan tombol menunggu penyakit", async () => {
    render(
      <MemoryRouter initialEntries={["/identifikasi-patogen"]}>
        <IdentifikasiPatogenPage />
      </MemoryRouter>
    );

    const toDisease = await screen.findByRole("button", {
      name: /Lanjut ke penyakit/i,
    });
    expect(toDisease).not.toBeDisabled();
    expect(screen.getAllByText(/Wajib/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Opsional/i).length).toBeGreaterThan(0);

    fireEvent.click(toDisease);
    expect(
      await screen.findByRole("button", { name: /Lanjut ke konfirmasi/i })
    ).toBeDisabled();
    expect(vi.mocked(getPathogenIdentification)).not.toHaveBeenCalled();
  });

  it("menampilkan patogen di halaman hasil dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/identifikasi-patogen/result?diseaseId=PenyakitBlasPadi",
        ]}
      >
        <IdentifikasiPatogenResultPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Magnaporthe grisea")).toBeTruthy();
    expect(screen.getByText("3 patogen")).toBeTruthy();
    expect(
      screen.getByText("Bercak atau noda berwarna berbeda pada daun.")
    ).toBeTruthy();
    expect(screen.queryByText("Rekomendasi varietas")).toBeNull();
    const controlLink = screen.getByRole("link", { name: "Pengendalian" });
    expect(controlLink.getAttribute("href")).toContain(
      "diseaseId=PenyakitBlasPadi"
    );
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
