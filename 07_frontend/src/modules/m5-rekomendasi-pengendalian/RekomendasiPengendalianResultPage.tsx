import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FlaskConical,
  Layers,
  Leaf,
  ShieldCheck,
  Sprout,
} from "lucide-react";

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
import { SectionHeader } from "../shared/SectionHeader";
import { getControlRecommendation } from "./api";
import { ControlCard } from "./components/ControlCard";
import { ControlGroup } from "./components/ControlGroup";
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

function inputHref(diseaseId: string | null, plantId: string | null): string {
  const params = new URLSearchParams();
  if (plantId !== null) {
    params.set("plantId", plantId);
  }
  if (diseaseId !== null) {
    params.set("diseaseId", diseaseId);
  }
  const query = params.toString();
  return query === ""
    ? "/rekomendasi-pengendalian"
    : `/rekomendasi-pengendalian?${query}`;
}

export function RekomendasiPengendalianResultPage() {
  const [searchParams] = useSearchParams();
  const plantId = searchParams.get("plantId");
  const diseaseId = searchParams.get("diseaseId");

  const [result, setResult] =
    useState<RekomendasiPengendalianResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (diseaseId === null) {
      setResult(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getControlRecommendation({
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
    getControlRecommendation({
      diseaseId,
      ...(plantId === null ? {} : { plantId }),
    })
      .then(setResult)
      .catch((caught) => setError(friendlyApiError(caught)))
      .finally(() => setLoading(false));
  };

  const groups = useMemo(
    () => (result === null ? [] : groupControls(result.controls)),
    [result]
  );

  const backToInput = inputHref(diseaseId, plantId);

  return (
    <ModulePage
      taskNo={5}
      label="Rekomendasi Pengendalian"
      status="ready"
    >
      <ModuleHero
        icon={ShieldCheck}
        eyebrow="Langkah 2 — Hasil"
        title={
          result === null
            ? "Hasil Rekomendasi Pengendalian"
            : `Pengendalian ${result.disease.label}`
        }
        description="Metode pengendalian per tipe, deskripsi, dan bukti sumber untuk penyakit yang dipilih."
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
                  value: result.plant?.label ?? "Tidak diketahui",
                  icon: Sprout,
                },
                {
                  label: "Penyakit",
                  value: result.disease.label,
                  icon: ShieldCheck,
                },
              ]}
            />
          ) : undefined
        }
      >
        {result !== null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {result.summary.total} aksi spesifik
          </span>
        )}
      </ModuleHero>

      {diseaseId === null && (
        <EmptyState
          title="Belum ada penyakit yang dipilih"
          description="Pilih penyakit terlebih dahulu di halaman input rekomendasi pengendalian."
          action={
            <Link to="/rekomendasi-pengendalian" className="btn-primary">
              Pilih penyakit
            </Link>
          }
        />
      )}

      {loading && <Spinner label="Memuat rekomendasi pengendalian" />}

      {!loading && error !== null && (
        <ErrorState message={error} onRetry={retry} />
      )}

      {!loading && error === null && result !== null && (
        <>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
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
                  <section className="card space-y-4 p-5 sm:p-6">
                    <SectionHeader
                      icon={Leaf}
                      title="Pengendalian umum tanaman"
                      count={`${result.summary.generalCount} aksi`}
                      description="Tindakan pendukung untuk tanaman ini."
                    />
                    <div className="grid gap-4 md:grid-cols-2">
                      {result.generalControls.map((control) => (
                        <ControlCard key={control.iri} control={control} />
                      ))}
                    </div>
                  </section>
                ) : (
                  <section className="card space-y-4 p-5 sm:p-6">
                    <SectionHeader
                      icon={Leaf}
                      title="Pengendalian umum tanaman"
                      count={`${result.summary.generalCount} aksi`}
                      description="Pendukung, bukan pengganti pengendalian spesifik."
                    />
                    <details className="rounded-2xl border border-border bg-surface-low/50 p-4">
                      <summary className="cursor-pointer text-sm font-semibold text-foreground">
                        Tampilkan pengendalian umum
                      </summary>
                      <div className="mt-3 grid gap-4 md:grid-cols-2">
                        {result.generalControls.map((control) => (
                          <ControlCard key={control.iri} control={control} />
                        ))}
                      </div>
                    </details>
                  </section>
                ))}
            </div>

            <div className="space-y-5 lg:col-span-4">
              <InfoAside icon={FlaskConical} title="Tipe pengendalian">
                <div className="flex flex-wrap gap-2">
                  {groups.map((group) => (
                    <Badge key={group.key} tone="neutral">
                      {group.label}: {group.controls.length}
                    </Badge>
                  ))}
                  {groups.length === 0 && (
                    <span className="text-xs">Belum ada tipe tercatat.</span>
                  )}
                </div>
              </InfoAside>

              <InfoAside icon={Layers} title="Modul terkait">
                <div className="flex flex-col gap-2">
                  <ModuleLink
                    moduleId="m2-identifikasi-patogen"
                    to={`/identifikasi-patogen/result?diseaseId=${encodeURIComponent(result.disease.id)}`}
                    className="btn-secondary min-h-10 px-3 text-xs"
                  >
                    Lihat patogen
                  </ModuleLink>
                  {result.plant !== null && (
                    <ModuleLink
                      moduleId="m4-kerentanan-fase"
                      to={`/kerentanan-fase/result?plantId=${encodeURIComponent(result.plant.id)}`}
                      className="btn-secondary min-h-10 px-3 text-xs"
                    >
                      Kerentanan fase
                    </ModuleLink>
                  )}
                  <ModuleLink
                    moduleId="m3-rekomendasi-varietas"
                    to={`/rekomendasi-varietas/result?plantId=${encodeURIComponent(result.plant?.id ?? "")}`}
                    className="btn-secondary min-h-10 px-3 text-xs"
                  >
                    Rekomendasi varietas
                  </ModuleLink>
                  <Link
                    to="/diagnosis"
                    className="btn-ghost min-h-10 px-3 text-xs"
                  >
                    Diagnosis dengan gejala
                  </Link>
                </div>
              </InfoAside>
            </div>
          </div>
        </>
      )}
    </ModulePage>
  );
}
