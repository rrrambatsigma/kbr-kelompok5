import {
  ExternalLink,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import type { EntityImage } from "../../types/api";

type LightboxState = {
  image: EntityImage;
  alt: string;
};

type OpenLightbox = (image: EntityImage, alt: string) => void;

const LightboxContext = createContext<OpenLightbox | null>(null);

export function useImageLightbox(): OpenLightbox | null {
  return useContext(LightboxContext);
}

export function ImageLightboxProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<LightboxState | null>(null);
  const [zoom, setZoom] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback((image: EntityImage, alt: string) => {
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setZoom(1);
    setActive({ image, alt });
  }, []);

  const close = useCallback(() => {
    setActive(null);
    setZoom(1);
  }, []);

  useEffect(() => {
    if (active === null) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, [active, close]);

  return (
    <LightboxContext.Provider value={open}>
      {children}
      {active !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${active.alt}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                close();
              }
            }}
          >
            <div
              className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#101b15] text-white shadow-2xl"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold">
                    {active.alt}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-white/55">
                    {active.image.credit} · {active.image.license}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    onClick={() => setZoom((value) => Math.max(1, value - 0.25))}
                    aria-label="Perkecil foto"
                  >
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="flex h-9 min-w-12 items-center justify-center rounded-lg bg-white/10 px-2 font-mono text-xs text-white hover:bg-white/20"
                    onClick={() => setZoom(1)}
                    aria-label="Reset ukuran foto"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
                    aria-label="Perbesar foto"
                  >
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    onClick={() => setZoom(1)}
                    aria-label="Reset foto"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                    onClick={close}
                    aria-label="Tutup foto"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-auto bg-black/25 p-3 sm:p-5">
                <img
                  src={active.image.url}
                  alt={active.image.alt || active.alt}
                  className="mx-auto block h-auto max-w-none object-contain"
                  style={{ width: `${zoom * 100}%` }}
                />
              </div>

              <div className="flex flex-col gap-2 border-t border-white/10 px-4 py-3 text-[11px] text-white/65 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <span>
                  {active.image.caption ?? "Foto ilustrasi TaniCare"}
                </span>
                <a
                  href={active.image.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-white/85 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Sumber dan lisensi foto
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </LightboxContext.Provider>
  );
}

export function ImageZoomHint() {
  return (
    <span className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/45 text-white opacity-80">
      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}
