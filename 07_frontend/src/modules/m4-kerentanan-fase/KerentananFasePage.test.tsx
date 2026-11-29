import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import { getPhaseVulnerability } from "./api";
import { KerentananFasePage } from "./KerentananFasePage";
import type { KerentananFaseResult, M4Phase } from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("../../services/api/varieties", () => ({ listVarieties: vi.fn() }));
vi.mock("./api", () => ({ getPhaseVulnerability: vi.fn() }));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

function phase(
  id: string,
  label: string,
  order: number,
  diseases: Array<{ id: string; iri: string; label: string }> = []
): M4Phase {
  return {
    id,
    iri: `http://test.local/${id}`,
    label,
    order,
    diseaseCount: diseases.length,
    diseases,
  };
}

const result: KerentananFaseResult = {
  plant: {
    id: plant.id,
    iri: plant.iri,
    label: plant.label,
    scientificName: plant.scientificName,
  },
  context: {
    varietyId: null,
    varietyLabel: null,
    note: null,
  },
  phases: [
    phase("FasePembibitan", "Fase Pembibitan", 1),
    phase("FaseVegetatif", "Fase Vegetatif", 2),
    phase("FaseAnakan", "Fase Anakan", 3, [
      {
        id: "PenyakitHawarPelepahDaunPadi",
        iri: "http://test.local/PenyakitHawarPelepahDaunPadi",
        label: "Penyakit Hawar Pelepah Daun",
      },
    ]),
    phase("FaseGeneratif", "Fase Generatif", 4),
    phase("FasePemasakan", "Fase Pemasakan", 5),
    phase("FasePanen", "Fase Panen", 6),
  ],
  selectedPhase: null,
  notes: [
    "Data fase baru tersedia untuk 11 dari 53 penyakit.",
    "Relasi fase bersifat level tanaman; belum ada relasi varietas × fase.",
  ],
};

describe("KerentananFasePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(listVarieties).mockResolvedValue([]);
    vi.mocked(getPhaseVulnerability).mockResolvedValue(result);
  });

  it("menampilkan penyakit pada fase dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/kerentanan-fase?plantId=Padi&phaseId=FaseAnakan",
        ]}
      >
        <KerentananFasePage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Penyakit pada Fase Anakan")).toBeTruthy();
    expect(
      screen.getAllByText("Penyakit Hawar Pelepah Daun").length
    ).toBeGreaterThan(0);
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });

  it("menampilkan pesan jika fase pada tautan tidak ditemukan", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/kerentanan-fase?plantId=Padi&phaseId=TidakAda",
        ]}
      >
        <KerentananFasePage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Fase pada tautan tidak ditemukan/)
    ).toBeTruthy();
  });
});
