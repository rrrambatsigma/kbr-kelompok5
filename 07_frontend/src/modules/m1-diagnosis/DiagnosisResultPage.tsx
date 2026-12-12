import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Leaf,
  Microscope,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { EntityPhoto } from "../../components/common/EntityPhoto";
import { PageHeader } from "../../components/common/PageHeader";
import { getDisease } from "../../services/api/diseases";
import type {
  Control,
  DiseaseDetail,
  EntityImage,
  RiskFactor,
} from "../../types/api";
import {
  categoryLabel,
  formatRiskFactorLabel,
} from "../../utils/format";
import { ModuleLink } from "../shared/ModuleLink";
import { ModulePage } from "../shared/ModulePage";
import { useDiagnosis } from "./DiagnosisContext";
import type { DiagnosisCandidate, ReasoningEvidence } from "./types";

function evidenceLabel(evidence: ReasoningEvidence): string {
  if (evidence.type === "canonical") {
    return `Cocok melalui konsep ${evidence.canonicalSymptomLabel ?? "kanonik"}`;
  }
  return "Cocok persis dengan pengamatan";
}

function EvidenceRow({
  evidence,
  definition,
  image,
}: {
  evidence: ReasoningEvidence;
  definition: string | null;
  image: EntityImage | null;
}) {
  return (
    <li className="flex items-start gap-2 rounded-xl border border-border bg-white p-3">
      {image && (
        <EntityPhoto
          image={image}
          alt={`Gejala ${evidence.symptomLabel}`}
          className="h-11 w-11 shrink-0"
          rounded="rounded-lg"
          fallback={<Leaf className="h-4 w-4" aria-hidden="true" />}
        />
      )}
      {evidence.type === "exact" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
      ) : (
        <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          {evidence.symptomLabel}
        </p>
        {definition && (
          <p className="mt-0.5 text-[11px] leading-5 text-muted">
            {definition}
          </p>
        )}
        <p className="mt-0.5 text-[11px] text-muted">{evidenceLabel(evidence)}</p>
      </div>
    </li>
  );
}

function CandidateCard({
  candidate,
  rank,
}: {
  candidate: DiagnosisCandidate;
  rank: number;
}) {
  return (
    <article className="card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-low font-mono text-xs font-bold text-primary">
            {rank}
          </span>
          <div>
            <h3 className="font-heading text-sm font-bold leading-5 text-foreground">
              {candidate.label}
            </h3>
            <p className="mt-0.5 text-[11px] text-muted">
              {categoryLabel(candidate.category)}
            </p>
          </div>
        </div>
        <Badge tone={candidate.matchedCount === candidate.selectedCount ? "success" : "neutral"}>
          {candidate.matchedCount}/{candidate.selectedCount} gejala
        </Badge>
      </div>
      <p className="line-clamp-2 text-xs leading-5 text-muted">
        {candidate.explanation}
      </p>
      <Link
        to={`/knowledge-base/${encodeURIComponent(candidate.diseaseId)}`}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:text-primary"
      >
        Lihat detail penyakit
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </Link>
    </article>
  );
}

export function DiagnosisResultPage() {
  const navigate = useNavigate();
  const { draft, result, reset } = useDiagnosis();
  const [detail, setDetail] = useState<DiseaseDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const topCandidate = result?.candidates[0] ?? null;

  useEffect(() => {
    if (topCandidate === null) {
      setDetail(null);
      return;
    }

    let cancelled = false;
    setDetailLoading(true);

    getDisease(topCandidate.diseaseId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDetail(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDetailLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [topCandidate?.diseaseId]);

  const controls: Control[] = useMemo(() => {
    if (detail !== null && detail.controls.length > 0) {
      return detail.controls;
    }
    return (topCandidate?.controls ?? []).map((control) => ({
      ...control,
      description: null,
    }));
  }, [detail, topCandidate]);

  const riskFactors: RiskFactor[] = useMemo(() => {
    const candidateFactors = topCandidate?.riskFactors ?? [];
    const detailFactors = detail?.riskFactors ?? [];
    const detailById = new Map(detailFactors.map((factor) => [factor.id, factor]));
    const source = candidateFactors.length > 0 ? candidateFactors : detailFactors;
    const seen = new Set<string>();

    return source
      .filter((factor) => {
        if (seen.has(factor.id)) {
          return false;
        }
        seen.add(factor.id);
        return true;
      })
      .map(
        (factor) =>
          detailById.get(factor.id) ?? {
            ...factor,
            category: null,
            description: null,
            evidence: null,
          }
      );
  }, [detail, topCandidate]);

  const symptomsById = useMemo(() => {
    const symptoms = new Map<
      string,
      NonNullable<typeof result>["input"]["symptoms"][number]
    >();
    for (const symptom of result?.input.symptoms ?? []) {
      symptoms.set(symptom.id, symptom);
    }
    return symptoms;
  }, [result]);

  const representativeSymptom = useMemo(() => {
    for (const evidence of topCandidate?.evidence ?? []) {
      const symptom = symptomsById.get(evidence.symptomId);
      if (symptom?.image) {
        return symptom;
      }
    }
    return null;
  }, [symptomsById, topCandidate]);

  if (result === null || topCandidate === null) {
    return (
      <ModulePage taskNo={1} label="Diagnosis" status="ready">
        <EmptyState
          title="Belum ada hasil diagnosis"
          description="Lakukan diagnosis terlebih dahulu. Halaman ini menampilkan hasil diagnosis yang tersedia."
          icon={<Stethoscope className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link to="/diagnosis" className="btn-primary">
              Mulai Diagnosis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      </ModulePage>
    );
  }

  const pathogen = detail?.pathogens[0] ?? null;
  const remaining = result.candidates.slice(1);
  const degraded = result.reasoning.status === "DEGRADED";

  return (
    <ModulePage taskNo={1} label="Diagnosis" status="ready">
      <PageHeader
        eyebrow="Hasil Diagnosis"
        title="Hasil Diagnosis & Rekomendasi Penanganan"
        description="Berdasarkan tanaman dan gejala yang dipilih, berikut kemungkinan penyakit beserta bukti dan pengendaliannya."
        actions={
          <Button variant="secondary" onClick={() => window.print()}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Cetak / PDF
          </Button>
        }
      />

      {degraded && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/25 bg-warning/5 p-4 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Sebagian informasi mungkin belum lengkap. Hasil diagnosis tetap
            ditampilkan untuk membantu pemeriksaan awal.
          </p>
        </div>
      )}

      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Data diagnosis
          </span>
          {draft.plant?.image && (
            <EntityPhoto
              image={draft.plant.image}
              alt={`Tanaman ${draft.plant.label}`}
              className="h-11 w-11"
              rounded="rounded-lg"
              fallback={<Leaf className="h-4 w-4" aria-hidden="true" />}
            />
          )}
          <Badge tone="neutral">
            <Leaf className="h-3 w-3" aria-hidden="true" />
            {draft.plant?.label ?? result.input.plantLabel ?? result.input.plantId}
          </Badge>
          {result.input.varietyLabel !== null && (
            <Badge tone="neutral">
              <Leaf className="h-3 w-3" aria-hidden="true" />
              Varietas: {result.input.varietyLabel}
            </Badge>
          )}
          <Badge tone="neutral">{result.input.symptoms.length} gejala</Badge>
          <Badge tone="neutral">
            {result.input.topN} kemungkinan ditampilkan
          </Badge>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {result.input.symptoms.map((symptom) => (
            <div
              key={symptom.id}
              className="flex items-start gap-2 rounded-xl bg-surface-low px-3 py-2 text-[11px] text-foreground"
            >
              {symptom.image && (
                <EntityPhoto
                  image={symptom.image}
                  alt={`Gejala ${symptom.label}`}
                  className="h-11 w-11 shrink-0"
                  rounded="rounded-lg"
                  fallback={<Leaf className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              )}
              <span className="min-w-0">
                <span className="block font-medium">{symptom.label}</span>
                {symptom.definition && (
                  <span className="mt-0.5 block leading-5 text-muted">
                    {symptom.definition}
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Sebaran kategori penyakit
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(result.reasoning.categoryCounts ?? {})
            .filter(([, count]) => count > 0)
            .sort((left, right) => right[1] - left[1])
            .map(([category, count]) => (
              <span
                key={category}
                className="rounded-lg bg-surface-low px-2.5 py-1 text-[11px] text-foreground"
              >
                {categoryLabel(category)}: <strong>{count}</strong>
              </span>
            ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="card space-y-5 p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="danger">
              <Stethoscope className="h-3 w-3" aria-hidden="true" />
              Kemungkinan terkuat
            </Badge>
            <span className="font-mono text-[11px] text-muted">
              1 dari {result.candidates.length}
            </span>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#174b35] via-[#1d5f43] to-[#2f7a52] p-5 text-white">
            <div className="mb-4 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              <EntityPhoto
                image={representativeSymptom?.image ?? null}
                alt={
                  representativeSymptom
                    ? `Foto gejala ${representativeSymptom.label}`
                    : `Foto gejala ${topCandidate.label} belum tersedia`
                }
                className="h-40 w-full"
                rounded="rounded-2xl"
                fallback={<Microscope className="h-7 w-7" aria-hidden="true" />}
              />
              <p className="px-3 py-2 text-[10px] text-white/55">
                {representativeSymptom?.image
                  ? `Foto gejala: ${representativeSymptom.label}`
                  : "Foto gejala belum tersedia"}
              </p>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
              Kemungkinan penyakit
            </p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold leading-tight">
              {topCandidate.label}
            </h2>
            {pathogen ? (
              <p className="mt-1 text-sm italic text-primary-soft">
                {pathogen.scientificName ?? pathogen.label}
              </p>
            ) : detailLoading ? (
              <p className="mt-1 text-xs text-white/70">Memuat patogen…</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
                {categoryLabel(topCandidate.category)}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
                {topCandidate.matchedCount}/{topCandidate.selectedCount} gejala
                terpilih
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
              Alasan kecocokan
            </h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              {topCandidate.explanation}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Modul terkait
            </p>
            <div className="flex flex-wrap gap-2">
              <ModuleLink
                moduleId="m2-identifikasi-patogen"
                to={`/identifikasi-patogen/result?diseaseId=${encodeURIComponent(topCandidate.diseaseId)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Identifikasi patogen
              </ModuleLink>
              <ModuleLink
                moduleId="m3-rekomendasi-varietas"
                to={`/rekomendasi-varietas/result?plantId=${encodeURIComponent(result.input.plantId)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi varietas
              </ModuleLink>
              <ModuleLink
                moduleId="m5-rekomendasi-pengendalian"
                to={`/rekomendasi-pengendalian/result?diseaseId=${encodeURIComponent(topCandidate.diseaseId)}`}
                className="btn-secondary min-h-10 px-3 text-xs"
              >
                Rekomendasi pengendalian
              </ModuleLink>
            </div>
          </div>
        </section>

        <div className="space-y-5 lg:col-span-7">
          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-foreground">
                Bukti gejala
              </h2>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Gejala yang cocok
              </p>
              <ul className="mt-2 space-y-2">
                {topCandidate.evidence.map((evidence, index) => (
                  <EvidenceRow
                    evidence={evidence}
                    definition={
                      symptomsById.get(evidence.symptomId)?.definition ?? null
                    }
                    image={symptomsById.get(evidence.symptomId)?.image ?? null}
                    key={`${evidence.ruleId}-${index}`}
                  />
                ))}
                {topCandidate.evidence.length === 0 && (
                  <li className="text-sm text-muted">Belum ada bukti gejala.</li>
                )}
              </ul>
            </div>

            {topCandidate.unmatchedSelectedSymptoms.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Gejala yang tidak dijelaskan kandidat ini
                </p>
                <p className="mt-1 text-[11px] leading-5 text-muted">
                  Gejala ini Anda pilih, tetapi tidak tercatat sebagai gejala
                  penyakit ini. Bisa jadi gejala umum, gejala penyakit lain, atau
                  data ontology belum lengkap.
                </p>
                <ul className="mt-2 space-y-1.5">
                  {topCandidate.unmatchedSelectedSymptoms.map((symptom) => (
                    <li
                      key={symptom.id}
                      className="flex items-start gap-2 text-xs text-muted"
                    >
                      <XCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block">{symptom.label}</span>
                        {symptom.definition && (
                          <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                            {symptom.definition}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Faktor risiko &amp; pemicu
                </h2>
              </div>
              <Badge tone={riskFactors.length > 0 ? "warning" : "neutral"}>
                {riskFactors.length} faktor
              </Badge>
            </div>

            {riskFactors.length === 0 ? (
              <p className="text-sm leading-6 text-muted">
                Belum ada faktor risiko yang tercatat untuk penyakit ini.
              </p>
            ) : (
              <ul className="space-y-2">
                {riskFactors.map((factor) => (
                  <li
                    key={factor.id}
                    className="flex items-start gap-2.5 rounded-xl border border-warning/15 bg-warning/5 p-3"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-medium leading-6 text-foreground">
                        {factor.category?.trim() ||
                          formatRiskFactorLabel(factor.label)}
                      </p>
                      {factor.description && (
                        <p className="text-xs leading-5 text-muted first-letter:uppercase">
                          {factor.description}
                        </p>
                      )}
                      {factor.evidence?.quote && (
                        <blockquote className="border-l-2 border-warning/30 pl-2 text-[11px] italic leading-5 text-muted">
                          “{factor.evidence.quote}”
                        </blockquote>
                      )}
                      {factor.evidence?.source && (
                        <p className="text-[10px] leading-4 text-muted">
                          Sumber: {factor.evidence.source}
                          {factor.evidence.locator
                            ? ` · ${factor.evidence.locator}`
                            : ""}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-[10px] leading-4 text-muted">
              Faktor risiko membantu menjelaskan kondisi yang meningkatkan
              peluang penyakit, bukan diagnosis pasti.
            </p>
          </section>

          <section
            className="card space-y-4 p-5 sm:p-6"
            aria-label="Pengendalian"
          >
            {controls.length === 0 ? (
              <p className="text-sm leading-6 text-muted">
                Belum ada data pengendalian yang tercatat untuk penyakit ini.
              </p>
            ) : (
              <ul className="space-y-2">
                {controls.map((control) => (
                  <li
                    key={control.id}
                    className="rounded-xl border border-border bg-surface-low p-3"
                  >
                    <p className="flex items-start gap-2 text-sm font-medium text-foreground">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      {control.label}
                    </p>
                    {control.description && (
                      <p className="mt-1 pl-6 text-xs leading-5 text-muted">
                        {control.description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card space-y-3 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-foreground">
                Kemungkinan lain
              </h2>
              <Link
                to="/knowledge-base"
                className="text-xs font-semibold text-secondary hover:text-primary"
              >
                Buka katalog
              </Link>
            </div>
            {remaining.length === 0 ? (
              <p className="text-sm text-muted">
                Tidak ada kemungkinan lain pada daftar yang diminta.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {remaining.map((candidate, index) => (
                  <CandidateCard
                    key={candidate.diseaseId}
                    candidate={candidate}
                    rank={index + 2}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => navigate("/diagnosis")}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ubah data diagnosis
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              navigate("/diagnosis");
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Diagnosis tanaman lain
          </Button>
        </div>
      </section>

      <div className="print-only text-xs text-muted">
        <p>
          TaniCare — hasil identifikasi ini bersifat pendukung keputusan dan
          bukan pengganti pemeriksaan ahli agronomi.
        </p>
      </div>
    </ModulePage>
  );
}
