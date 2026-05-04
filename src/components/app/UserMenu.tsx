import { useNavigate } from "@tanstack/react-router";
import { ChevronUp, LogOut, User as UserIcon, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";

function deriveInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function UserMenu({ collapsed = false }: { collapsed?: boolean }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const email = user?.email ?? "";
  const displayName =
    (user?.user_metadata?.display_name as string | undefined)?.trim() ||
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    (email ? email.split("@")[0] : "") ||
    "Guest";
  const initials = deriveInitials(displayName, email);

  const handleLogout = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex w-full items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-muted ${
            collapsed ? "justify-center" : ""
          }`}
          aria-label="Open user menu"
        >
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full gradient-brand p-[2px] shadow-soft">
            <span className="flex h-full w-full items-center justify-center rounded-full bg-surface text-[11px] font-bold text-foreground">
              {initials}
            </span>
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-foreground">
                  {displayName}
                </span>
                <span className="block truncate text-[11px] text-ink-soft">
                  {email}
                </span>
              </span>
              <ChevronUp className="h-3.5 w-3.5 shrink-0 text-ink-soft" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-56">
        <DropdownMenuLabel className="text-xs">
          <p className="font-bold text-foreground">{displayName}</p>
          <p className="font-normal text-ink-soft">{email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => console.log("view profile")}>
          <UserIcon className="mr-2 h-4 w-4" />
          View profile
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => console.log("account settings")}>
          <Settings className="mr-2 h-4 w-4" />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
