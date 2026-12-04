import { CalendarRange, Leaf } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { EntityPhoto } from "../../components/common/EntityPhoto";
import { ErrorState } from "../../components/common/ErrorState";
import { Spinner } from "../../components/common/Spinner";
import { listPlants } from "../../services/api/plants";
import type { Plant } from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { FormLegend } from "../shared/FormLegend";
import { ModuleHero } from "../shared/ModuleHero";
import { ModulePage } from "../shared/ModulePage";
import { PlantPhotoGrid } from "../shared/PlantPhotoGrid";
import { WizardFooter } from "../shared/WizardFooter";
import { WizardProgress } from "../shared/WizardProgress";
import { getPhaseVulnerability } from "./api";
import { PhaseCard } from "./components/PhaseCard";
import { phaseWindowLabel } from "./format";
import type { M4Phase } from "./types";

const STEPS = [
  { label: "Tanaman", shortLabel: "Tanaman" },
  { label: "Fase", shortLabel: "Fase" },
  { label: "Konfirmasi", shortLabel: "Konfirmasi" },
];

export function KerentananFasePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [phases, setPhases] = useState<M4Phase[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [loadingPhases, setLoadingPhases] = useState(false);
  const [listsError, setListsError] = useState<string | null>(null);
  const [phasesError, setPhasesError] = useState<string | null>(null);

  const [plantId, setPlantId] = useState<string | null>(
    searchParams.get("plantId")
  );
  const [phaseId, setPhaseId] = useState<string | null>(
    searchParams.get("phaseId")
  );
  const [step, setStep] = useState(() =>
    searchParams.get("phaseId") !== null
      ? 2
      : searchParams.get("plantId") !== null
        ? 1
        : 0
  );
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingLists(true);
    setListsError(null);

    listPlants()
      .then((items) => {
        if (cancelled) {
          return;
        }
        setPlants(items);

        const queryPlantId = searchParams.get("plantId");
        if (
          queryPlantId !== null &&
          !items.some((plant) => plant.id === queryPlantId)
        ) {
          setPlantId(null);
          setDeepLinkError(
            `Tanaman pada tautan tidak ditemukan: ${queryPlantId}`
          );
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setListsError(friendlyApiError(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingLists(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (plantId === null) {
      setPhases([]);
      return;
    }

    let cancelled = false;
    setLoadingPhases(true);
    setPhasesError(null);

    getPhaseVulnerability({ plantId })
      .then((data) => {
        if (cancelled) {
          return;
        }
        setPhases(data.phases);

        if (
          phaseId !== null &&
          !data.phases.some((phase) => phase.id === phaseId)
        ) {
          setPhaseId(null);
          setDeepLinkError(`Fase pada tautan tidak ditemukan: ${phaseId}`);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setPhasesError(friendlyApiError(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPhases(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId]);

  const updateQuery = useCallback(
    (next: { plantId: string | null; phaseId: string | null }) => {
      const params = new URLSearchParams();
      if (next.plantId !== null) {
        params.set("plantId", next.plantId);
      }
      if (next.phaseId !== null) {
        params.set("phaseId", next.phaseId);
      }
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const selectedPlant = plants.find((plant) => plant.id === plantId) ?? null;
  const selectedPhase = phases.find((phase) => phase.id === phaseId) ?? null;
  const selectedWindow = selectedPhase === null ? null : phaseWindowLabel(selectedPhase);

  const handlePlantSelect = (plant: Plant | null) => {
    const nextPlantId = plant?.id ?? null;
    setPlantId(nextPlantId);
    setPhaseId(null);
    setDeepLinkError(null);
    updateQuery({ plantId: nextPlantId, phaseId: null });
    setStep(1);
  };

  const handlePhaseSelect = (phase: M4Phase) => {
    setPhaseId(phase.id);
    setDeepLinkError(null);
    updateQuery({ plantId, phaseId: phase.id });
    setStep(2);
  };

  const handleSubmit = () => {
    if (plantId === null || phaseId === null) {
      return;
    }
    const params = new URLSearchParams({ plantId, phaseId });
    navigate(`/kerentanan-fase/result?${params.toString()}`);
  };

  const hero = [
    {
      title: "Pilih Tanaman",
      description: "Tanaman wajib dipilih sebelum melihat fase pertumbuhan.",
    },
    {
      title: "Pilih Fase Pertumbuhan",
      description:
        "Fase menampilkan rentang umur, deskripsi, dan penyakit yang tercatat.",
    },
    {
      title: "Konfirmasi Pilihan",
      description:
        "Periksa tanaman dan fase sebelum melihat hasil kerentanan.",
    },
  ][step] ?? { title: "", description: "" };

  return (
    <ModulePage
      taskNo={4}
      label="Kerentanan Fase"
      status="partial"

    >
      <div className="space-y-5">
        <ModuleHero
          tone="light"
          icon={CalendarRange}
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

          {listsError !== null && <ErrorState message={listsError} />}
          {phasesError !== null && <ErrorState message={phasesError} />}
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
                  Pilih satu komoditas untuk memuat fase pertumbuhannya.
                </p>
              </div>
              {loadingLists ? (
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
                nextLabel="Lanjut ke fase"
                hint="Tanaman wajib dipilih."
              />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Fase pertumbuhan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Pilih fase yang paling mendekati umur tanaman saat ini.
                </p>
              </div>
              {loadingPhases ? (
                <Spinner label="Memuat fase pertumbuhan" />
              ) : phases.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada data fase untuk tanaman ini.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {phases.map((phase) => (
                    <PhaseCard
                      key={phase.id}
                      phase={phase}
                      selected={phase.id === phaseId}
                      onSelect={() => handlePhaseSelect(phase)}
                    />
                  ))}
                </div>
              )}
              <WizardFooter
                onBack={() => setStep(0)}
                onNext={() => setStep(2)}
                disabled={phaseId === null}
                nextLabel="Lanjut ke konfirmasi"
                hint="Fase wajib dipilih."
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Konfirmasi pilihan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Periksa tanaman dan fase sebelum melihat penyakit yang
                  berpotensi menyerang.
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
                      fallback={<Leaf className="h-5 w-5" aria-hidden="true" />}
                    />
                    <span className="font-heading text-sm font-bold text-foreground">
                      {selectedPlant?.label ?? "Belum dipilih"}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Fase
                  </p>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    {selectedPhase?.label ?? "Belum dipilih"}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {selectedWindow ?? selectedPhase?.description ?? "Rentang umur belum tersedia"}
                  </p>
                </div>
              </div>

              <WizardFooter
                onBack={() => setStep(1)}
                onNext={handleSubmit}
                disabled={plantId === null || phaseId === null}
                nextLabel="Lihat hasil"
                hint="Hasil menampilkan penyakit, patogen, dan gejala pada fase ini."
              />
            </div>
          )}
        </section>
      </div>
    </ModulePage>
  );
}
