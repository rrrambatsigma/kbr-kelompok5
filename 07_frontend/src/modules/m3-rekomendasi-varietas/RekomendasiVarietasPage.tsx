import { Check, Sprout, Wrench } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { EntityPhoto } from "../../components/common/EntityPhoto";
import { Spinner } from "../../components/common/Spinner";
import { listEnvironmentOptions } from "../../services/api/environment";
import { listPlants } from "../../services/api/plants";
import { listPractices } from "../../services/api/practices";
import type {
  EnvironmentOptionGroup,
  NamedEntity,
  Plant,
  PracticeOption,
} from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { FormLegend } from "../shared/FormLegend";
import { ModuleHero } from "../shared/ModuleHero";
import { ModulePage } from "../shared/ModulePage";
import { PlantPhotoGrid } from "../shared/PlantPhotoGrid";
import { WizardFooter } from "../shared/WizardFooter";
import { WizardProgress } from "../shared/WizardProgress";

const STEPS = [
  { label: "Tanaman", shortLabel: "Tanaman" },
  { label: "Lingkungan", shortLabel: "Lingkungan" },
  { label: "Budidaya", shortLabel: "Budidaya" },
  { label: "Konfirmasi", shortLabel: "Konfirmasi" },
];

function parseIds(values: string[]): string[] {
  return values
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter((value) => value !== "");
}

function optionMatches(option: NamedEntity, raw: string): boolean {
  return option.id === raw || option.iri === raw || option.label === raw;
}

export function RekomendasiVarietasPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [environmentGroups, setEnvironmentGroups] = useState<
    EnvironmentOptionGroup[]
  >([]);
  const [practices, setPractices] = useState<PracticeOption[]>([]);

  const [loadingPlants, setLoadingPlants] = useState(true);
  const [loadingEnvironment, setLoadingEnvironment] = useState(true);
  const [loadingPractices, setLoadingPractices] = useState(() =>
    searchParams.get("plantId") !== null
  );
  const [error, setError] = useState<string | null>(null);
  const [environmentError, setEnvironmentError] = useState<string | null>(null);

  const [plantId, setPlantId] = useState<string | null>(
    searchParams.get("plantId")
  );
  const [conditionIds, setConditionIds] = useState<string[]>(() =>
    parseIds(searchParams.getAll("conditionIds"))
  );
  const [practiceIds, setPracticeIds] = useState<string[]>(() =>
    parseIds(searchParams.getAll("practiceIds"))
  );
  const [step, setStep] = useState(() => {
    if (searchParams.get("plantId") === null) {
      return 0;
    }
    if (parseIds(searchParams.getAll("conditionIds")).length === 0) {
      return 1;
    }
    if (parseIds(searchParams.getAll("practiceIds")).length === 0) {
      return 2;
    }
    return 3;
  });
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  const selectedPlant = plants.find((plant) => plant.id === plantId) ?? null;
  const environmentOptions = useMemo(
    () => environmentGroups.flatMap((group) => group.options),
    [environmentGroups]
  );

  useEffect(() => {
    let cancelled = false;
    setLoadingPlants(true);

    listPlants()
      .then((plantItems) => {
        if (cancelled) {
          return;
        }
        setPlants(plantItems);

        const queryPlantId = searchParams.get("plantId");
        if (
          queryPlantId !== null &&
          !plantItems.some((plant) => plant.id === queryPlantId)
        ) {
          setPlantId(null);
          setDeepLinkError(
            `Tanaman pada tautan tidak ditemukan: ${queryPlantId}`
          );
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(friendlyApiError(caught));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPlants(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingEnvironment(true);
    setEnvironmentError(null);

    listEnvironmentOptions(plantId ?? undefined)
      .then((groups) => {
        if (!cancelled) {
          setEnvironmentGroups(groups);
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setEnvironmentError(friendlyApiError(caught));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingEnvironment(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId]);

  useEffect(() => {
    if (plantId === null) {
      setPractices([]);
      setPracticeIds([]);
      setLoadingPractices(false);
      return;
    }

    let cancelled = false;
    setLoadingPractices(true);
    setError(null);

    listPractices(plantId)
      .then((practiceItems) => {
        if (cancelled) {
          return;
        }
        setPractices(practiceItems);
        setPracticeIds((current) =>
          current.filter((id) =>
            practiceItems.some(
              (practice) => practice.id === id || practice.label === id
            )
          )
        );
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(friendlyApiError(caught));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPractices(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId]);

  useEffect(() => {
    if (environmentOptions.length === 0) {
      return;
    }

    setConditionIds((current) => {
      const normalized = current.flatMap((raw) => {
        const option = environmentOptions.find((item) =>
          optionMatches(item, raw)
        );
        return option === undefined ? [] : [option.id];
      });
      const unique = [...new Set(normalized)];
      return unique.length === current.length &&
        unique.every((id, index) => id === current[index])
        ? current
        : unique;
    });
  }, [environmentOptions]);

  const isConditionSelected = (condition: NamedEntity) =>
    conditionIds.includes(condition.id) ||
    conditionIds.includes(condition.label);

  const selectedConditions = environmentOptions.filter(isConditionSelected);
  const practiceQuestions = practices.filter(
    (practice) => practice.isInput !== true
  );
  const selectedPractices = practiceQuestions.filter(
    (practice) =>
      practiceIds.includes(practice.id) ||
      practiceIds.includes(practice.label)
  );

  const updateQuery = useCallback(
    (next: {
      plantId: string | null;
      conditionIds: string[];
      practiceIds: string[];
    }) => {
      const params = new URLSearchParams();
      if (next.plantId !== null) {
        params.set("plantId", next.plantId);
      }
      for (const id of next.conditionIds) {
        params.append("conditionIds", id);
      }
      for (const id of next.practiceIds) {
        params.append("practiceIds", id);
      }
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const handlePlantSelect = (plant: Plant | null) => {
    const nextPlantId = plant?.id ?? null;
    setPlantId(nextPlantId);
    setConditionIds([]);
    setPracticeIds([]);
    setDeepLinkError(null);
    updateQuery({
      plantId: nextPlantId,
      conditionIds: [],
      practiceIds: [],
    });
    setStep(1);
  };

  const toggleCondition = (group: EnvironmentOptionGroup, option: NamedEntity) => {
    const selected = conditionIds.includes(option.id);
    const withoutGroup = conditionIds.filter(
      (id) => !group.options.some((item) => item.id === id)
    );
    const next = selected ? withoutGroup : [...withoutGroup, option.id];
    setConditionIds(next);
    updateQuery({ plantId, conditionIds: next, practiceIds });
  };

  const togglePractice = (practice: PracticeOption) => {
    const selected =
      practiceIds.includes(practice.id) ||
      practiceIds.includes(practice.label);
    const next = selected
      ? practiceIds.filter(
          (id) => id !== practice.id && id !== practice.label
        )
      : [...practiceIds, practice.id];
    setPracticeIds(next);
    updateQuery({ plantId, conditionIds, practiceIds: next });
  };

  const handleSubmit = () => {
    if (plantId === null) {
      return;
    }
    const params = new URLSearchParams();
    params.set("plantId", plantId);
    for (const id of conditionIds) {
      params.append("conditionIds", id);
    }
    for (const id of practiceIds) {
      params.append("practiceIds", id);
    }
    navigate(`/rekomendasi-varietas/result?${params.toString()}`);
  };

  const hero = [
    {
      title: "Pilih Tanaman",
      description: "Tanaman wajib dipilih sebelum rekomendasi varietas.",
    },
    {
      title: "Kuesioner Lingkungan",
      description:
        "Isi kondisi curah hujan, suhu, dan tanah di lokasi Anda. Pilihan berasal dari ontology.",
    },
    {
      title: "Kuesioner Budidaya",
      description:
        "Tandai praktik budidaya yang sudah Anda terapkan. Jenis pupuk produk tidak ditampilkan sebagai praktik.",
    },
    {
      title: "Konfirmasi Pilihan",
      description:
        "Periksa jawaban lingkungan dan budidaya sebelum melihat rekomendasi.",
    },
  ][step] ?? { title: "", description: "" };

  return (
    <ModulePage taskNo={3} label="Rekomendasi Varietas" status="ready">
      <div className="space-y-5">
        <ModuleHero
          tone="light"
          icon={Sprout}
          eyebrow={`Langkah ${step + 1} — ${STEPS[step]?.label ?? ""}`}
          title={hero.title}
          description={hero.description}
        />

        <section className="card space-y-5 p-5 sm:p-6">
          <WizardProgress
            steps={STEPS}
            current={step}
            onSelect={(index) => setStep(index)}
          />
          <FormLegend />

          {error !== null && (
            <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
              {error}
            </p>
          )}
          {deepLinkError !== null && (
            <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
              {deepLinkError}
            </p>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Tanaman
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Pilih satu komoditas untuk memuat kuesioner lingkungan dan
                  praktik budidaya dari ontology.
                </p>
              </div>
              {loadingPlants ? (
                <Spinner label="Memuat tanaman" />
              ) : (
                <PlantPhotoGrid
                  plants={plants}
                  selectedId={plantId}
                  onSelect={handlePlantSelect}
                />
              )}
              <WizardFooter
                onNext={() => setStep(1)}
                disabled={plantId === null}
                nextLabel="Lanjut ke lingkungan"
                hint="Tanaman wajib dipilih."
              />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Kondisi lingkungan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Jawab kondisi di lokasi Anda untuk{" "}
                  {selectedPlant?.label ?? "tanaman ini"}. Semua pertanyaan
                  opsional; lewati jika belum diketahui.
                </p>
              </div>

              {loadingEnvironment && (
                <Spinner label="Memuat pilihan lingkungan" />
              )}
              {environmentError !== null && (
                <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
                  {environmentError}
                </p>
              )}

              {!loadingEnvironment && environmentError === null && (
                <div className="space-y-4">
                  {environmentGroups.length === 0 ? (
                    <p className="text-sm text-muted">
                      Belum ada pilihan lingkungan dari ontology.
                    </p>
                  ) : (
                    environmentGroups.map((group) => {
                      const selected = group.options.find((option) =>
                        conditionIds.includes(option.id)
                      );
                      return (
                        <div
                          key={group.key}
                          className="rounded-2xl border border-border bg-surface-low/30 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">
                              {group.label}
                            </p>
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                              {selected?.label ?? "Belum diisi"}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {group.options.map((option) => {
                              const active = conditionIds.includes(option.id);
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  onClick={() =>
                                    toggleCondition(group, option)
                                  }
                                  aria-pressed={active}
                                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                                    active
                                      ? "border-primary-container bg-primary-container text-white"
                                      : "border-border bg-white text-foreground hover:border-secondary/50"
                                  }`}
                                >
                                  {active && (
                                    <Check
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>
                          {selected?.range && (
                            <div className="mt-2 rounded-xl border border-secondary/20 bg-secondary/5 p-2.5">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-secondary">
                                Rekomendasi tanaman
                              </p>
                              <p className="mt-1 text-xs font-semibold text-foreground">
                                {selected.range.label}
                              </p>
                              {selected.range.sourceId !== null && (
                                <p className="mt-1 text-[10px] leading-4 text-muted">
                                  Sumber: {selected.range.sourceId}
                                  {selected.range.locator !== null
                                    ? ` ? ${selected.range.locator}`
                                    : ""}
                                </p>
                              )}
                            </div>
                          )}
                          {selected !== undefined && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = conditionIds.filter(
                                  (id) =>
                                    !group.options.some(
                                      (option) => option.id === id
                                    )
                                );
                                setConditionIds(next);
                                updateQuery({
                                  plantId,
                                  conditionIds: next,
                                  practiceIds,
                                });
                              }}
                              className="mt-2 text-[11px] font-semibold text-secondary hover:text-primary"
                            >
                              Kosongkan {group.label.toLowerCase()}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              <p className="text-[11px] leading-5 text-muted">
                Kondisi ini berasal dari individu ontology. Kesesuaian dengan
                tanaman dan penyakit risiko lingkungan dihitung pada halaman
                hasil.
              </p>
              <WizardFooter
                onBack={() => setStep(0)}
                onNext={() => setStep(2)}
                onSkip={() => {
                  setConditionIds([]);
                  updateQuery({ plantId, conditionIds: [], practiceIds });
                  setStep(2);
                }}
                nextLabel="Lanjut ke budidaya"
                hint="Lingkungan bersifat opsional."
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Praktik budidaya
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Tandai praktik yang sudah Anda terapkan pada{" "}
                  {selectedPlant?.label ?? "tanaman ini"}. Semua pertanyaan
                  opsional.
                </p>
              </div>
              {loadingPractices ? (
                <Spinner label="Memuat praktik budidaya" />
              ) : practiceQuestions.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada praktik budidaya tercatat untuk tanaman ini.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {practiceQuestions.map((practice) => {
                    const selected =
                      practiceIds.includes(practice.id) ||
                      practiceIds.includes(practice.label);
                    return (
                      <button
                        key={practice.id}
                        type="button"
                        onClick={() => togglePractice(practice)}
                        aria-pressed={selected}
                        className={`flex min-h-11 items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                          selected
                            ? "border-primary-container bg-surface-low"
                            : "border-border bg-white hover:border-secondary/50"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            selected
                              ? "border-primary-container bg-primary-container text-white"
                              : "border-border bg-white text-transparent"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-5 text-foreground">
                            Apakah Anda menerapkan {practice.label}?
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-muted">
                            {selected ? "Sudah" : "Belum"}
                          </span>
                          {practice.definition !== null &&
                            practice.definition !== undefined && (
                              <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                                {practice.definition}
                              </span>
                            )}
                          {selected && (
                            <span className="mt-1 block text-[11px] font-semibold text-secondary">
                              Intensitas: {practice.frequency ?? "belum tercatat"}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="text-[11px] leading-5 text-muted">
                Daftar ini berasal dari relasi praktik anjuran tanaman di
                ontology. Jenis pupuk produk seperti Urea, NPK, atau KCl tidak
                ditampilkan sebagai praktik.
              </p>
              <WizardFooter
                onBack={() => setStep(1)}
                onNext={() => setStep(3)}
                onSkip={() => {
                  setPracticeIds([]);
                  updateQuery({ plantId, conditionIds, practiceIds: [] });
                  setStep(3);
                }}
                nextLabel="Lanjut ke konfirmasi"
                hint="Praktik budidaya bersifat opsional."
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Konfirmasi pilihan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Periksa jawaban lingkungan dan budidaya sebelum melihat
                  hasil.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-white p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Tanaman
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <EntityPhoto
                      image={selectedPlant?.image}
                      alt={`Tanaman ${selectedPlant?.label ?? "tanaman"}`}
                      className="h-14 w-14 shrink-0"
                      rounded="rounded-xl"
                      fallback={
                        <Sprout className="h-5 w-5" aria-hidden="true" />
                      }
                    />
                    <span className="font-heading text-sm font-bold text-foreground">
                      {selectedPlant?.label ?? "Belum dipilih"}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Ringkasan jawaban
                  </p>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    {selectedConditions.length} kondisi lingkungan
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {selectedPractices.length} praktik budidaya diterapkan
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface-low/40 p-3">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Lingkungan
                </p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  {selectedConditions.length === 0
                    ? "Belum diisi."
                    : selectedConditions
                        .map((condition) =>
                          condition.range
                            ? `${condition.label} (${condition.range.label})`
                            : condition.label
                        )
                        .join(", ")}
                </p>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Budidaya
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {selectedPractices.length === 0
                    ? "Belum ada praktik yang ditandai."
                    : selectedPractices
                        .map((practice) =>
                          practice.frequency
                            ? `${practice.label} (${practice.frequency})`
                            : practice.label
                        )
                        .join(", ")}
                </p>
              </div>

              <WizardFooter
                onBack={() => setStep(2)}
                onNext={handleSubmit}
                disabled={plantId === null}
                nextLabel="Lihat hasil"
                hint="Hasil akan menampilkan varietas, kesesuaian lingkungan, dan penyakit risiko."
              />
            </div>
          )}
        </section>
      </div>
    </ModulePage>
  );
}
