import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldLabel } from "./FieldLabel";

describe("FieldLabel", () => {
  it("menampilkan badge Wajib untuk field wajib", () => {
    render(<FieldLabel required>Penyakit</FieldLabel>);

    expect(screen.getByText("Penyakit")).toBeTruthy();
    expect(screen.getByText("Wajib")).toBeTruthy();
  });

  it("menampilkan badge Opsional untuk field opsional", () => {
    render(<FieldLabel>Varietas</FieldLabel>);

    expect(screen.getByText("Varietas")).toBeTruthy();
    expect(screen.getByText("Opsional")).toBeTruthy();
  });
});
