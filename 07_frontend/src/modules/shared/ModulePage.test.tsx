import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ModulePage } from "./ModulePage";

describe("ModulePage", () => {
  it("menampilkan nomor task, status, judul, dan isi", () => {
    render(
      <MemoryRouter>
        <ModulePage
          taskNo={1}
          label="Diagnosis"
          status="ready"
          title="Diagnosis Penyakit"
          description="Deskripsi modul."
        >
          <p>konten modul</p>
        </ModulePage>
      </MemoryRouter>
    );

    expect(screen.getByText("Modul 1")).toBeTruthy();
    expect(screen.getByText("Siap")).toBeTruthy();
    expect(screen.getByText("Diagnosis Penyakit")).toBeTruthy();
    expect(screen.getByText("konten modul")).toBeTruthy();
  });

  it("menampilkan status sebagian", () => {
    render(
      <MemoryRouter>
        <ModulePage taskNo={3} label="Rekomendasi Varietas" status="partial">
          <p>konten</p>
        </ModulePage>
      </MemoryRouter>
    );

    expect(screen.getByText("Sebagian")).toBeTruthy();
  });
});
