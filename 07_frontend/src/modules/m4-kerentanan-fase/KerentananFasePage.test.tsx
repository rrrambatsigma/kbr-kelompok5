import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listPlants } from "../../services/api/plants";
import { getPhaseVulnerability } from "./api";
import { KerentananFasePage } from "./KerentananFasePage";
import { KerentananFaseResultPage } from "./KerentananFaseResultPage";
import type {
  KerentananFaseResult,
  M4Disease,
  M4Phase,
} from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("./api", () => ({ getPhaseVulnerability: vi.fn() }));

const plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

function disease(
  id: string,
  label: string
): M4Disease {
  return {
    id,
    iri: `http://test.local/${id}`,
    label,
    description: null,
    severity: null,
    pathogens: [],
    symptoms: [],
  };
}

function phase(
  id: string,
  label: string,
  order: number,
  diseases: M4Disease[] = []
): M4Phase {
  return {
    id,
    iri: `http://test.local/${id}`,
    label,
    order,
    start: null,
    end: null,
    unit: null,
    description: null,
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
      disease("PenyakitHawarPelepahDaunPadi", "Penyakit Hawar Pelepah Daun"),
    ]),
    phase("FaseGeneratif", "Fase Generatif", 4),
    phase("FasePemasakan", "Fase Pemasakan", 5),
  ],
  selectedPhase: null,
  coverage: {
    totalDiseases: 5,
    diseasesWithPhase: 5,
    links: 10,
    sources: ["KURASI_PAKAR"],
    needsReview: true,
  },
  notes: [
    "Data fase tersedia untuk 5 dari 5 penyakit pada tanaman ini.",
    "Sebagian tautan fase masih berupa kurasi pakar dan perlu verifikasi sumber.",
  ],
};

describe("KerentananFasePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(getPhaseVulnerability).mockResolvedValue(result);
  });

  it("halaman input tidak menampilkan hasil dan tombol menunggu tanaman", async () => {
    render(
      <MemoryRouter initialEntries={["/kerentanan-fase"]}>
        <KerentananFasePage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("button", { name: /Lanjut ke fase/i })
    ).toBeDisabled();
    expect(screen.getAllByText(/Wajib/i).length).toBeGreaterThan(0);
    expect(vi.mocked(getPhaseVulnerability)).not.toHaveBeenCalled();
  });

  it("menampilkan penyakit pada fase di halaman hasil dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/kerentanan-fase/result?plantId=Padi&phaseId=FaseAnakan",
        ]}
      >
        <KerentananFaseResultPage />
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

  it("memilih fase otomatis dari tautan penyakit M5", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/kerentanan-fase/result?plantId=Padi&diseaseId=PenyakitHawarPelepahDaunPadi",
        ]}
      >
        <KerentananFaseResultPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Penyakit pada Fase Anakan")).toBeTruthy();
    expect(
      screen.getByText("Dari rekomendasi pengendalian")
    ).toBeTruthy();
  });

  it("mengganti fase saat kartu fase diklik", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/kerentanan-fase/result?plantId=Padi&phaseId=FaseAnakan",
        ]}
      >
        <KerentananFaseResultPage />
      </MemoryRouter>
    );

    const generatif = await screen.findByRole("button", {
      name: /Fase Generatif/,
    });
    fireEvent.click(generatif);

    expect(
      await screen.findByText(/Belum ada penyakit terverifikasi/)
    ).toBeTruthy();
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
