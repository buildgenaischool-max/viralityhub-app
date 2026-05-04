import { Plus, Search, Star, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Version } from "@/data/today";
import { cn } from "@/lib/utils";

type Props = {
  versions: Version[];
  activeId: string;
  favoriteId: string;
  onSelect: (id: string) => void;
  onSetFavorite: (id: string) => void;
  onGenerateNew: () => void;
  onCompare: () => void;
  readOnly?: boolean;
};

const VISIBLE = 4;

export function VersionTabs({
  versions,
  activeId,
  favoriteId,
  onSelect,
  onSetFavorite,
  onGenerateNew,
  onCompare,
  readOnly,
}: Props) {
  const active = versions.find((v) => v.id === activeId) ?? versions[0];
  const visible = versions.slice(0, VISIBLE);
  const overflow = versions.slice(VISIBLE);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto">
        {visible.map((v, i) => {
          const isActive = v.id === activeId;
          const isFav = v.id === favoriteId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelect(v.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                isActive
                  ? "gradient-brand border-transparent text-white shadow-soft"
                  : "border-border bg-surface text-foreground hover:bg-muted/50",
              )}
            >
              {isFav ? (
                <Star
                  className={cn(
                    "h-3 w-3",
                    isActive ? "fill-white text-white" : "fill-brand-orange text-brand-orange",
                  )}
                />
              ) : null}
              <span>V{i + 1}</span>
            </button>
          );
        })}

        {overflow.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="h-7 rounded-full">
                +{overflow.length} more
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

        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={onGenerateNew}
            className="h-7 rounded-full text-xs"
          >
            <Plus className="h-3 w-3" />
            Generate new version
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onCompare} className="h-7 rounded-full text-xs">
          <Search className="h-3 w-3" />
          Compare
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft">
        <span className="font-semibold text-foreground">{active.label}</span>
        <span>·</span>
        <span>{active.createdAt}</span>
        <span>·</span>
        <span>{active.cost}</span>
        {!readOnly && active.id !== favoriteId && (
          <button
            type="button"
            onClick={() => onSetFavorite(active.id)}
            className="ml-2 inline-flex items-center gap-1 text-brand-orange hover:underline"
          >
            <Star className="h-3 w-3" />
            Set as favorite
          </button>
        )}
      </div>
    </div>
  );
}
