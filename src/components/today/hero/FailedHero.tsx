import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  failedStepLabel: string; // e.g. "Analyze", "Research"
  errorMessage: string | null;
  onRetry: () => void;
  retrying?: boolean;
};

export function FailedHero({ failedStepLabel, errorMessage, onRetry, retrying }: Props) {
  return (
    <Card className="border border-destructive/40 bg-destructive/5 p-6 shadow-soft">
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Today's research failed at the {failedStepLabel} step
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {errorMessage
              ? errorMessage.split("\n")[0].slice(0, 240)
              : "Research data is saved. You can retry from where it stopped without paying for the scrape again."}
          </p>
          <Button
            size="sm"
            onClick={onRetry}
            disabled={retrying}
            className="mt-3 bg-destructive text-white hover:bg-destructive/90"
          >
            {retrying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Retrying…
              </>
            ) : (
              `Retry from ${failedStepLabel}`
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
