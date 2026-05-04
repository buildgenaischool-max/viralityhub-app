import { Clipboard, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Version } from "@/data/today";

type Props = {
  version: Version;
};

export function BulkActions({ version }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        className="gradient-brand text-white hover:opacity-90"
        onClick={() => {
          console.log({ action: "copy_package", versionId: version.id });
          toast.success("Script package copied", {
            description: "Hooks · Script · B-roll · Caption all on clipboard.",
          });
        }}
      >
        <Clipboard className="h-4 w-4" />
        Copy entire script package
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          console.log({ action: "export_txt", versionId: version.id });
          toast.success("Export queued", {
            description: `${version.label}.txt download started.`,
          });
        }}
      >
        <Download className="h-4 w-4" />
        Export as .txt
      </Button>
    </div>
  );
}
