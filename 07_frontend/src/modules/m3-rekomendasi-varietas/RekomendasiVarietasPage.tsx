import { Check, Sprout } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { EntityPhoto } from "../../components/common/EntityPhoto";
import { Spinner } from "../../components/common/Spinner";
import { listConditions } from "../../services/api/conditions";
import { listPlants } from "../../services/api/plants";
import { listPractices } from "../../services/api/practices";
import type {
  ConditionGroup,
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

export function RekomendasiVarietasPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [conditions, setConditions] = useState<ConditionGroup[]>([]);
  const [practices, setPractices] = useState<PracticeOption[]>([]);

  const [loadingPlants, setLoadingPlants] = useState(true);
  const [loadingConditions, setLoadingConditions] = useState(false);
  const [loadingPractices, setLoadingPractices] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    let cancelled = false;
    setLoadingPlants(true);
    setLoadingPractices(true);

    Promise.all([listPlants(), listPractices()])
      .then(([plantItems, practiceItems]) => {
        if (cancelled) {
          return;
        }
        setPlants(plantItems);
        setPractices(practiceItems);
        setLoadingPractices(false);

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
          setLoadingPractices(false);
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
    if (plantId === null) {
      setConditions([]);
      return;
    }

    let cancelled = false;
    setLoadingConditions(true);
    setError(null);

    listConditions(plantId)
      .then((conditionItems) => {
        if (cancelled) {
          return;
        }
        const growthConditions = conditionItems.filter(
          (condition) => condition.kind === "growth"
        );
        setConditions(growthConditions);
        setConditionIds((current) =>
          current.filter((id) =>
            growthConditions.some(
              (condition) =>
                condition.id === id || condition.label === id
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
          setLoadingConditions(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId]);

  const selectedPlant = plants.find((plant) => plant.id === plantId) ?? null;
  const selectedConditions = conditions.filter((condition) =>
    conditionIds.includes(condition.id)
  );
  const selectedPractices = practices.filter((practice) =>
    practiceIds.includes(practice.id)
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
    setDeepLinkError(null);
    updateQuery({
      plantId: nextPlantId,
      conditionIds: [],
      practiceIds,
    });
    setStep(1);
  };

  const toggleCondition = (condition: ConditionGroup) => {
    const next = conditionIds.includes(condition.id)
      ? conditionIds.filter((id) => id !== condition.id)
      : [...conditionIds, condition.id];
    setConditionIds(next);
    updateQuery({ plantId, conditionIds: next, practiceIds });
  };

  const togglePractice = (practice: PracticeOption) => {
    const next = practiceIds.includes(practice.id)
      ? practiceIds.filter((id) => id !== practice.id)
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
      title: "Kondisi Lingkungan",
      description:
        "Opsional. Pilih kondisi yang paling mendekati lahan atau lewati.",
    },
    {
      title: "Teknik Budidaya",
      description:
        "Opsional. Pilih praktik yang biasa digunakan atau lewati.",
    },
    {
      title: "Konfirmasi Pilihan",
      description:
        "Periksa tanaman dan konteks budidaya sebelum melihat rekomendasi.",
    },
  ][step] ?? { title: "", description: "" };

  return (
    <ModulePage
      taskNo={3}
      label="Rekomendasi Varietas"
      status="partial"

    >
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
                  Pilih satu komoditas untuk memuat kondisi lingkungan dan
                  praktik budidaya yang relevan.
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
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Kondisi lingkungan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Opsional. Pilih kondisi yang paling mendekati lahan.
                </p>
              </div>
              {loadingConditions ? (
                <Spinner label="Memuat kondisi lingkungan" />
              ) : conditions.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada kondisi lingkungan tercatat untuk tanaman ini.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {conditions.map((condition) => {
                    const selected = conditionIds.includes(condition.id);
                    return (
                      <button
                        key={condition.id}
                        type="button"
                        onClick={() => toggleCondition(condition)}
                        aria-pressed={selected}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? "border-primary-container bg-primary-container text-white"
                            : "border-border bg-white text-foreground hover:border-secondary/50"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        {condition.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <WizardFooter
                onBack={() => setStep(0)}
                onNext={() => setStep(2)}
                onSkip={() => {
                  setConditionIds([]);
                  updateQuery({ plantId, conditionIds: [], practiceIds });
                  setStep(2);
                }}
                nextLabel="Lanjut ke budidaya"
                hint="Kondisi lingkungan bersifat opsional."
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Teknik budidaya
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Opsional. Pilih praktik yang biasa digunakan.
                </p>
              </div>
              {loadingPractices ? (
                <Spinner label="Memuat teknik budidaya" />
              ) : practices.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada teknik budidaya tercatat.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {practices.map((practice) => {
                    const selected = practiceIds.includes(practice.id);
                    return (
                      <button
                        key={practice.id}
                        type="button"
                        onClick={() => togglePractice(practice)}
                        aria-pressed={selected}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? "border-primary-container bg-primary-container text-white"
                            : "border-border bg-white text-foreground hover:border-secondary/50"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        {practice.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <WizardFooter
                onBack={() => setStep(1)}
                onNext={() => setStep(3)}
                onSkip={() => {
                  setPracticeIds([]);
                  updateQuery({ plantId, conditionIds, practiceIds: [] });
                  setStep(3);
                }}
                nextLabel="Lanjut ke konfirmasi"
                hint="Teknik budidaya bersifat opsional."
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
                  Periksa tanaman dan konteks budidaya sebelum melihat hasil.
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
                      fallback={<Sprout className="h-5 w-5" aria-hidden="true" />}
                    />
                    <span className="font-heading text-sm font-bold text-foreground">
                      {selectedPlant?.label ?? "Belum dipilih"}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Konteks tambahan
                  </p>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    {conditionIds.length} kondisi lingkungan
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {practiceIds.length} teknik budidaya dipilih
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface-low/40 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Ringkasan konteks
                </p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  {selectedConditions.length === 0
                    ? "Tanpa kondisi lingkungan khusus."
                    : selectedConditions.map((condition) => condition.label).join(", ")}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {selectedPractices.length === 0
                    ? "Tanpa teknik budidaya khusus."
                    : selectedPractices.map((practice) => practice.label).join(", ")}
                </p>
              </div>

              <WizardFooter
                onBack={() => setStep(2)}
                onNext={handleSubmit}
                disabled={plantId === null}
                nextLabel="Lihat hasil"
                hint="Hasil akan menampilkan varietas dan karakteristiknya."
              />
            </div>
          )}
        </section>
      </div>
    </ModulePage>
  );
}
