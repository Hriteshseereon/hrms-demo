import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Clock, Plane, DollarSign,
  Megaphone, CalendarDays, ShieldCheck,
  LifeBuoy, Building, Building2, Settings,
  Sparkles, LogOut, ChevronLeft, ChevronDown, Target, GraduationCap,
  Briefcase, MapPin, FileText, UserSearch, ClipboardList, Layers, CalendarClock, FileSignature, KanbanSquare, ListTodo, FolderKanban,
  Timer, ReceiptText, BarChart3, Workflow, Flag, UserCog, FileBadge,
  DoorOpen,
  FileBarChart,
  Archive, UsersRound,
  UserCircle, Wallet, ScrollText, ClipboardSignature, Plane as PlaneIcon,
} from "lucide-react";
import { SeerHRLogo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { ORGANIZATION, canOpen, roleInitials, useCurrentUser } from "@/lib/auth-session";

const groups: { label: string; items: { to: string; label: string; icon: any; badge?: string }[] }[] = [
  {
    label: "Overview",
    items: [
      { to: "/org/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/org/announcements", label: "Announcements", icon: Megaphone, badge: "3" },
    ],
  },
  {
    // Every org user is also an employee — their own self-service screens.
    label: "My Workspace",
    items: [
      { to: "/emp/dashboard", label: "My Self-Service", icon: UserCircle },
      { to: "/emp/attendance", label: "My Attendance", icon: Clock },
      { to: "/emp/leave", label: "My Leave", icon: PlaneIcon },
      { to: "/emp/timesheets", label: "My Timesheets", icon: Timer },
      { to: "/emp/payslips", label: "My Payslips", icon: Wallet },
      { to: "/emp/ytd", label: "My YTD Reports", icon: BarChart3 },
      { to: "/emp/it-statement", label: "My IT Statement", icon: ScrollText },
      { to: "/emp/it-declaration", label: "My IT Declaration", icon: ClipboardSignature },
      { to: "/emp/reimbursements", label: "My Claims", icon: ReceiptText },
      { to: "/emp/support", label: "My Support Tickets", icon: LifeBuoy },
      { to: "/emp/projects", label: "My Projects & Tasks", icon: ListTodo },
      { to: "/emp/goals", label: "My Goals", icon: Flag },
      { to: "/emp/resignation", label: "My Resignation", icon: DoorOpen },
    ],
  },
  {
    label: "Workplace",
    items: [
      { to: "/org/support", label: "Support Tickets", icon: LifeBuoy, badge: "5" },
      { to: "/org/approvals", label: "Approval Engine", icon: Workflow },
      { to: "/org/infrastructure", label: "Infrastructure", icon: Building2 },
      { to: "/org/masters", label: "Masters", icon: Building },
      { to: "/org/archive", label: "Archive & Retention", icon: Archive },
      { to: "/org/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    label: "People",
    items: [
      { to: "/org/team", label: "My Team", icon: UsersRound },
      { to: "/org/employees", label: "Employees", icon: Users },
      { to: "/org/exits", label: "Exit Management", icon: DoorOpen },
      { to: "/org/roles", label: "Roles & Permissions", icon: ShieldCheck },

      { to: "/org/projects", label: "Projects & Assignments", icon: FolderKanban },
      { to: "/org/delegation", label: "Role Delegation", icon: UserCog },
    ],
  },
  {
    label: "Time & Payroll",
    items: [
      { to: "/org/attendance", label: "Attendance", icon: Clock },
      { to: "/org/leave", label: "Leave", icon: Plane },
      { to: "/org/holidays", label: "Holidays", icon: CalendarDays },
      { to: "/org/timesheets", label: "Timesheets", icon: Timer },
      { to: "/org/claims", label: "Claims & Insurance", icon: ReceiptText },
      { to: "/org/finance", label: "Finance & Accounts", icon: DollarSign },
      { to: "/org/payroll-reports", label: "Payroll Reports", icon: FileBarChart },
      { to: "/org/tax", label: "Proof of Investment", icon: FileBadge },

    ],
  },
  {
    label: "Recruitment",
    items: [
      { to: "/org/recruitment", label: "Pipeline", icon: KanbanSquare },
      { to: "/org/recruitment/masters", label: "Recruitment Master", icon: Layers },
      { to: "/org/recruitment/locations", label: "Job Locations", icon: MapPin },
      { to: "/org/recruitment/postings", label: "Job Postings", icon: Briefcase },
      { to: "/org/recruitment/candidates", label: "Candidates", icon: UserSearch },
      { to: "/org/recruitment/assessments", label: "Assessments", icon: ClipboardList },
      { to: "/org/recruitment/rounds", label: "Interview Rounds", icon: FileText },
      { to: "/org/recruitment/interviews", label: "Interviews", icon: CalendarClock },
      { to: "/org/recruitment/offers", label: "Offer Letters", icon: FileSignature },
    ],
  },
  {
    label: "Growth",
    items: [
      { to: "/org/performance", label: "Performance", icon: Target },
      { to: "/org/goals", label: "Goals", icon: Flag },
      { to: "/org/training", label: "Training", icon: GraduationCap },
      { to: "/org/reports", label: "Reports", icon: BarChart3 },
    ],
  },
];

export function OrgSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (to: string) =>
    to === "/org/recruitment" ? pathname === to : pathname === to || pathname.startsWith(to + "/");

  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggleGroup = (label: string) => setClosed((p) => ({ ...p, [label]: !p[label] }));

  const me = useCurrentUser();
  // Role-based navigation: only screens this role is permitted to open are rendered.
  const visibleGroups = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => canOpen(me.role, i.to)) }))
    .filter((g) => g.items.length > 0);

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

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
        {!collapsed && (
          <div className="mb-2 rounded-xl border border-sidebar-border/60 bg-sidebar-accent/40 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-gold/20 text-[11px] font-bold text-gold ring-1 ring-gold/40">
                {roleInitials(me.name)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{me.name}</div>
                <div className="truncate text-[10px] uppercase tracking-widest text-gold">{me.role} · {ORGANIZATION.name}</div>
              </div>
            </div>
          </div>
        )}
        {visibleGroups.map((g) => {
          const groupActive = g.items.some((i) => isActive(i.to));
          const open = collapsed || !closed[g.label] || groupActive;
          return (
            <div key={g.label} className="space-y-0.5">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(g.label)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-[10px] font-semibold tracking-widest text-sidebar-foreground/50 uppercase hover:text-sidebar-foreground/80 transition"
                >
                  <span className="flex-1 text-left truncate">{g.label}</span>
                  <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 transition-transform", !open && "-rotate-90")} />
                </button>
              )}
              {open && g.items.map((item) => {
                const active = isActive(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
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
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border/60 p-3">
        <Link
          to="/org-login"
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
