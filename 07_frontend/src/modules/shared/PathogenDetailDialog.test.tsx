import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { PathogenCard, type PathogenCardData } from "./PathogenCard";
import { PathogenDetailDialog } from "./PathogenDetailDialog";

const pathogen: PathogenCardData = {
  id: "CercosporaKikuchii",
  label: "Cercospora kikuchii",
  scientificName: "Cercospora kikuchii",
  taxon: "Jamur",
  description: "Jamur penyebab bercak biji ungu pada kedelai.",
  commonNames: ["purple seed stain of soybean"],
  taxonomy: {
    kingdom: "Fungi",
    phylum: "Ascomycota",
    class: "Dothideomycetes",
    order: "Mycosphaerellales",
    family: "Mycosphaerellaceae",
    genus: "Cercospora",
  },
  hostPlants: [{ id: "Kedelai", iri: "http://test.local/Kedelai", label: "Kedelai" }],
  relatedDiseases: [
    {
      id: "PenyakitBercakBijiUnguKedelai",
      iri: "http://test.local/PenyakitBercakBijiUnguKedelai",
      label: "Penyakit Bercak Biji Ungu",
    },
  ],
  evidence: [
    {
      id: "BuktiDetailPatogenCercosporaKikuchii",
      claim: "Detail patogen Cercospora kikuchii (taksonomi)",
      quote: "Kingdom Fungi; Phylum Ascomycota.",
      document: "SRC_EXT_060",
      page: null,
      locator: "Overview",
      sourceTitle: "Cercospora kikuchii (CERCKI)",
      sourceUrl: "https://gd.eppo.int/taxon/CERCKI",
      sourceYear: "2026",
      sourceAuthor: "EPPO",
    },
  ],
};

function Harness() {
  const [selected, setSelected] = useState<PathogenCardData | null>(null);
  return (
    <>
      <PathogenCard pathogen={pathogen} onOpen={setSelected} />
      <PathogenDetailDialog
        pathogen={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}

describe("PathogenCard dan PathogenDetailDialog", () => {
  it("membuka dialog saat seluruh kartu diklik", () => {
    render(<Harness />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Lihat detail patogen Cercospora kikuchii",
      })
    );

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Deskripsi")).toBeTruthy();
    expect(screen.getByText("Taksonomi")).toBeTruthy();
    expect(screen.getByText("Tanaman inang")).toBeTruthy();
    expect(screen.getByText("Sumber dan kutipan")).toBeTruthy();
    expect(screen.getByText("purple seed stain of soybean")).toBeTruthy();
    expect(screen.getByText("Kingdom Fungi; Phylum Ascomycota.")).toBeTruthy();
  });

  it("membuka dialog dengan keyboard dan menutup dengan Escape", () => {
    render(<Harness />);
    const card = screen.getByRole("button", {
      name: "Lihat detail patogen Cercospora kikuchii",
    });

    fireEvent.keyDown(card, { key: "Enter" });
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
