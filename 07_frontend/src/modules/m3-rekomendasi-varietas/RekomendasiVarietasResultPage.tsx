import {
  AlertTriangle,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  Sprout,
  Wrench,
} from "lucide-react";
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
import { getVarietyRecommendation } from "./api";
import { VarietyProfileCard } from "./components/VarietyProfileCard";
import type {
  EnvironmentAssessmentStatus,
  RekomendasiVarietasResult,
} from "./types";

function parseIds(values: string[]): string[] {
  return values
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter((value) => value !== "");
}

function assessmentLabel(status: EnvironmentAssessmentStatus): string {
  if (status === "sesuai") {
    return "Sesuai";
  }
  if (status === "sesuai_sebagian") {
    return "Sesuai sebagian";
  }
  if (status === "tidak_sesuai") {
    return "Kurang sesuai";
  }
  if (status === "tidak_tercatat") {
    return "Data tanaman belum tersedia";
  }
  return "Belum diisi";
}

function assessmentTone(status: EnvironmentAssessmentStatus): string {
  if (status === "sesuai") {
    return "border-secondary/30 bg-secondary/10 text-secondary";
  }
  if (status === "sesuai_sebagian") {
    return "border-info/30 bg-info/10 text-info";
  }
  if (status === "tidak_sesuai") {
    return "border-warning/30 bg-warning/10 text-warning";
  }
  return "border-border bg-surface-low text-muted";
}

function inputHref(
  plantId: string | null,
  conditionIds: string[],
  practiceIds: string[]
): string {
  const params = new URLSearchParams();
  if (plantId !== null) {
    params.set("plantId", plantId);
  }
  for (const id of conditionIds) {
    params.append("conditionIds", id);
  }
  for (const id of practiceIds) {
    params.append("practiceIds", id);
  }
  const query = params.toString();
  return query === "" ? "/rekomendasi-varietas" : `/rekomendasi-varietas?${query}`;
}

export function RekomendasiVarietasResultPage() {
  const [searchParams] = useSearchParams();
  const plantId = searchParams.get("plantId");
  const conditionIds = parseIds(searchParams.getAll("conditionIds"));
  const practiceIds = parseIds(searchParams.getAll("practiceIds"));

  const [result, setResult] = useState<RekomendasiVarietasResult | null>(null);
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

    getVarietyRecommendation({
      plantId,
      ...(conditionIds.length === 0 ? {} : { conditionIds }),
      ...(practiceIds.length === 0 ? {} : { practiceIds }),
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
  }, [plantId, conditionIds.join(","), practiceIds.join(",")]);

  const retry = () => {
    if (plantId === null) {
      return;
    }
    setError(null);
    setLoading(true);
    getVarietyRecommendation({
      plantId,
      ...(conditionIds.length === 0 ? {} : { conditionIds }),
      ...(practiceIds.length === 0 ? {} : { practiceIds }),
    })
      .then(setResult)
      .catch((caught) => setError(friendlyApiError(caught)))
      .finally(() => setLoading(false));
  };

  const backToInput = inputHref(plantId, conditionIds, practiceIds);

  return (
    <ModulePage
      taskNo={3}
      label="Rekomendasi Varietas"
      status="ready"
    >
      <ModuleHero
        icon={Sprout}
        eyebrow="Hasil"
        title={
          result === null
            ? "Hasil Rekomendasi Varietas"
            : `Rekomendasi Varietas ${result.plant.label}`
        }
        description="Rekomendasi varietas beserta karakteristik dan konteks lingkungan/budidaya."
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
                  icon: Sprout,
                },
              ]}
            />
          ) : undefined
        }
      >
        {result !== null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white">
            <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
            {result.summary.total} varietas
          </span>
        )}
      </ModuleHero>

      {plantId === null && (
        <EmptyState
          title="Belum ada tanaman yang dipilih"
          description="Pilih tanaman terlebih dahulu di halaman input rekomendasi varietas."
          action={
            <Link to="/rekomendasi-varietas" className="btn-primary">
              Pilih tanaman
            </Link>
          }
        />
      )}

      {loading && <Spinner label="Memuat rekomendasi varietas" />}

      {!loading && error !== null && (
        <ErrorState message={error} onRetry={retry} />
      )}

      {!loading && error === null && result !== null && (
        <>
          <section className="card space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Ringkasan input
                </h2>
                <p className="mt-1 text-[11px] leading-5 text-muted">
                  Angka lingkungan berasal dari data kebutuhan tanaman di
                  ontology. Intensitas praktik ditampilkan sebagai estimasi
                  kurasi pakar bila sumber belum mencantumkan frekuensi.
                </p>
              </div>
              <Link to={backToInput} className="btn-ghost min-h-9 px-3 text-xs">
                Ubah input
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface-low/40 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Lingkungan
                </p>
                <p className="mt-1 text-xs leading-5 text-foreground">
                  {result.context.conditions.length === 0
                    ? "Belum diisi."
                    : result.context.conditions
                        .map((condition) =>
                          condition.range
                            ? `${condition.label} (${condition.range.label})`
                            : condition.label
                        )
                        .join(", ")}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-low/40 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Budidaya
                </p>
                <p className="mt-1 text-xs leading-5 text-foreground">
                  {result.context.practices.length === 0
                    ? "Belum ada praktik yang dipilih."
                    : result.context.practices
                        .map((practice) =>
                          practice.frequency
                            ? `${practice.label} (${practice.frequency})`
                            : practice.label
                        )
                        .join(", ")}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="card space-y-3 p-5">
              <div className="flex items-center gap-2">
                <Leaf className="h-5 w-5 text-secondary" aria-hidden="true" />
                <h2 className="font-heading text-base font-bold text-foreground">
                  Kesesuaian lingkungan
                </h2>
              </div>
              {result.context.conditions.length === 0 ? (
                <p className="text-sm leading-6 text-muted">
                  Kuesioner lingkungan belum diisi. Isi kondisi lokasi untuk
                  melihat kesesuaian dan penyakit risiko.
                </p>
              ) : result.environmentAssessment.length === 0 ? (
                <p className="text-sm leading-6 text-muted">
                  Belum ada dimensi lingkungan yang bisa dinilai.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.environmentAssessment.map((item) => (
                    <li
                      key={item.key}
                      className="rounded-xl border border-border bg-surface-low/40 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {item.label}
                        </p>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${assessmentTone(item.status)}`}
                        >
                          {assessmentLabel(item.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        Input Anda:{" "}
                        {item.selected.length === 0
                          ? "belum diisi"
                          : item.selected
                              .map((condition) =>
                                condition.range
                                  ? `${condition.label} (${condition.range.label})`
                                  : condition.label
                              )
                              .join(", ")}
                      </p>
                      {item.status === "tidak_tercatat" ? (
                        <p className="text-[11px] leading-5 text-muted">
                          Data kebutuhan tanaman untuk dimensi ini belum
                          tersedia.
                        </p>
                      ) : item.status === "sesuai_sebagian" ||
                        item.status === "tidak_sesuai" ? (
                        <p className="text-[11px] leading-5 text-muted">
                          Kondisi tanaman:{" "}
                          {item.suitable
                            .map((condition) =>
                              condition.range
                                ? `${condition.label} (${condition.range.label})`
                                : condition.label
                            )
                            .join(", ")}
                        </p>
                      ) : null}
                      <div className="mt-2 rounded-lg bg-white/70 p-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                          Penjelasan
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-foreground">
                          {item.explanation}
                        </p>
                        {item.varietyImpact !== null &&
                          item.riskDiseases.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                              <span className="rounded-full border border-secondary/30 bg-secondary/10 px-2 py-0.5 text-secondary">
                                {item.varietyImpact.resistant} tahan
                              </span>
                              <span className="rounded-full border border-warning/30 bg-warning/10 px-2 py-0.5 text-warning">
                                {item.varietyImpact.susceptible} rentan
                              </span>
                              <span className="rounded-full border border-border bg-surface-low px-2 py-0.5 text-muted">
                                {item.varietyImpact.unknown} belum tercatat
                              </span>
                            </div>
                          )}
                        {item.rules.length > 0 && (
                          <p className="mt-1.5 text-[10px] leading-4 text-muted">
                            Dasar:{" "}
                            {item.rules
                              .map((rule) => rule.label)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card space-y-3 p-5">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className="h-5 w-5 text-warning"
                  aria-hidden="true"
                />
                <h2 className="font-heading text-base font-bold text-foreground">
                  Penyakit risiko lingkungan
                </h2>
              </div>
              {result.context.conditions.length === 0 ? (
                <p className="text-sm leading-6 text-muted">
                  Belum ada kondisi lingkungan yang dipilih.
                </p>
              ) : result.environmentRisk.length === 0 ? (
                <p className="text-sm leading-6 text-muted">
                  Belum ada penyakit risiko yang tertaut untuk kondisi
                  lingkungan yang dipilih.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.environmentRisk.map((disease) => (
                    <li
                      key={disease.iri}
                      className="rounded-xl border border-warning/20 bg-warning/5 p-3"
                    >
                      <p className="text-sm font-medium text-foreground">
                        {disease.label}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        Dipengaruhi:{" "}
                        {disease.conditions
                          .map((condition) => condition.label)
                          .join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {result.environmentRisk.length > 0 && (
                <p className="text-[10px] leading-4 text-muted">
                  Peringkat varietas memberi prioritas pada varietas yang tahan
                  terhadap penyakit risiko ini.
                </p>
              )}
            </section>
          </div>

          <section className="card space-y-3 p-5">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-secondary" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-foreground">
                Praktik budidaya
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface-low/40 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Sudah Anda terapkan
                </p>
                <p className="mt-1 text-xs leading-5 text-foreground">
                  {result.context.practices.length === 0
                    ? "Belum ada praktik yang dipilih."
                    : result.context.practices
                        .map((practice) =>
                          practice.frequency
                            ? `${practice.label} (${practice.frequency})`
                            : practice.label
                        )
                        .join(", ")}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-low/40 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Praktik anjuran tanaman
                </p>
                <p className="mt-1 text-xs leading-5 text-foreground">
                  {result.context.recommendedPractices.length === 0
                    ? "Belum ada praktik anjuran tercatat."
                    : result.context.recommendedPractices
                        .map((practice) =>
                          practice.frequency
                            ? `${practice.label} (${practice.frequency})`
                            : practice.label
                        )
                        .join(", ")}
                </p>
              </div>
            </div>
            <p className="text-[10px] leading-4 text-muted">
              Praktik budidaya ditampilkan sebagai konteks. Ontology belum
              menghubungkan praktik langsung ke varietas, sehingga praktik tidak
              mengubah peringkat.
            </p>
          </section>

          <div className="space-y-4">
            <SectionHeader
              icon={Sprout}
              title="Rekomendasi varietas"
              count={`${result.varieties.length} varietas`}
              description="Varietas yang sesuai untuk tanaman ini. Peringkat mempertimbangkan data varietas dan ketahanan terhadap penyakit risiko lingkungan."
            />
            {result.coverage.riskDiseases > 0 && (
              <div
                className={`rounded-xl border p-3 text-[11px] leading-5 ${
                  result.coverage.missingDiseases.length === 0
                    ? "border-secondary/20 bg-secondary/5 text-secondary"
                    : "border-warning/25 bg-warning/5 text-warning"
                }`}
              >
                <p className="font-semibold">
                  Data ketahanan tersedia untuk{" "}
                  {result.coverage.diseasesWithData} dari{" "}
                  {result.coverage.riskDiseases} penyakit risiko{" "}
                  {result.plant.label}.
                </p>
                {result.coverage.missingDiseases.length > 0 && (
                  <p className="mt-1">
                    Belum ada data varietas untuk:{" "}
                    {result.coverage.missingDiseases.join(", ")}.
                  </p>
                )}
              </div>
            )}
            {result.varieties.length === 0 ? (
              <EmptyState
                title="Belum ada varietas"
                description="Belum ada data varietas untuk tanaman ini."
              />
            ) : (
              <div className="grid gap-4">
                {result.varieties.map((variety, index) => (
                  <VarietyProfileCard
                    key={variety.id}
                    variety={variety}
                    rank={index + 1}
                    riskDiseases={result.environmentRisk}
                  />
                ))}
              </div>
            )}
          </div>

          {result.notes.length > 0 && (
            <section className="card space-y-2 p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 text-secondary"
                  aria-hidden="true"
                />
                <h2 className="font-heading text-sm font-bold text-foreground">
                  Catatan data
                </h2>
              </div>
              <ul className="space-y-1.5">
                {result.notes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-2 text-[11px] leading-5 text-muted"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </ModulePage>
  );
}
