import { ImageOff } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { EntityImage } from "../../types/api";
import { ImageZoomHint, useImageLightbox } from "./ImageLightbox";

export function EntityPhoto({
  image,
  alt,
  className = "",
  imageClassName = "",
  rounded = "rounded-xl",
  showCredit = false,
  linkCredit = true,
  fallback,
}: {
  image: EntityImage | null | undefined;
  alt: string;
  className?: string;
  imageClassName?: string;
  rounded?: string;
  showCredit?: boolean;
  linkCredit?: boolean;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const openLightbox = useImageLightbox();
  const zoomable = image != null && openLightbox !== null;

  if (image == null || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-low text-muted ${rounded} ${className}`}
        aria-label={alt}
      >
        {fallback ?? <ImageOff className="h-5 w-5" aria-hidden="true" />}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div className={`h-full w-full overflow-hidden bg-surface-low ${rounded}`}>
        <img
          src={image.url}
          alt={image.alt || alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          onClick={(event) => {
            if (openLightbox === null) {
              return;
            }
            event.preventDefault();
            event.stopPropagation();
            openLightbox(image, alt);
          }}
          title={zoomable ? "Klik untuk memperbesar foto" : undefined}
          className={`h-full w-full object-cover ${
            zoomable ? "cursor-zoom-in" : ""
          } ${imageClassName}`}
        />
      </div>
      {zoomable && <ImageZoomHint />}
      {showCredit &&
        (linkCredit ? (
          <a
            href={image.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block truncate text-[9px] leading-4 text-muted hover:text-secondary"
            title={`Sumber foto: ${image.credit} (${image.license})`}
          >
            Foto: {image.credit} · {image.license}
          </a>
        ) : (
          <span
            className="mt-1 block truncate text-[9px] leading-4 text-muted"
            title={`Sumber foto: ${image.credit} (${image.license})`}
          >
            Foto: {image.credit} · {image.license}
          </span>
        ))}
    </div>
  );
}
