import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const HINGLISH_EXAMPLE = `Yaar, agar tu bhi Instagram pe stuck hai aur views nahi aa rahe — sun.

Last 90 days me maine 3 cheezein change ki:
1. Hook ko 2 second tak chhota kiya
2. Har reel me ek visible "before vs after" daala
3. Caption me sirf ek line — koi bhi extra fluff nahi

Result? 4 reels viral, 80k new followers. Try kar, comment karke batana kya hua.`;

const ENGLISH_EXAMPLE = `Most creators waste their first 3 seconds on intros nobody asked for.

Here's what changed for me:
- Cold open with the result
- One single idea per reel
- Caption that earns the save, not the like

I went from 800 views per reel to 60k average in 6 weeks. Same niche. Same camera. Just better packaging.`;

export function PastScriptsModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>What good input looks like</DialogTitle>
          <DialogDescription>
            Two examples of past scripts/captions that give us enough signal to match your tone.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-muted/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-pink">
              Hinglish example
            </p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground">
              {HINGLISH_EXAMPLE}
            </pre>
          </div>
          <div className="rounded-2xl border border-border bg-muted/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
              English example
            </p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground">
              {ENGLISH_EXAMPLE}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
