import { describe, expect, it } from "vitest";

import { APP_MODULES } from "./registry";

describe("APP_MODULES", () => {
  it("berisi lima modul task M1-M5", () => {
    expect(APP_MODULES).toHaveLength(5);
    expect(APP_MODULES.map((module) => module.taskNo)).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  it("tidak lagi memiliki modul Eksplorasi Patogen terpisah", () => {
    expect(
      APP_MODULES.some((module) => module.label.includes("Eksplorasi Patogen"))
    ).toBe(false);
    expect(
      APP_MODULES.some((module) => module.path.includes("eksplorasi-patogen"))
    ).toBe(false);
  });
});
