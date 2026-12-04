import { ExternalLink } from "lucide-react";

export interface ReferenceItem {
  id: string;
  iri: string;
  label: string;
  title: string | null;
  year: string | null;
  url: string | null;
  author: string | null;
}

export function ReferenceList({ references }: { references: ReferenceItem[] }) {
  if (references.length === 0) {
    return <p className="text-sm text-muted">Referensi belum tercatat.</p>;
  }

  return (
    <ul className="space-y-2">
      {references.map((reference) => {
        const meta = [reference.year, reference.author]
          .filter((value): value is string => value !== null && value !== "")
          .join(" · ");

        return (
          <li
            key={reference.iri === "" ? reference.id : reference.iri}
            className="rounded-xl border border-border bg-surface-low p-3"
          >
            <p className="text-sm font-semibold text-foreground">
              {reference.title ?? reference.label}
            </p>
            {meta !== "" && (
              <p className="mt-0.5 text-xs text-muted">{meta}</p>
            )}
            {reference.url !== null && reference.url !== "" && (
              <a
                href={reference.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
              >
                Buka sumber
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
