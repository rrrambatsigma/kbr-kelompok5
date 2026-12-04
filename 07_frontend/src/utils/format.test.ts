import { describe, expect, it } from "vitest";

import {
  categoryLabel,
  formatRiskFactorLabel,
} from "./format";

describe("format helpers", () => {
  it("memetakan kategori backend ke label manusiawi", () => {
    expect(categoryLabel("PenyakitJamur")).toBe("Jamur");
    expect(categoryLabel("PenyakitBakteri")).toBe("Bakteri");
    expect(categoryLabel(null)).toBe("Belum terklasifikasi");
    expect(categoryLabel("KategoriBaru")).toBe("KategoriBaru");
  });

  it("membersihkan artefak label faktor risiko", () => {
    expect(
      formatRiskFactorLabel("Suhu 25Koma2Sampai28Koma8Celsius")
    ).toBe("Suhu 25,2 sampai 28,8°C");
    expect(formatRiskFactorLabel("Kelembapan relatif >70Persen")).toBe(
      "Kelembapan relatif >70%"
    );
    expect(formatRiskFactorLabel("Suhu 25-34\uFFFD C")).toBe(
      "Suhu 25-34°C"
    );
  });
});
