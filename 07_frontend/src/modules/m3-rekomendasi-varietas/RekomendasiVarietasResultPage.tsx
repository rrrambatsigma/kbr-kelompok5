import { Leaf, Sprout, Wrench } from "lucide-react";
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
import type { RekomendasiVarietasResult } from "./types";

function parseIds(values: string[]): string[] {
  return values
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter((value) => value !== "");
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
      status="partial"
    >
      <ModuleHero
        icon={Sprout}
        eyebrow="Langkah 2 — Hasil"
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
                ...(result.context.conditions.length > 0
                  ? [
                      {
                        label: "Lingkungan",
                        value: result.context.conditions
                          .map((condition) => condition.label)
                          .join(", "),
                        icon: Leaf,
                      },
                    ]
                  : []),
                ...(result.context.practices.length > 0
                  ? [
                      {
                        label: "Budidaya",
                        value: result.context.practices
                          .map((practice) => practice.label)
                          .join(", "),
                        icon: Wrench,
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
          <div className="space-y-4">
            <SectionHeader
              icon={Sprout}
              title="Rekomendasi varietas"
              count={`${result.varieties.length} varietas`}
              description="Varietas yang sesuai untuk tanaman ini."
            />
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
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </ModulePage>
  );
}
