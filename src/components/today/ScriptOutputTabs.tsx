import { useState } from "react";
import {
  Copy,
  Sparkles,
  FileText,
  Film,
  Hash,
  Lightbulb,
  Plus,
  Search,
  Star,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HooksCard } from "./cards/HooksCard";
import { FullScriptCard } from "./cards/FullScriptCard";
import { BRollCard } from "./cards/BRollCard";
import { CaptionCard } from "./cards/CaptionCard";
import { NotesCard } from "./cards/NotesCard";
import type { Version } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  versions: Version[];
  activeVersion: Version;
  activeId: string;
  favoriteId: string | null;
  onSelect: (id: string) => void;
  onSetFavorite: (id: string) => void;
  onGenerateNew: () => void;
  onCompare: () => void;
  readOnly?: boolean;
};

const VISIBLE = 4;

export function ScriptOutputTabs({
  versions,
  activeVersion,
  activeId,
  favoriteId,
  onSelect,
  onSetFavorite,
  onGenerateNew,
  onCompare,
  readOnly,
}: Props) {
  const [tab, setTab] = useState("hooks");
  const visible = versions.slice(0, VISIBLE);
  const overflow = versions.slice(VISIBLE);

  const wordCount = activeVersion.bodyMeta.match(/(\d+)\s*words?/)?.[1];

  const handleCopy = () => {
    const map: Record<string, { name: string; payload: unknown }> = {
      hooks: { name: "Hooks", payload: activeVersion.hooks },
      script: {
        name: "Script",
        payload: activeVersion.beats ?? activeVersion.bodyScript,
      },
      broll: {
        name: "B-roll notes",
        payload: activeVersion.bRoll ?? activeVersion.bRollNotes,
      },
      caption: { name: "Caption", payload: activeVersion.caption },
      notes: { name: "Notes", payload: activeVersion.notes },
    };
    const item = map[tab];
    console.log({ action: "copy", tab, payload: item.payload });
    toast.success(`${item.name} copied`);
  };

  const notesCount =
    (activeVersion.notes?.whyThisWorks.length ?? 0) +
    (activeVersion.notes?.whatToTest.length ?? 0);

  return (
    <Card className="overflow-hidden border border-border bg-surface shadow-soft">
      {/* Version pill row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {visible.map((v, i) => {
            const isActive = v.id === activeId;
            const isFav = v.id === favoriteId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelect(v.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "gradient-brand border-transparent text-white"
                    : "border-border bg-surface text-ink-soft hover:bg-muted/50 hover:text-foreground",
                )}
              >
                {isFav && (
                  <Star
                    className={cn(
                      "h-3 w-3",
                      isActive ? "fill-white text-white" : "fill-brand-orange text-brand-orange",
                    )}
                  />
                )}
                V{i + 1}
              </button>
            );
          })}
          {overflow.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="h-7 rounded-full px-2 text-xs">
                  +{overflow.length}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {overflow.map((v, i) => (
                  <DropdownMenuItem key={v.id} onClick={() => onSelect(v.id)} className="text-xs">
                    V{VISIBLE + i + 1} · {v.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="flex items-center gap-1 text-ink-soft">
          {!readOnly && activeId !== favoriteId && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onSetFavorite(activeId)}
              className="h-7 px-2 text-xs"
              title="Set as favorite"
            >
              <Star className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={onCompare}
            className="h-7 px-2 text-xs"
            title="Compare versions"
          >
            <Search className="h-3.5 w-3.5" />
          </Button>
          {!readOnly && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onGenerateNew}
              className="h-7 px-2 text-xs"
              title="Generate new version"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Active version meta */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-5 pt-3 text-[11px] text-ink-soft">
        <span className="font-medium text-foreground">{activeVersion.label}</span>
        <span>·</span>
        <span>{activeVersion.createdAt}</span>
        <span>·</span>
        <span>{activeVersion.bodyMeta}</span>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="px-5 pb-5 pt-3">
        <div className="flex items-center justify-between gap-3">
          <TabsList className="h-9 bg-muted/60">
            <TabsTrigger value="hooks" className="gap-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Hooks
              <span className="text-ink-soft">· {activeVersion.hooks.length}</span>
            </TabsTrigger>
            <TabsTrigger value="script" className="gap-1.5 text-xs">
              <FileText className="h-3.5 w-3.5" />
              Script
              {wordCount && <span className="text-ink-soft">· {wordCount}w</span>}
            </TabsTrigger>
            <TabsTrigger value="caption" className="gap-1.5 text-xs">
              <Hash className="h-3.5 w-3.5" />
              Caption
            </TabsTrigger>
            <TabsTrigger value="broll" className="gap-1.5 text-xs">
              <Film className="h-3.5 w-3.5" />
              B-roll
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-1.5 text-xs">
              <Lightbulb className="h-3.5 w-3.5" />
              Notes
              {notesCount > 0 && <span className="text-ink-soft">· {notesCount}</span>}
            </TabsTrigger>
          </TabsList>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCopy}
            className="h-8 px-2 text-xs text-ink-soft hover:text-foreground"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </Button>
        </div>

        <div className="mt-5">
          <TabsContent value="script" className="mt-0">
            <FullScriptCard
              body={activeVersion.bodyScript}
              meta={activeVersion.bodyMeta}
              beats={activeVersion.beats}
            />
          </TabsContent>
          <TabsContent value="hooks" className="mt-0">
            <HooksCard hooks={activeVersion.hooks} />
          </TabsContent>
          <TabsContent value="broll" className="mt-0">
            <BRollCard notes={activeVersion.bRollNotes} plan={activeVersion.bRoll} />
          </TabsContent>
          <TabsContent value="caption" className="mt-0">
            <CaptionCard caption={activeVersion.caption} />
          </TabsContent>
          <TabsContent value="notes" className="mt-0">
            <NotesCard notes={activeVersion.notes} />
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  );
}
