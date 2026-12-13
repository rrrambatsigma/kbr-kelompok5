import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { ReactNode } from "react";

import {
  DiagnosisProvider,
  useDiagnosis,
} from "./DiagnosisContext";
import type { Plant } from "../../types/api";

const plant: Plant = {
  id: "Padi",
  iri: "http://test.local/Padi",
  label: "Padi",
  scientificName: "Oryza sativa",
  diseaseCount: 5,
  growthConditions: [],
};

function wrapper({ children }: { children: ReactNode }) {
  return <DiagnosisProvider>{children}</DiagnosisProvider>;
}

describe("DiagnosisContext", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("mengganti tanaman mereset pilihan sebelumnya", () => {
    const { result } = renderHook(() => useDiagnosis(), { wrapper });

    act(() => result.current.setPlant(plant));
    expect(result.current.draft.plant?.id).toBe("Padi");

    act(() => result.current.setPlant({ ...plant, id: "Jagung" }));
    expect(result.current.draft.plant?.id).toBe("Jagung");
    expect(result.current.draft.variety).toBeNull();
    expect(result.current.draft.symptoms).toEqual([]);
  });

  it("mengabaikan phase pada state lama tanpa error", () => {
    window.sessionStorage.setItem(
      "tanicare.diagnosis.v1",
      JSON.stringify({
        draft: {
          plant,
          phase: {
            id: "FaseAnakanTanaman",
            iri: "http://test.local/FaseAnakanTanaman",
            label: "Fase anakan",
          },
          symptoms: [],
          topN: 5,
        },
        result: null,
      })
    );

    const { result } = renderHook(() => useDiagnosis(), { wrapper });
    expect(result.current.draft.plant?.id).toBe("Padi");
    expect(
      (result.current.draft as unknown as { phase?: unknown }).phase
    ).toBeUndefined();
  });

  it("reset mengosongkan draft", () => {
    const { result } = renderHook(() => useDiagnosis(), { wrapper });

    act(() => result.current.setPlant(plant));
    act(() => result.current.reset());

    expect(result.current.draft.plant).toBeNull();
    expect(result.current.draft.symptoms).toEqual([]);
  });
});
