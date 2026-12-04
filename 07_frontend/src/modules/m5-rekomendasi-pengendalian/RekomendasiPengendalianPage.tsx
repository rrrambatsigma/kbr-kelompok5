import { ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { EntityPhoto } from "../../components/common/EntityPhoto";
import { Spinner } from "../../components/common/Spinner";
import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import type { DiseaseSummary, Plant } from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { DiseasePhotoList } from "../shared/DiseasePhotoList";
import { FormLegend } from "../shared/FormLegend";
import { ModuleHero } from "../shared/ModuleHero";
import { ModulePage } from "../shared/ModulePage";
import { PlantPhotoGrid } from "../shared/PlantPhotoGrid";
import { WizardFooter } from "../shared/WizardFooter";
import { WizardProgress } from "../shared/WizardProgress";

const STEPS = [
  { label: "Tanaman", shortLabel: "Tanaman" },
  { label: "Penyakit", shortLabel: "Penyakit" },
  { label: "Konfirmasi", shortLabel: "Konfirmasi" },
];

export function RekomendasiPengendalianPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [diseases, setDiseases] = useState<DiseaseSummary[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [listsError, setListsError] = useState<string | null>(null);

  const [plantId, setPlantId] = useState<string | null>(
    searchParams.get("plantId")
  );
  const [diseaseId, setDiseaseId] = useState<string | null>(
    searchParams.get("diseaseId")
  );
  const [step, setStep] = useState(() =>
    searchParams.get("diseaseId") !== null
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

    Promise.all([listPlants(), listDiseases()])
      .then(([plantItems, diseaseItems]) => {
        if (cancelled) {
          return;
        }
        setPlants(plantItems);
        setDiseases(diseaseItems);

        const queryPlantId = searchParams.get("plantId");
        const queryDiseaseId = searchParams.get("diseaseId");

        if (
          queryPlantId !== null &&
          !plantItems.some((plant) => plant.id === queryPlantId)
        ) {
          setPlantId(null);
          setDeepLinkError(
            `Tanaman pada tautan tidak ditemukan: ${queryPlantId}`
          );
        }

        if (queryDiseaseId !== null) {
          const disease = diseaseItems.find(
            (item) => item.id === queryDiseaseId
          );
          if (disease === undefined) {
            setDiseaseId(null);
            setDeepLinkError(
              `Penyakit pada tautan tidak ditemukan: ${queryDiseaseId}`
            );
          } else if (
            queryPlantId !== null &&
            disease.plantId !== queryPlantId
          ) {
            setDiseaseId(null);
            setDeepLinkError(
              `Penyakit ${queryDiseaseId} bukan penyakit tanaman ${queryPlantId}.`
            );
          } else if (queryPlantId === null && disease.plantId !== null) {
            setPlantId(disease.plantId);
          }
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

  const filteredDiseases = useMemo(
    () =>
      plantId === null
        ? diseases
        : diseases.filter((disease) => disease.plantId === plantId),
    [diseases, plantId]
  );

  useEffect(() => {
    if (loadingLists || listsError !== null) {
      return;
    }
    if (
      diseaseId !== null &&
      !filteredDiseases.some((disease) => disease.id === diseaseId)
    ) {
      setDiseaseId(null);
    }
  }, [filteredDiseases, diseaseId, loadingLists, listsError]);

  const selectedPlant = plants.find((plant) => plant.id === plantId) ?? null;
  const selectedDisease =
    diseases.find((disease) => disease.id === diseaseId) ?? null;

  const updateQuery = useCallback(
    (next: { plantId: string | null; diseaseId: string | null }) => {
      const params = new URLSearchParams();
      if (next.plantId !== null) {
        params.set("plantId", next.plantId);
      }
      if (next.diseaseId !== null) {
        params.set("diseaseId", next.diseaseId);
      }
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const handlePlantSelect = (plant: Plant | null) => {
    const nextPlantId = plant?.id ?? null;
    setPlantId(nextPlantId);
    setDiseaseId(null);
    setDeepLinkError(null);
    updateQuery({ plantId: nextPlantId, diseaseId: null });
    setStep(1);
  };

  const handleDiseaseSelect = (disease: DiseaseSummary) => {
    setDiseaseId(disease.id);
    setPlantId(disease.plantId);
    setDeepLinkError(null);
    updateQuery({ plantId: disease.plantId, diseaseId: disease.id });
    setStep(2);
  };

  const handleSubmit = () => {
    if (diseaseId === null) {
      return;
    }
    const params = new URLSearchParams();
    params.set("diseaseId", diseaseId);
    if (plantId !== null) {
      params.set("plantId", plantId);
    }
    navigate(`/rekomendasi-pengendalian/result?${params.toString()}`);
  };

  const hero = [
    {
      title: "Pilih Tanaman",
      description:
        "Tanaman hanya menjadi filter daftar penyakit. Langkah ini boleh dilewati.",
    },
    {
      title: "Pilih Penyakit",
      description:
        "Pilih penyakit untuk melihat metode pengendalian.",
    },
    {
      title: "Konfirmasi Pilihan",
      description:
        "Periksa tanaman dan penyakit sebelum melihat rekomendasi pengendalian.",
    },
  ][step] ?? { title: "", description: "" };

  return (
    <ModulePage
      taskNo={5}
      label="Rekomendasi Pengendalian"
      status="ready"

    >
      <div className="space-y-5">
        <ModuleHero
          tone="light"
          icon={ShieldCheck}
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

          {loadingLists && <Spinner label="Memuat daftar tanaman dan penyakit" />}
          {listsError !== null && (
            <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
              {listsError}
            </p>
          )}
          {deepLinkError !== null && (
            <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
              {deepLinkError}
            </p>
          )}

          {!loadingLists && step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Tanaman
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Pilih tanaman untuk mempersempit daftar penyakit, atau lewati.
                </p>
              </div>
              <PlantPhotoGrid
                plants={plants}
                selectedId={plantId}
                onSelect={handlePlantSelect}
                includeAll
                allDescription="Tampilkan penyakit dari seluruh komoditas."
              />
              <WizardFooter
                onNext={() => setStep(1)}
                nextLabel="Lanjut ke penyakit"
                hint="Tanaman bersifat opsional."
              />
            </div>
          )}

          {!loadingLists && step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Penyakit
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {selectedPlant === null
                    ? "Menampilkan penyakit dari semua tanaman."
                    : `Menampilkan penyakit pada ${selectedPlant.label}.`}
                </p>
              </div>
              <DiseasePhotoList
                diseases={filteredDiseases}
                selectedId={diseaseId}
                onSelect={handleDiseaseSelect}
                emptyLabel="Ubah filter tanaman atau pilih tanaman lain."
              />
              <WizardFooter
                onBack={() => setStep(0)}
                onNext={() => setStep(2)}
                disabled={diseaseId === null}
                nextLabel="Lanjut ke konfirmasi"
                hint="Penyakit wajib dipilih."
              />
            </div>
          )}

          {!loadingLists && step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Konfirmasi pilihan
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Periksa kembali data sebelum melihat rekomendasi pengendalian.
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
                      alt={`Tanaman ${selectedPlant?.label ?? "semua"}`}
                      className="h-14 w-14 shrink-0"
                      rounded="rounded-xl"
                      fallback={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
                    />
                    <span className="font-heading text-sm font-bold text-foreground">
                      {selectedPlant?.label ?? "Semua tanaman"}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Penyakit
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <EntityPhoto
                      image={selectedDisease?.image}
                      alt={`Gejala ${selectedDisease?.label ?? "penyakit"}`}
                      className="h-14 w-14 shrink-0"
                      rounded="rounded-xl"
                      fallback={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
                    />
                    <span className="min-w-0">
                      <span className="block font-heading text-sm font-bold text-foreground">
                        {selectedDisease?.label ?? "Belum dipilih"}
                      </span>
                      <span className="text-[11px] text-muted">
                        {selectedDisease?.plantLabel ?? ""}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <WizardFooter
                onBack={() => setStep(1)}
                onNext={handleSubmit}
                disabled={diseaseId === null}
                nextLabel="Lihat hasil"
                hint="Hasil akan menampilkan metode pengendalian."
              />
            </div>
          )}
        </section>
      </div>
    </ModulePage>
  );
}
