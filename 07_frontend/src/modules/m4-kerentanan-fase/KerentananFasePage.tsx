import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { PageHeader } from "../../components/common/PageHeader";
import { Spinner } from "../../components/common/Spinner";
import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import type { Plant, Variety } from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { ModulePage } from "../shared/ModulePage";
import { getPhaseVulnerability } from "./api";
import { PhaseCard } from "./components/PhaseCard";
import { PhaseDiseaseList } from "./components/PhaseDiseaseList";
import type { KerentananFaseResult } from "./types";

export function KerentananFasePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [listsError, setListsError] = useState<string | null>(null);

  const [plantId, setPlantId] = useState<string | null>(
    searchParams.get("plantId")
  );
  const [phaseId, setPhaseId] = useState<string | null>(
    searchParams.get("phaseId")
  );
  const [varietyId, setVarietyId] = useState<string | null>(
    searchParams.get("varietyId")
  );
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  const [result, setResult] = useState<KerentananFaseResult | null>(null);
  const [loadingResult, setLoadingResult] = useState(false);
  const [resultError, setResultError] = useState<string | null>(null);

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
      setVarieties([]);
      return;
    }

    let cancelled = false;
    listVarieties(plantId)
      .then((items) => {
        if (!cancelled) {
          setVarieties(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setListsError(friendlyApiError(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId]);

  useEffect(() => {
    if (
      varietyId !== null &&
      !varieties.some((variety) => variety.id === varietyId)
    ) {
      setVarietyId(null);
    }
  }, [varieties, varietyId]);

  const updateQuery = useCallback(
    (next: {
      plantId: string | null;
      phaseId: string | null;
      varietyId: string | null;
    }) => {
      const params = new URLSearchParams();
      if (next.plantId !== null) {
        params.set("plantId", next.plantId);
      }
      if (next.phaseId !== null) {
        params.set("phaseId", next.phaseId);
      }
      if (next.varietyId !== null) {
        params.set("varietyId", next.varietyId);
      }
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const handlePlantChange = (value: string) => {
    const nextPlantId = value === "" ? null : value;
    setPlantId(nextPlantId);
    setPhaseId(null);
    setVarietyId(null);
    setDeepLinkError(null);
    updateQuery({ plantId: nextPlantId, phaseId: null, varietyId: null });
  };

  const handlePhaseChange = (nextPhaseId: string) => {
    setPhaseId(nextPhaseId);
    setDeepLinkError(null);
    updateQuery({ plantId, phaseId: nextPhaseId, varietyId });
  };

  const handleVarietyChange = (value: string) => {
    const nextVarietyId = value === "" ? null : value;
    setVarietyId(nextVarietyId);
    updateQuery({ plantId, phaseId, varietyId: nextVarietyId });
  };

  const fetchResult = useCallback(() => {
    if (plantId === null) {
      return;
    }

    setLoadingResult(true);
    setResultError(null);

    getPhaseVulnerability({
      plantId,
      ...(varietyId === null ? {} : { varietyId }),
    })
      .then(setResult)
      .catch((error) => {
        setResult(null);
        setResultError(friendlyApiError(error));
      })
      .finally(() => setLoadingResult(false));
  }, [plantId, varietyId]);

  useEffect(() => {
    if (plantId === null || loadingLists || listsError !== null) {
      if (!loadingLists) {
        setResult(null);
        setResultError(null);
      }
      return;
    }

    let cancelled = false;
    setLoadingResult(true);
    setResultError(null);

    getPhaseVulnerability({
      plantId,
      ...(varietyId === null ? {} : { varietyId }),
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
  }, [plantId, varietyId, loadingLists, listsError]);

  useEffect(() => {
    if (result === null || phaseId === null) {
      return;
    }

    if (!result.phases.some((phase) => phase.id === phaseId)) {
      setPhaseId(null);
      setDeepLinkError(`Fase pada tautan tidak ditemukan: ${phaseId}`);
    }
  }, [result, phaseId]);

  const selectedPhase = useMemo(
    () => result?.phases.find((phase) => phase.id === phaseId) ?? null,
    [result, phaseId]
  );

  return (
    <ModulePage
      taskNo={4}
      label="Kerentanan Fase"
      status="partial"
      statusNote="Data fase baru sebagian (11/53 penyakit)"
    >
      <PageHeader
        eyebrow="Modul Fase"
        title="Kerentanan Penyakit per Fase"
        description="Pilih tanaman dan fase pertumbuhan untuk melihat penyakit yang berpotensi menyerang pada fase tersebut."
      />

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
              Tanaman
            </span>
            <select
              className="select"
              value={plantId ?? ""}
              onChange={(event) => handlePlantChange(event.target.value)}
              disabled={loadingLists}
            >
              <option value="">Pilih tanaman</option>
              {plants.map((plant) => (
                <option key={plant.id} value={plant.id}>
                  {plant.label}
                </option>
              ))}
            </select>
          </label>

          {plantId !== null && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                Varietas (konteks, opsional)
              </span>
              <select
                className="select"
                value={varietyId ?? ""}
                onChange={(event) => handleVarietyChange(event.target.value)}
              >
                <option value="">Tanpa varietas</option>
                {varieties.map((variety) => (
                  <option key={variety.id} value={variety.id}>
                    {variety.label}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[11px] text-muted">
                Kerentanan fase masih level tanaman, belum per varietas.
              </span>
            </label>
          )}
        </div>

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
      </section>

      {loadingResult && <Spinner label="Memuat kerentanan fase" />}

      {!loadingResult && resultError !== null && (
        <ErrorState message={resultError} onRetry={fetchResult} />
      )}

      {!loadingResult &&
        resultError === null &&
        plantId === null && (
          <EmptyState
            title="Pilih tanaman dulu"
            description="Setelah tanaman dipilih, enam fase pertumbuhan dan jumlah penyakitnya akan ditampilkan."
          />
        )}

      {!loadingResult && result !== null && (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Fase pertumbuhan {result.plant.label}
              </h2>
              {result.plant.scientificName !== null && (
                <span className="text-xs italic text-muted">
                  {result.plant.scientificName}
                </span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {result.phases.map((phase) => (
                <PhaseCard
                  key={phase.id}
                  phase={phase}
                  selected={phaseId === phase.id}
                  onSelect={() => handlePhaseChange(phase.id)}
                />
              ))}
            </div>
          </section>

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

          {phaseId === null ? (
            <EmptyState
              title="Pilih fase pertumbuhan"
              description="Klik salah satu fase di atas untuk melihat penyakit yang berpotensi menyerang."
            />
          ) : (
            selectedPhase !== null && (
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Penyakit pada {selectedPhase.label}
                  </h2>
                  <span className="text-xs text-muted">
                    {selectedPhase.diseaseCount} penyakit
                  </span>
                </div>
                <PhaseDiseaseList phase={selectedPhase} />
              </section>
            )
          )}
        </>
      )}
    </ModulePage>
  );
}
