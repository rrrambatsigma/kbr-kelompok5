import {
  BookOpen,
  Bug,
  ExternalLink,
  Leaf,
  Microscope,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { Badge } from "../../components/common/Badge";
import type { PathogenCardData } from "./PathogenCard";

function sourceLine(
  document: string | null,
  page: string | null,
  locator: string | null
): string {
  return [document, page === null ? null : `hlm. ${page}`, locator]
    .filter((value): value is string => value !== null && value.trim() !== "")
    .join(" · ");
}

export function PathogenDetailDialog({
  pathogen,
  onClose,
}: {
  pathogen: PathogenCardData | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (pathogen === null) {
      return;
    }

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [pathogen, onClose]);

  if (pathogen === null) {
    return null;
  }

  const title = pathogen.scientificName ?? pathogen.label;
  const commonNames = pathogen.commonNames ?? [];
  const taxonomy = pathogen.taxonomy ?? null;
  const taxonomyCandidates: Array<[string, string | null]> = [
    ["Kerajaan", taxonomy?.kingdom ?? null],
    ["Filum", taxonomy?.phylum ?? null],
    ["Kelas", taxonomy?.class ?? null],
    ["Ordo", taxonomy?.order ?? null],
    ["Famili", taxonomy?.family ?? null],
    ["Genus", taxonomy?.genus ?? null],
  ];
  const taxonomyItems = taxonomyCandidates.filter(
    (entry): entry is [string, string] => entry[1] !== null
  );
  const hostPlants = pathogen.hostPlants ?? [];
  const evidence = pathogen.evidence ?? [];
  const hasDetail =
    (pathogen.description ?? "").trim() !== "" ||
    commonNames.length > 0 ||
    taxonomyItems.length > 0 ||
    hostPlants.length > 0 ||
    evidence.length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="card max-h-[88vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pathogen-detail-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-low text-secondary">
              <Bug className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="pathogen-detail-title"
                className="font-heading text-xl font-bold italic text-foreground"
              >
                {title}
              </h2>
              {pathogen.label !== title && (
                <p className="mt-1 text-sm text-muted">{pathogen.label}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone="success">{pathogen.taxon ?? "Patogen"}</Badge>
                {commonNames.map((name) => (
                  <Badge key={name} tone="neutral">
                    {name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="btn-ghost flex h-10 w-10 shrink-0 items-center justify-center p-0"
            onClick={onClose}
            aria-label="Tutup detail patogen"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!hasDetail ? (
          <p className="mt-5 rounded-xl border border-border bg-surface-low p-4 text-sm text-muted">
            Detail patogen belum tersedia. Profil akan dilengkapi setelah sumber
            terverifikasi ditambahkan.
          </p>
        ) : (
          <div className="mt-5 space-y-5">
            {(pathogen.description ?? "").trim() !== "" && (
              <section>
                <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                  <Microscope className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Deskripsi
                </h3>
                <p className="mt-2 text-sm leading-6 text-foreground">
                  {pathogen.description}
                </p>
              </section>
            )}

            {taxonomyItems.length > 0 && (
              <section>
                <h3 className="font-heading text-sm font-bold text-foreground">
                  Taksonomi
                </h3>
                <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                  {taxonomyItems.map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-border bg-surface-low px-3 py-2"
                    >
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {label}
                      </dt>
                      <dd className="mt-0.5 text-sm text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {hostPlants.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                  <Leaf className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Tanaman inang
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {hostPlants.map((plant) => (
                    <Badge key={plant.id} tone="neutral">
                      {plant.label}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {pathogen.relatedDiseases.length > 0 && (
              <section>
                <h3 className="font-heading text-sm font-bold text-foreground">
                  Penyakit terkait
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {pathogen.relatedDiseases.map((disease) => (
                    <Badge key={disease.id} tone="neutral">
                      {disease.label}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {evidence.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                  <BookOpen className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Sumber dan kutipan
                </h3>
                <ul className="mt-2 space-y-3">
                  {evidence.map((item) => {
                    const line = sourceLine(
                      item.document,
                      item.page,
                      item.locator
                    );
                    return (
                      <li
                        key={item.id}
                        className="rounded-xl border border-border bg-surface-low p-3"
                      >
                        {item.claim !== null && (
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                            {item.claim}
                          </p>
                        )}
                        {item.quote !== null && (
                          <blockquote className="mt-1 border-l-2 border-secondary/50 pl-3 text-sm leading-6 text-foreground">
                            {item.quote}
                          </blockquote>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          {line !== "" && <span>{line}</span>}
                          {item.sourceTitle !== null &&
                            (item.sourceUrl === null ? (
                              <span>{item.sourceTitle}</span>
                            ) : (
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-secondary underline-offset-2 hover:underline"
                              >
                                {item.sourceTitle}
                                <ExternalLink
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              </a>
                            ))}
                          {item.sourceYear !== null && (
                            <span>({item.sourceYear})</span>
                          )}
                          {item.sourceAuthor !== null && (
                            <span>{item.sourceAuthor}</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
