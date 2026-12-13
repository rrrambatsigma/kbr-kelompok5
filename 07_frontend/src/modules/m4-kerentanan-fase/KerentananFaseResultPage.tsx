import { CalendarRange, Leaf, ListChecks, Microscope } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { Spinner } from "../../components/common/Spinner";
import { friendlyApiError } from "../../utils/apiError";
import { ContextChips } from "../shared/ContextChips";
import { ModuleHero } from "../shared/ModuleHero";
import { ModulePage } from "../shared/ModulePage";
import { SectionHeader } from "../shared/SectionHeader";
import { getPhaseVulnerability } from "./api";
import { PhaseCard } from "./components/PhaseCard";
import { PhaseDiseaseList } from "./components/PhaseDiseaseList";
import { phaseWindowLabel } from "./format";
import type { KerentananFaseResult } from "./types";

function inputHref(plantId: string | null, phaseId: string | null): string {
  const params = new URLSearchParams();
  if (plantId !== null) {
    params.set("plantId", plantId);
  }
  if (phaseId !== null) {
    params.set("phaseId", phaseId);
  }
  const query = params.toString();
  return query === "" ? "/kerentanan-fase" : `/kerentanan-fase?${query}`;
}

export function KerentananFaseResultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const plantId = searchParams.get("plantId");
  const phaseId = searchParams.get("phaseId");
  const diseaseId = searchParams.get("diseaseId");

  const [result, setResult] = useState<KerentananFaseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (plantId === null) {
      setResult(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getPhaseVulnerability({
      plantId,
      ...(phaseId === null ? {} : { phaseId }),
    })
      .then((data) => {
        if (!cancelled) {
          setResult(data);
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setResult(null);
          setError(friendlyApiError(caught));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plantId, phaseId]);

  useEffect(() => {
    if (
      result === null ||
      diseaseId === null ||
      phaseId !== null ||
      plantId === null
    ) {
      return;
    }

    const phase = result.phases.find((item) =>
      item.diseases.some(
        (disease) => disease.id === diseaseId || disease.iri === diseaseId
      )
    );
    if (phase === undefined) {
      return;
    }

    const params = new URLSearchParams(searchParams);
    params.set("plantId", plantId);
    params.set("phaseId", phase.id);
    setSearchParams(params, { replace: true });
  }, [result, diseaseId, phaseId, plantId, searchParams, setSearchParams]);

  const retry = () => {
    if (plantId === null) {
      return;
    }
    setError(null);
    setLoading(true);
    getPhaseVulnerability({
      plantId,
      ...(phaseId === null ? {} : { phaseId }),
    })
      .then(setResult)
      .catch((caught) => setError(friendlyApiError(caught)))
      .finally(() => setLoading(false));
  };

  const backToInput = inputHref(plantId, phaseId);
  const selectedPhase =
    result?.selectedPhase ??
    result?.phases.find((phase) => phase.id === phaseId) ??
    null;
  const selectedWindow =
    selectedPhase === null ? null : phaseWindowLabel(selectedPhase);
  const contextDisease =
    diseaseId === null
      ? null
      : (result?.phases
          .flatMap((phase) => phase.diseases)
          .find(
            (disease) => disease.id === diseaseId || disease.iri === diseaseId
          ) ?? null);

  useEffect(() => {
    if (loading || selectedPhase === null || diseaseId === null) {
      return;
    }

    const target =
      document.getElementById(`penyakit-${diseaseId}`) ??
      document.getElementById(`fase-${selectedPhase.id}`);
    if (target === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      const top =
        target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [loading, selectedPhase?.id, diseaseId]);

  const selectPhase = (nextPhaseId: string) => {
    if (plantId === null) {
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.set("plantId", plantId);
    params.set("phaseId", nextPhaseId);
    params.delete("diseaseId");
    setSearchParams(params);
  };
  return (
    <ModulePage
      taskNo={4}
      label="Kerentanan Fase"
      status="ready"
    >
      <ModuleHero
        icon={CalendarRange}
        eyebrow="Langkah 2 — Hasil"
        title={
          result === null
            ? "Hasil Kerentanan per Fase"
            : `Kerentanan ${result.plant.label} per Fase`
        }
        description="Penyakit, patogen, gejala utama, dan dampak pada fase pertumbuhan yang dipilih."
        actions={
          <Link
            to={backToInput}
            className="btn bg-white text-primary hover:bg-surface-low"
          >
            Ubah input
          </Link>
        }
        chips={
          result !== null ? (
            <ContextChips
              items={[
                {
                  label: "Tanaman",
                  value: result.plant.label,
                  icon: Leaf,
                },
                {
                  label: "Fase",
                  value:
                    selectedPhase === null
                      ? "Belum dipilih"
                      : selectedWindow === null
                        ? selectedPhase.label
                        : `${selectedPhase.label} · ${selectedWindow}`,
                  icon: CalendarRange,
                },
                ...(contextDisease !== null
                  ? [
                      {
                        label: "Penyakit",
                        value: contextDisease.label,
                        icon: Microscope,
                      },
                    ]
                  : []),
              ]}
            />
          ) : undefined
        }
      >
        {result !== null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedPhase?.diseaseCount ?? 0} penyakit pada fase terpilih
          </span>
        )}
      </ModuleHero>

      {plantId === null && (
        <EmptyState
          title="Belum ada tanaman yang dipilih"
          description="Pilih tanaman dan fase pertumbuhan terlebih dahulu di halaman input kerentanan fase."
          action={
            <Link to="/kerentanan-fase" className="btn-primary">
              Pilih tanaman dan fase
            </Link>
          }
        />
      )}

      {loading && <Spinner label="Memuat kerentanan fase" />}

      {!loading && error !== null && (
        <ErrorState message={error} onRetry={retry} />
      )}

      {!loading && error === null && result !== null && (
        <>
          {diseaseId !== null && contextDisease === null && (
            <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs leading-5 text-warning">
              Penyakit dari tautan belum memiliki relasi fase pada tanaman ini.
              Pilih fase secara manual di bawah.
            </p>
          )}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-12">
              <section className="card space-y-4 p-5 sm:p-6">
                <SectionHeader
                  icon={CalendarRange}
                  title="Peta fase pertumbuhan"
                  count={`${result.phases.length} fase`}
                  description="Klik kartu fase untuk melihat penyakit yang berpotensi menyerang pada fase tersebut."
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.phases.map((phase) => (
                    <PhaseCard
                      key={phase.id}
                      phase={phase}
                      selected={phaseId === phase.id}
                      onSelect={() => selectPhase(phase.id)}
                    />
                  ))}
                </div>
              </section>

              {selectedPhase === null ? (
                <EmptyState
                  title="Pilih fase pertumbuhan"
                  description="Klik salah satu fase di atas untuk melihat penyakit yang berpotensi menyerang."
                />
              ) : (
                <section
                  id={`fase-${selectedPhase.id}`}
                  className="card space-y-4 p-5 sm:p-6"
                >
                  <SectionHeader
                    icon={Leaf}
                    title={`Penyakit pada ${selectedPhase.label}`}
                    count={`${selectedPhase.diseaseCount} penyakit`}
                    description={
                      [selectedWindow, selectedPhase.description]
                        .filter((item): item is string => item !== null)
                        .join(" · ") || undefined
                    }
                  />
                  <PhaseDiseaseList
                    phase={selectedPhase}
                    highlightDiseaseId={diseaseId}
                  />
                </section>
              )}
            </div>

          </div>
        </>
      )}
    </ModulePage>
  );
}
