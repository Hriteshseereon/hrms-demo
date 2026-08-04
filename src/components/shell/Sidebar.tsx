import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, ShieldCheck, Building2, ScrollText,
  LifeBuoy, Settings, Bell, Plug, Sparkles, UserCircle, LogOut, ChevronLeft,
} from "lucide-react";
import { SeerHRLogo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const items = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/authentication", label: "Authentication", icon: ShieldCheck },
  { to: "/app/organizations", label: "Organizations", icon: Building2, badge: "128" },
  { to: "/app/audit-logs", label: "Audit Logs", icon: ScrollText },
  { to: "/app/support", label: "Support Tickets", icon: LifeBuoy, badge: "12" },
  { to: "/app/settings", label: "System Settings", icon: Settings },
  { to: "/app/notifications", label: "Notifications", icon: Bell },
  { to: "/app/integrations", label: "Integrations", icon: Plug },
  { to: "/app/ai-assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/app/profile", label: "Profile", icon: UserCircle },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 border-r border-sidebar-border",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border/60">
        {!collapsed ? <SeerHRLogo variant="dark" /> : (
          <div className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-gradient-emerald ring-1 ring-gold/40">
            <Sparkles className="h-4 w-4 text-gold" />
          </div>
        )}
        <button
          onClick={onToggle}
          className={cn(
            "grid h-7 w-7 place-items-center rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition",
            collapsed && "hidden",
          )}
          aria-label="Collapse sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {!collapsed && (
          <div className="px-3 pb-2 text-[10px] font-semibold tracking-widest text-sidebar-foreground/50 uppercase">
            Workspace
          </div>
        )}
        {items.map((item) => {
          const active = pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sidebar-accent text-white shadow-sm border-l-2 border-gold"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white",
                collapsed && "justify-center px-0",
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-gold")} />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
              {!collapsed && item.badge && (
                <span className="ml-auto rounded-full bg-gold/90 px-2 py-0.5 text-[10px] font-bold text-[oklch(0.2_0.02_85)]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border/60 p-3">
        <Link
          to="/login"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white transition",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && <span>Logout</span>}
        </Link>
      </div>
    </aside>
  );
}