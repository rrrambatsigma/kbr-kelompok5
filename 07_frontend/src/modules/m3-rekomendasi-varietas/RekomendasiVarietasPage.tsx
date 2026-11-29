import { useCallback, useEffect, useMemo, useState } from "react";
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
import { getVarietyRecommendation } from "./api";
import { VarietyCard } from "./components/VarietyCard";
import { VarietySummary } from "./components/VarietySummary";
import type { RekomendasiVarietasResult } from "./types";

export function RekomendasiVarietasPage() {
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

  const [result, setResult] = useState<RekomendasiVarietasResult | null>(null);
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
      plantId === null
        ? []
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

  const fetchResult = useCallback(() => {
    if (plantId === null || diseaseId === null) {
      return;
    }

    setLoadingResult(true);
    setResultError(null);

    getVarietyRecommendation({
      plantId,
      diseaseId,
      ...(varietyId === null ? {} : { varietyId }),
    })
      .then(setResult)
      .catch((error) => {
        setResult(null);
        setResultError(friendlyApiError(error));
      })
      .finally(() => setLoadingResult(false));
  }, [plantId, diseaseId, varietyId]);

  useEffect(() => {
    if (
      plantId === null ||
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

    getVarietyRecommendation({
      plantId,
      diseaseId,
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
  }, [plantId, diseaseId, varietyId, loadingLists, listsError]);

  return (
    <ModulePage
      taskNo={3}
      label="Rekomendasi Varietas"
      status="partial"
      statusNote="Hanya ketahanan penyakit; karakteristik belum tersedia"
    >
      <PageHeader
        eyebrow="Modul Varietas"
        title="Rekomendasi Varietas"
        description="Pilih tanaman dan penyakit untuk melihat varietas yang tahan, rentan, atau belum tercatat beserta bukti sumbernya."
      />

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-3">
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

          <div className="lg:col-span-2">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              Penyakit
            </p>
            <OptionPicker
              options={diseaseOptions}
              value={diseaseId}
              onChange={handleDiseaseChange}
              placeholder={
                plantId === null
                  ? "Pilih tanaman dulu."
                  : "Pilih penyakit untuk melihat varietas."
              }
              searchPlaceholder="Cari penyakit…"
              loading={loadingLists}
              error={listsError}
              emptyLabel={
                plantId === null
                  ? "Pilih tanaman dulu."
                  : "Belum ada penyakit untuk tanaman ini."
              }
              maxHeight="16rem"
            />
          </div>
        </div>

        {plantId !== null && (
          <label className="block max-w-md">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
              Varietas yang sedang ditanam (opsional)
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
              Hanya sebagai konteks; semua varietas tetap ditampilkan.
            </span>
          </label>
        )}

        {deepLinkError !== null && (
          <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
            {deepLinkError}
          </p>
        )}
      </section>

      {loadingResult && <Spinner label="Memuat rekomendasi varietas" />}

      {!loadingResult && resultError !== null && (
        <ErrorState message={resultError} onRetry={fetchResult} />
      )}

      {!loadingResult &&
        resultError === null &&
        (plantId === null || diseaseId === null) && (
          <EmptyState
            title="Pilih tanaman dan penyakit dulu"
            description="Setelah keduanya dipilih, daftar varietas beserta status ketahanannya akan ditampilkan."
          />
        )}

      {!loadingResult && result !== null && (
        <>
          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">
                  {result.plant.label}
                  {result.plant.scientificName !== null
                    ? ` · ${result.plant.scientificName}`
                    : ""}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold text-primary">
                  {result.disease.label}
                </h2>
              </div>
              <Badge
                tone={result.summary.hasResistantData ? "success" : "warning"}
              >
                {result.summary.resistant} varietas tahan
              </Badge>
            </div>

            {result.plant.growthConditions.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Kondisi tumbuh tanaman (konteks)
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {result.plant.growthConditions.map((condition) => (
                    <Badge key={condition.id} tone="success">
                      {condition.label}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <VarietySummary summary={result.summary} />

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
              <ModuleLink
                moduleId="m5-rekomendasi-pengendalian"
                to={`/rekomendasi-pengendalian?diseaseId=${encodeURIComponent(result.disease.id)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi pengendalian
              </ModuleLink>
              <Link to="/diagnosis" className="btn-ghost min-h-10 px-3 text-xs">
                Diagnosis dengan gejala
              </Link>
            </div>
          </section>

          {result.varieties.length === 0 ? (
            <EmptyState
              title="Belum ada varietas"
              description="Knowledge base belum mencatat varietas untuk tanaman ini."
            />
          ) : (
            <div className="space-y-6">
              {(
                [
                  {
                    key: "tahan",
                    title: "Varietas tahan",
                    items: result.varieties.filter(
                      (variety) => variety.resistance === "tahan"
                    ),
                  },
                  {
                    key: "tidak_tercatat",
                    title: "Tidak tercatat",
                    items: result.varieties.filter(
                      (variety) => variety.resistance === "tidak_tercatat"
                    ),
                  },
                  {
                    key: "rentan",
                    title: "Varietas rentan",
                    items: result.varieties.filter(
                      (variety) => variety.resistance === "rentan"
                    ),
                  },
                ] as const
              ).map((group) =>
                group.items.length === 0 ? null : (
                  <section key={group.key} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-lg font-bold text-foreground">
                        {group.title}
                      </h2>
                      <span className="text-xs text-muted">
                        {group.items.length} varietas
                      </span>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {group.items.map((variety) => (
                        <VarietyCard
                          key={variety.id}
                          variety={variety}
                          selected={result.context.varietyId === variety.id}
                        />
                      ))}
                    </div>
                  </section>
                )
              )}
            </div>
          )}
        </>
      )}
    </ModulePage>
  );
}
