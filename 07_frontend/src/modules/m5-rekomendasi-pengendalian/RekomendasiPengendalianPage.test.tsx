import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import { getControlRecommendation } from "./api";
import { RekomendasiPengendalianPage } from "./RekomendasiPengendalianPage";
import { RekomendasiPengendalianResultPage } from "./RekomendasiPengendalianResultPage";
import type { RekomendasiPengendalianResult } from "./types";

vi.mock("../../services/api/plants", () => ({ listPlants: vi.fn() }));
vi.mock("../../services/api/diseases", () => ({ listDiseases: vi.fn() }));
vi.mock("./api", () => ({ getControlRecommendation: vi.fn() }));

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
  severity: null,
};

const control = (id: string, label: string, typeId: string, typeLabel: string) => ({
  id,
  iri: `http://test.local/${id}`,
  label,
  description: `Deskripsi ${label}.`,
  types: [{ id: typeId, label: typeLabel, order: 1 }],
  evidence: [
    {
      id: `Bukti${id}`,
      iri: `http://test.local/Bukti${id}`,
      quote: `Kutipan ${label}.`,
      document: "DOC002",
      page: "10",
    },
  ],
});

const result: RekomendasiPengendalianResult = {
  disease: {
    id: disease.id,
    iri: disease.iri,
    label: disease.label,
  },
  plant: {
    id: plant.id,
    iri: plant.iri,
    label: plant.label,
    scientificName: plant.scientificName,
  },
  controls: [
    control(
      "PenggunaanFungisida",
      "Penggunaan fungisida",
      "PengendalianKimiawi",
      "Kimiawi"
    ),
    control(
      "SanitasiLahan",
      "Sanitasi lahan",
      "PengendalianKulturTeknis",
      "Kultur teknis"
    ),
  ],
  generalControls: [],
  summary: {
    total: 2,
    withDescription: 2,
    withEvidence: 2,
    generalCount: 0,
    fallbackUsed: false,
  },
  notes: [],
};

const fallbackDisease = {
  ...disease,
  id: "SuperelongasiUbiKayu",
  iri: "http://test.local/SuperelongasiUbiKayu",
  label: "Superelongasi",
  plantId: "UbiKayu",
  plantLabel: "Ubi kayu",
};

const fallbackResult: RekomendasiPengendalianResult = {
  disease: {
    id: fallbackDisease.id,
    iri: fallbackDisease.iri,
    label: fallbackDisease.label,
  },
  plant: {
    id: "UbiKayu",
    iri: "http://test.local/UbiKayu",
    label: "Ubi kayu",
    scientificName: null,
  },
  controls: [],
  generalControls: [
    control(
      "KarantinaTanaman",
      "Karantina tanaman",
      "PengendalianKulturTeknis",
      "Kultur teknis"
    ),
  ],
  summary: {
    total: 0,
    withDescription: 0,
    withEvidence: 0,
    generalCount: 1,
    fallbackUsed: true,
  },
  notes: [
    "Belum ada pengendalian spesifik; ditampilkan pengendalian umum tanaman.",
  ],
};

describe("RekomendasiPengendalianPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listPlants).mockResolvedValue([plant]);
    vi.mocked(listDiseases).mockResolvedValue([disease]);
    vi.mocked(getControlRecommendation).mockResolvedValue(result);
  });

  it("halaman input tidak memanggil endpoint hasil dan tombol menunggu penyakit", async () => {
    render(
      <MemoryRouter initialEntries={["/rekomendasi-pengendalian"]}>
        <RekomendasiPengendalianPage />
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
    expect(vi.mocked(getControlRecommendation)).not.toHaveBeenCalled();
  });

  it("menampilkan pengendalian di halaman hasil dari deep link", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-pengendalian/result?diseaseId=PenyakitBlasPadi",
        ]}
      >
        <RekomendasiPengendalianResultPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Penggunaan fungisida")).toBeTruthy();
    expect(screen.getAllByText("Kimiawi").length).toBeGreaterThan(0);
    expect(screen.getByText("2 aksi spesifik")).toBeTruthy();
    expect(screen.queryByText("Rekomendasi varietas")).toBeNull();
    expect(screen.queryByText("Diagnosis dengan gejala")).toBeNull();
    const phaseLink = screen.getByRole("link", {
      name: /Kerentanan fase & penyakit/i,
    });
    expect(phaseLink.getAttribute("href")).toContain(
      "diseaseId=PenyakitBlasPadi"
    );
    expect(phaseLink.getAttribute("href")).toContain("plantId=Padi");
    expect(document.querySelectorAll('input[type="text"], textarea')).toHaveLength(
      0
    );
  });

  it("menampilkan fallback pengendalian umum", async () => {
    vi.mocked(listDiseases).mockResolvedValue([fallbackDisease]);
    vi.mocked(getControlRecommendation).mockResolvedValue(fallbackResult);

    render(
      <MemoryRouter
        initialEntries={[
          "/rekomendasi-pengendalian/result?diseaseId=SuperelongasiUbiKayu",
        ]}
      >
        <RekomendasiPengendalianResultPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Karantina tanaman")).toBeTruthy();
    expect(
      screen.getAllByText(/Belum ada pengendalian spesifik/).length
    ).toBeGreaterThan(0);
    expect(screen.getByText("Pengendalian umum tanaman")).toBeTruthy();
  });
});
