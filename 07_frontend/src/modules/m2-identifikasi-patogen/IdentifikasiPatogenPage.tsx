import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { Badge } from "../../components/common/Badge";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { PageHeader } from "../../components/common/PageHeader";
import { Spinner } from "../../components/common/Spinner";
import { listDiseases } from "../../services/api/diseases";
import { listPlants } from "../../services/api/plants";
import { listVarieties } from "../../services/api/varieties";
import type { DiseaseSummary, Plant, Variety } from "../../types/api";
import { friendlyApiError } from "../../utils/apiError";
import { ModuleLink } from "../shared/ModuleLink";
import { ModulePage } from "../shared/ModulePage";
import { OptionPicker } from "../shared/OptionPicker";
import { getPathogenIdentification } from "./api";
import { HostPlantList } from "./components/HostPlantList";
import { PathogenCard } from "./components/PathogenCard";
import { ReferenceList } from "./components/ReferenceList";
import { SymptomList } from "./components/SymptomList";
import type { PathogenIdentification } from "./types";

export function IdentifikasiPatogenPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [plants, setPlants] = useState<Plant[]>([]);
  const [diseases, setDiseases] = useState<DiseaseSummary[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);

  const [loadingLists, setLoadingLists] = useState(true);
  const [listsError, setListsError] = useState<string | null>(null);

  const [plantId, setPlantId] = useState<string | null>(
    searchParams.get("plantId")
  );
  const [diseaseId, setDiseaseId] = useState<string | null>(
    searchParams.get("diseaseId")
  );
  const [varietyId, setVarietyId] = useState<string | null>(
    searchParams.get("varietyId")
  );
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);
  const lastQueryDiseaseId = useRef<string | null>(
    searchParams.get("diseaseId")
  );

  const [result, setResult] = useState<PathogenIdentification | null>(null);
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

        const queryDiseaseId = searchParams.get("diseaseId");
        if (
          queryDiseaseId !== null &&
          !diseaseItems.some((disease) => disease.id === queryDiseaseId)
        ) {
          setDeepLinkError(
            `Penyakit pada tautan tidak ditemukan: ${queryDiseaseId}`
          );
          setDiseaseId(null);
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
    const queryDiseaseId = searchParams.get("diseaseId");
    if (queryDiseaseId === lastQueryDiseaseId.current) {
      return;
    }
    lastQueryDiseaseId.current = queryDiseaseId;
    setDiseaseId(queryDiseaseId);
    setDeepLinkError(null);
  }, [searchParams]);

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

  const filteredDiseases = useMemo(
    () =>
      diseases.filter(
        (disease) => plantId === null || disease.plantId === plantId
      ),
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
      setVarietyId(null);
    }
  }, [filteredDiseases, diseaseId, loadingLists, listsError]);

  const updateQuery = useCallback(
    (next: {
      plantId: string | null;
      diseaseId: string | null;
      varietyId: string | null;
    }) => {
      const params = new URLSearchParams();
      if (next.plantId !== null) {
        params.set("plantId", next.plantId);
      }
      if (next.diseaseId !== null) {
        params.set("diseaseId", next.diseaseId);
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
    setDiseaseId(null);
    setVarietyId(null);
    setDeepLinkError(null);
    updateQuery({ plantId: nextPlantId, diseaseId: null, varietyId: null });
  };

  const handleDiseaseChange = (nextDiseaseId: string) => {
    setDiseaseId(nextDiseaseId);
    setVarietyId(null);
    setDeepLinkError(null);
    updateQuery({
      plantId,
      diseaseId: nextDiseaseId,
      varietyId: null,
    });
  };

  const handleVarietyChange = (value: string) => {
    const nextVarietyId = value === "" ? null : value;
    setVarietyId(nextVarietyId);
    updateQuery({ plantId, diseaseId, varietyId: nextVarietyId });
  };

  useEffect(() => {
    if (diseaseId === null || loadingLists || listsError !== null) {
      if (!loadingLists) {
        setResult(null);
        setResultError(null);
      }
      return;
    }

    let cancelled = false;
    setLoadingResult(true);
    setResultError(null);

    getPathogenIdentification({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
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
  }, [diseaseId, plantId, varietyId, loadingLists, listsError]);

  const retryResult = () => {
    if (diseaseId === null) {
      return;
    }
    setResultError(null);
    setLoadingResult(true);
    getPathogenIdentification({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
      ...(varietyId === null ? {} : { varietyId }),
    })
      .then(setResult)
      .catch((error) => setResultError(friendlyApiError(error)))
      .finally(() => setLoadingResult(false));
  };

  return (
    <ModulePage taskNo={2} label="Identifikasi Patogen" status="ready">
      <PageHeader
        eyebrow="Modul Patogen"
        title="Identifikasi Patogen Penyebab"
        description="Pilih penyakit untuk melihat patogen penyebab, tipe patogen, tanaman inang, gejala, dan referensi."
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
              placeholder="Pilih penyakit untuk melihat patogen."
              searchPlaceholder="Cari penyakit…"
              loading={loadingLists}
              error={listsError}
              emptyLabel="Belum ada penyakit untuk filter ini."
              maxHeight="18rem"
            />
          </div>
        </div>

        {plantId !== null && (
          <label className="block max-w-md">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
              Varietas (konteks)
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
              Varietas tidak mengubah patogen penyebab.
            </span>
          </label>
        )}

        {deepLinkError !== null && (
          <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
            {deepLinkError}
          </p>
        )}
      </section>

      {loadingResult && <Spinner label="Memuat patogen" />}

      {!loadingResult && resultError !== null && (
        <ErrorState message={resultError} onRetry={retryResult} />
      )}

      {!loadingResult && resultError === null && diseaseId === null && (
        <EmptyState
          title="Pilih penyakit dulu"
          description="Setelah penyakit dipilih, daftar patogen penyebab akan ditampilkan di sini."
        />
      )}

      {!loadingResult && result !== null && (
        <>
          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">
                  {result.disease.plant?.label ?? "Tanaman"}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold text-primary">
                  {result.disease.label}
                </h2>
                {result.disease.englishName !== null && (
                  <p className="mt-1 text-sm italic text-muted">
                    {result.disease.englishName}
                  </p>
                )}
              </div>
              <Badge tone="success">
                {result.meta.pathogenCount} patogen
              </Badge>
            </div>

            {result.disease.description !== null && (
              <p className="text-sm leading-7 text-muted">
                {result.disease.description}
              </p>
            )}

            {result.disease.severity !== null && (
              <div className="rounded-xl bg-surface-low p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Dampak / tingkat keparahan
                </p>
                <p className="mt-1 text-sm leading-6 text-foreground">
                  {result.disease.severity}
                </p>
              </div>
            )}

            {result.context.varietyLabel !== null && (
              <p className="text-xs text-muted">
                Konteks varietas: <strong>{result.context.varietyLabel}</strong>
                {result.context.note !== null
                  ? ` — ${result.context.note}`
                  : ""}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <ModuleLink
                moduleId="m3-rekomendasi-varietas"
                to={`/rekomendasi-varietas?plantId=${encodeURIComponent(result.disease.plant?.id ?? "")}&diseaseId=${encodeURIComponent(result.disease.id)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi varietas
              </ModuleLink>
              <ModuleLink
                moduleId="m5-rekomendasi-pengendalian"
                to={`/rekomendasi-pengendalian?diseaseId=${encodeURIComponent(result.disease.id)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi pengendalian
              </ModuleLink>
              <Link
                to="/diagnosis"
                className="btn-ghost min-h-10 px-3 text-xs"
              >
                Diagnosis dengan gejala
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Patogen penyebab
            </h2>
            {result.pathogens.length === 0 ? (
              <p className="text-sm text-muted">
                Patogen belum tercatat untuk penyakit ini.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {result.pathogens.map((pathogen) => (
                  <PathogenCard key={pathogen.id} pathogen={pathogen} />
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="card space-y-3 p-5">
              <h2 className="font-heading text-base font-bold text-foreground">
                Tanaman inang
              </h2>
              <HostPlantList plants={result.hostPlants} />
            </section>

            <section className="card space-y-3 p-5">
              <h2 className="font-heading text-base font-bold text-foreground">
                Referensi
              </h2>
              <ReferenceList references={result.references} />
            </section>
          </div>

          <section className="card space-y-3 p-5">
            <h2 className="font-heading text-base font-bold text-foreground">
              Gejala terkait
            </h2>
            <SymptomList symptoms={result.symptoms} />
          </section>
        </>
      )}
    </ModulePage>
  );
}
