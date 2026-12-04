import { CalendarRange, Leaf, ListChecks } from "lucide-react";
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
  const [searchParams] = useSearchParams();
  const plantId = searchParams.get("plantId");
  const phaseId = searchParams.get("phaseId");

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
  return (
    <ModulePage
      taskNo={4}
      label="Kerentanan Fase"
      status="partial"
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
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-12">
              <section className="card space-y-4 p-5 sm:p-6">
                <SectionHeader
                  icon={CalendarRange}
                  title="Peta fase pertumbuhan"
                  count={`${result.phases.length} fase`}
                  description="Fase yang dipilih ditandai. Untuk mengganti fase, gunakan tombol Ubah input."
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.phases.map((phase) => (
                    <PhaseCard
                      key={phase.id}
                      phase={phase}
                      selected={phaseId === phase.id}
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
                <section className="card space-y-4 p-5 sm:p-6">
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
                  <PhaseDiseaseList phase={selectedPhase} />
                </section>
              )}
            </div>

          </div>
        </>
      )}
    </ModulePage>
  );
}
