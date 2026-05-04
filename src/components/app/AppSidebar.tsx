import { Link, useLocation } from "@tanstack/react-router";
import {
  Sun,
  Settings2,
  CreditCard,
  HelpCircle,
  Gem,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/site/Logo";
import { UserMenu } from "@/components/app/UserMenu";

type NavItem = {
  title: string;
  url: "/today" | "/setup" | "/pricing" | "/credits";
  icon: React.ComponentType<{ className?: string }>;
  soon?: boolean;
};

const MAIN_ITEMS: NavItem[] = [
  { title: "Today", url: "/today", icon: Sun },
];

const ACCOUNT_ITEMS: NavItem[] = [
  { title: "Setup", url: "/setup", icon: Settings2 },
  { title: "Credits & usage", url: "/credits", icon: Gem },
  { title: "Billing & Plan", url: "/pricing", icon: CreditCard },
  { title: "Help", url: "/pricing", icon: HelpCircle, soon: true },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = !item.soon && location.pathname === item.url;

    return (
      <SidebarMenuItem key={item.title}>
        <SidebarMenuButton
          asChild
          tooltip={collapsed ? item.title : undefined}
          className={
            active
              ? "gradient-brand text-white shadow-soft hover:bg-[image:var(--gradient-brand)] hover:text-white data-[active=true]:bg-[image:var(--gradient-brand)] data-[active=true]:text-white"
              : "hover:bg-muted"
          }
          data-active={active}
        >
          <Link
            to={item.url}
            preload="intent"
            className="flex w-full items-center gap-2"
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{item.title}</span>
                {item.soon && (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-ink-soft">
                    Soon
                  </span>
                )}
              </>
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border/60 p-3">
        {collapsed ? (
          <Link
            to="/today"
            preload="intent"
            aria-label="ViralityHub"
            className="flex h-8 w-8 items-center justify-center rounded-xl gradient-brand"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 4l7 16 7-16" />
            </svg>
          </Link>
        ) : (
          <Logo />
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{MAIN_ITEMS.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{ACCOUNT_ITEMS.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 p-2">
        <UserMenu collapsed={collapsed} />
      </SidebarFooter>
    </Sidebar>
  );
}
