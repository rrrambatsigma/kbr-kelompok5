import { ArrowLeft, ArrowRight, SkipForward } from "lucide-react";

import { Button } from "../../components/common/Button";

export function WizardFooter({
  onBack,
  onNext,
  onSkip,
  nextLabel = "Lanjutkan",
  backLabel = "Kembali",
  hint,
  disabled = false,
}: {
  onBack?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  nextLabel?: string;
  backLabel?: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center gap-2">
        {onBack !== undefined && (
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLabel}
          </Button>
        )}
        {onSkip !== undefined && (
          <Button variant="secondary" onClick={onSkip}>
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            Lewati
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {hint !== undefined && (
          <span className="max-w-md text-right text-[11px] text-muted">
            {hint}
          </span>
        )}
        {onNext !== undefined && (
          <Button onClick={onNext} disabled={disabled}>
            {nextLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
