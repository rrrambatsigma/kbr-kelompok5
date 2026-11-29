import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { Badge } from "../../components/common/Badge";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { PageHeader } from "../../components/common/PageHeader";
import { Spinner } from "../../components/common/Spinner";
import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import type { DiseaseSummary, Plant } from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { ModuleLink } from "../shared/ModuleLink";
import { ModulePage } from "../shared/ModulePage";
import { OptionPicker } from "../shared/OptionPicker";
import { getControlRecommendation } from "./api";
import { ControlCard } from "./components/ControlCard";
import { ControlGroup } from "./components/ControlGroup";
import { ControlSummary } from "./components/ControlSummary";
import type {
  M5Control,
  RekomendasiPengendalianResult,
} from "./types";

interface ControlGroupData {
  key: string;
  label: string;
  order: number;
  controls: M5Control[];
}

function groupControls(controls: M5Control[]): ControlGroupData[] {
  const groups = new Map<string, ControlGroupData>();

  for (const control of controls) {
    const type = control.types[0];
    const key = type?.id ?? "Lainnya";
    const group =
      groups.get(key) ??
      {
        key,
        label: type?.label ?? "Lainnya",
        order: type?.order ?? 99,
        controls: [],
      };
    group.controls.push(control);
    groups.set(key, group);
  }

  return [...groups.values()].sort(
    (left, right) =>
      left.order - right.order || left.label.localeCompare(right.label, "id")
  );
}

export function RekomendasiPengendalianPage() {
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
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  const [result, setResult] =
    useState<RekomendasiPengendalianResult | null>(null);
  const [loadingResult, setLoadingResult] = useState(false);
  const [resultError, setResultError] = useState<string | null>(null);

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

  const diseaseOptions = useMemo(
    () =>
      filteredDiseases.map((disease) => ({
        id: disease.id,
        label: disease.label,
        hint: `${disease.plantLabel ?? "Tanaman"} · ${disease.symptomCount} gejala`,
      })),
    [filteredDiseases]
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

  const handlePlantChange = (value: string) => {
    const nextPlantId = value === "" ? null : value;
    setPlantId(nextPlantId);
    setDiseaseId(null);
    setDeepLinkError(null);
    updateQuery({ plantId: nextPlantId, diseaseId: null });
  };

  const handleDiseaseChange = (nextDiseaseId: string) => {
    setDiseaseId(nextDiseaseId);
    setDeepLinkError(null);
    updateQuery({ plantId, diseaseId: nextDiseaseId });
  };

  const fetchResult = useCallback(() => {
    if (diseaseId === null) {
      return;
    }

    setLoadingResult(true);
    setResultError(null);

    getControlRecommendation({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
    })
      .then(setResult)
      .catch((error) => {
        setResult(null);
        setResultError(friendlyApiError(error));
      })
      .finally(() => setLoadingResult(false));
  }, [diseaseId, plantId]);

  useEffect(() => {
    if (
      diseaseId === null ||
      loadingLists ||
      listsError !== null
    ) {
      if (!loadingLists) {
        setResult(null);
        setResultError(null);
      }
      return;
    }

    let cancelled = false;
    setLoadingResult(true);
    setResultError(null);

    getControlRecommendation({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
    })
      .then((data) => {
        if (!cancelled) {
          setResult(data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setResult(null);
          setResultError(friendlyApiError(error));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingResult(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [diseaseId, plantId, loadingLists, listsError]);

  const groups = useMemo(
    () => (result === null ? [] : groupControls(result.controls)),
    [result]
  );

  return (
    <ModulePage
      taskNo={5}
      label="Rekomendasi Pengendalian"
      status="ready"
      statusNote="52/53 penyakit punya pengendalian; 13 aksi tanpa deskripsi"
    >
      <PageHeader
        eyebrow="Modul Pengendalian"
        title="Rekomendasi Pengendalian"
        description="Pilih penyakit untuk melihat metode pengendalian per tipe, deskripsi, dan bukti sumbernya."
      />

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
              Tanaman (filter)
            </span>
            <select
              className="select"
              value={plantId ?? ""}
              onChange={(event) => handlePlantChange(event.target.value)}
              disabled={loadingLists}
            >
              <option value="">Semua tanaman</option>
              {plants.map((plant) => (
                <option key={plant.id} value={plant.id}>
                  {plant.label}
                </option>
              ))}
            </select>
          </label>

          <div className="lg:col-span-2">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Penyakit
            </p>
            <OptionPicker
              options={diseaseOptions}
              value={diseaseId}
              onChange={handleDiseaseChange}
              placeholder="Pilih penyakit untuk melihat pengendalian."
              searchPlaceholder="Cari penyakit…"
              loading={loadingLists}
              error={listsError}
              emptyLabel="Belum ada penyakit untuk filter ini."
              maxHeight="16rem"
            />
          </div>
        </div>

        {deepLinkError !== null && (
          <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
            {deepLinkError}
          </p>
        )}
      </section>

      {loadingResult && <Spinner label="Memuat rekomendasi pengendalian" />}

      {!loadingResult && resultError !== null && (
        <ErrorState message={resultError} onRetry={fetchResult} />
      )}

      {!loadingResult && resultError === null && diseaseId === null && (
        <EmptyState
          title="Pilih penyakit dulu"
          description="Setelah penyakit dipilih, metode pengendalian yang tercatat akan ditampilkan."
        />
      )}

      {!loadingResult && result !== null && (
        <>
          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">
                  {result.plant?.label ?? "Tanaman"}
                  {result.plant?.scientificName !== null &&
                  result.plant?.scientificName !== undefined
                    ? ` · ${result.plant.scientificName}`
                    : ""}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold text-primary">
                  {result.disease.label}
                </h2>
              </div>
              <Badge tone={result.summary.total > 0 ? "success" : "warning"}>
                {result.summary.total} aksi spesifik
              </Badge>
            </div>

            <ControlSummary summary={result.summary} />

            {result.notes.length > 0 && (
              <ul className="space-y-1.5">
                {result.notes.map((note) => (
                  <li
                    key={note}
                    className="rounded-xl border border-border bg-surface-low p-2.5 text-xs leading-5 text-muted"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-2">
              <ModuleLink
                moduleId="m2-identifikasi-patogen"
                to={`/identifikasi-patogen?diseaseId=${encodeURIComponent(result.disease.id)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Lihat patogen
              </ModuleLink>
              {result.plant !== null && (
                <ModuleLink
                  moduleId="m4-kerentanan-fase"
                  to={`/kerentanan-fase?plantId=${encodeURIComponent(result.plant.id)}`}
                  className="btn-secondary min-h-10 px-3 text-xs"
                >
                  Kerentanan fase
                </ModuleLink>
              )}
              <ModuleLink
                moduleId="m3-rekomendasi-varietas"
                to={`/rekomendasi-varietas?plantId=${encodeURIComponent(result.plant?.id ?? "")}&diseaseId=${encodeURIComponent(result.disease.id)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi varietas
              </ModuleLink>
              <Link to="/diagnosis" className="btn-ghost min-h-10 px-3 text-xs">
                Diagnosis dengan gejala
              </Link>
            </div>
          </section>

          {result.controls.length === 0 ? (
            <EmptyState
              title="Belum ada pengendalian spesifik"
              description={
                result.summary.generalCount > 0
                  ? "Pengendalian umum tanaman ditampilkan di bawah."
                  : "Belum ada pengendalian tercatat untuk penyakit ini."
              }
            />
          ) : (
            groups.map((group) => (
              <ControlGroup
                key={group.key}
                label={group.label}
                controls={group.controls}
              />
            ))
          )}

          {result.generalControls.length > 0 &&
            (result.summary.fallbackUsed ? (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Pengendalian umum tanaman
                  </h2>
                  <span className="text-xs text-muted">
                    {result.summary.generalCount} aksi
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {result.generalControls.map((control) => (
                    <ControlCard key={control.iri} control={control} />
                  ))}
                </div>
              </section>
            ) : (
              <details className="rounded-2xl border border-border bg-surface p-4">
                <summary className="cursor-pointer text-sm font-semibold text-foreground">
                  Pengendalian umum tanaman (pendukung) ·{" "}
                  {result.summary.generalCount} aksi
                </summary>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {result.generalControls.map((control) => (
                    <ControlCard key={control.iri} control={control} />
                  ))}
                </div>
              </details>
            ))}
        </>
      )}
    </ModulePage>
  );
}
