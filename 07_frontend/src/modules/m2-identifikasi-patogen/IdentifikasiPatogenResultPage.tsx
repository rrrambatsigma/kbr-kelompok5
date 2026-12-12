import {
  BookOpen,
  Bug,
  Leaf,
  Microscope,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { Badge } from "../../components/common/Badge";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { Spinner } from "../../components/common/Spinner";
import { friendlyApiError } from "../../utils/apiError";
import { ContextChips } from "../shared/ContextChips";
import { InfoAside } from "../shared/InfoAside";
import { ModuleHero } from "../shared/ModuleHero";
import { ModuleLink } from "../shared/ModuleLink";
import { ModulePage } from "../shared/ModulePage";
import { PathogenCard } from "../shared/PathogenCard";
import type { PathogenCardData } from "../shared/PathogenCard";
import { PathogenDetailDialog } from "../shared/PathogenDetailDialog";
import { ReferenceList } from "../shared/ReferenceList";
import { SectionHeader } from "../shared/SectionHeader";
import { StatStrip } from "../shared/StatStrip";
import { getPathogenIdentification } from "./api";
import { HostPlantList } from "./components/HostPlantList";
import { SymptomList } from "./components/SymptomList";
import type { PathogenIdentification } from "./types";

function inputHref(diseaseId: string | null, plantId: string | null): string {
  const params = new URLSearchParams();
  if (diseaseId !== null) {
    params.set("diseaseId", diseaseId);
  }
  if (plantId !== null) {
    params.set("plantId", plantId);
  }
  const query = params.toString();
  return query === "" ? "/identifikasi-patogen" : `/identifikasi-patogen?${query}`;
}

export function IdentifikasiPatogenResultPage() {
  const [searchParams] = useSearchParams();
  const diseaseId = searchParams.get("diseaseId");
  const plantId = searchParams.get("plantId");

  const [result, setResult] = useState<PathogenIdentification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPathogen, setSelectedPathogen] =
    useState<PathogenCardData | null>(null);

  useEffect(() => {
    if (diseaseId === null) {
      setResult(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getPathogenIdentification({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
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
  }, [diseaseId, plantId]);

  const retry = () => {
    if (diseaseId === null) {
      return;
    }
    setError(null);
    setLoading(true);
    getPathogenIdentification({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
    })
      .then(setResult)
      .catch((caught) => setError(friendlyApiError(caught)))
      .finally(() => setLoading(false));
  };

  const backToInput = inputHref(diseaseId, plantId);

  return (
    <ModulePage taskNo={2} label="Identifikasi Patogen" status="ready">
      <ModuleHero
        icon={Bug}
        eyebrow="Langkah 2 — Hasil"
        title={
          result === null
            ? "Hasil Identifikasi Patogen"
            : `Hasil: ${result.disease.label}`
        }
        description="Patogen penyebab, tanaman inang, gejala terkait, dan referensi untuk penyakit yang dipilih."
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
                  value: result.disease.plant?.label ?? "Tidak diketahui",
                  icon: Leaf,
                },
                { label: "Penyakit", value: result.disease.label, icon: Bug },
              ]}
            />
          ) : undefined
        }
      >
        {result !== null && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {result.meta.pathogenCount} patogen
            </span>
            {result.disease.severity !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/85">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Data keparahan tersedia
              </span>
            )}
          </div>
        )}
      </ModuleHero>

      {diseaseId === null && (
        <EmptyState
          title="Belum ada penyakit yang dipilih"
          description="Pilih penyakit terlebih dahulu di halaman input identifikasi patogen."
          action={
            <Link to="/identifikasi-patogen" className="btn-primary">
              Pilih penyakit
            </Link>
          }
        />
      )}

      {loading && <Spinner label="Memuat patogen" />}

      {!loading && error !== null && (
        <ErrorState message={error} onRetry={retry} />
      )}

      {!loading && error === null && result !== null && (
        <>
          <StatStrip
            items={[
              {
                label: "Patogen penyebab",
                value: result.meta.pathogenCount,
                icon: Bug,
              },
              {
                label: "Gejala terkait",
                value: result.meta.symptomCount,
                icon: Leaf,
              },
              {
                label: "Referensi",
                value: result.meta.referenceCount,
                icon: BookOpen,
              },
              {
                label: "Tanaman inang",
                value: result.hostPlants.length,
                icon: Leaf,
                tone: "success",
              },
            ]}
          />

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <section className="card space-y-4 p-5 sm:p-6">
                <SectionHeader
                  icon={Bug}
                  title="Patogen penyebab"
                  count={result.pathogens.length}
                  description="Setiap patogen ditampilkan dengan tipe dan penyakit terkait."
                />
                {result.pathogens.length === 0 ? (
                  <p className="text-sm text-muted">
                    Patogen belum tercatat untuk penyakit ini.
                  </p>
                ) : (
                  <div className="grid gap-4">
                    {result.pathogens.map((pathogen) => (
                      <PathogenCard
                        key={pathogen.id}
                        pathogen={pathogen}
                        onOpen={setSelectedPathogen}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="card space-y-4 p-5 sm:p-6">
                <SectionHeader
                  icon={Leaf}
                  title="Gejala terkait"
                  count={`${result.symptoms.length} gejala`}
                  description="Gejala dikelompokkan per bagian tanaman."
                />
                <SymptomList symptoms={result.symptoms} />
              </section>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <InfoAside icon={Microscope} title="Tentang penyakit" tone="accent">
                {result.disease.description !== null ? (
                  <p>{result.disease.description}</p>
                ) : (
                  <p>Deskripsi penyakit belum tersedia.</p>
                )}
                {result.disease.severity !== null && (
                  <div className="rounded-xl border border-warning/20 bg-warning/5 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-warning">
                      Dampak / tingkat keparahan
                    </p>
                    <p className="mt-1 text-xs leading-5 text-foreground">
                      {result.disease.severity}
                    </p>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <ModuleLink
                    moduleId="m3-rekomendasi-varietas"
                    to={`/rekomendasi-varietas/result?plantId=${encodeURIComponent(result.disease.plant?.id ?? "")}`}
                    className="btn-secondary min-h-10 px-3 text-xs"
                  >
                    Rekomendasi varietas
                  </ModuleLink>
                  <ModuleLink
                    moduleId="m5-rekomendasi-pengendalian"
                    to={`/rekomendasi-pengendalian/result?diseaseId=${encodeURIComponent(result.disease.id)}`}
                    className="btn-secondary min-h-10 px-3 text-xs"
                  >
                    Pengendalian
                  </ModuleLink>
                </div>
              </InfoAside>

              <section className="card space-y-4 p-5">
                <SectionHeader
                  icon={Leaf}
                  title="Tanaman inang"
                  count={result.hostPlants.length}
                />
                <HostPlantList plants={result.hostPlants} />
              </section>

              <section className="card space-y-4 p-5">
                <SectionHeader
                  icon={BookOpen}
                  title="Referensi"
                  count={result.references.length}
                />
                <ReferenceList references={result.references} />
              </section>

              {result.context.varietyLabel !== null && (
                <InfoAside icon={Leaf} title="Konteks varietas">
                  <p>
                    <strong className="text-foreground">
                      {result.context.varietyLabel}
                    </strong>
                    {result.context.note !== null
                      ? ` — ${result.context.note}`
                      : ""}
                  </p>
                </InfoAside>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/diagnosis" className="btn-ghost min-h-10 px-3 text-xs">
              Diagnosis dengan gejala
            </Link>
            <Badge tone="neutral">Sumber: TaniCare</Badge>
          </div>
        </>
      )}
      <PathogenDetailDialog
        pathogen={selectedPathogen}
        onClose={() => setSelectedPathogen(null)}
      />
    </ModulePage>
  );
}
