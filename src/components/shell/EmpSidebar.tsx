import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, UserCircle, Clock, Plane, Wallet, FolderKanban,
  Megaphone, CalendarDays, Repeat, MessageSquareWarning, UserPlus, LogOut, ChevronLeft, ChevronDown,
  Timer, ReceiptText, Target, GraduationCap, LifeBuoy, Flag, FileBadge, DoorOpen,
  FileText, BarChart3, ScrollText, ClipboardSignature, Building2,
} from "lucide-react";
import { SeerHRLogo } from "@/components/brand/Logo";
import logoAsset from "@/assets/seereon-logo.jpg.asset.json";
import { cn } from "@/lib/utils";
import { canOpen, useCurrentUser } from "@/lib/auth-session";

type Leaf = { to: string; label: string; icon: typeof Wallet };
type Item = Leaf | { label: string; icon: typeof Wallet; children: Leaf[] };

const items: Item[] = [
  { to: "/emp/dashboard", label: "My Dashboard", icon: LayoutDashboard },
  { to: "/emp/profile", label: "My Profile", icon: UserCircle },
  {
    label: "Time & Attendance", icon: Clock, children: [
      { to: "/emp/attendance", label: "Attendance", icon: Clock },
      { to: "/emp/timesheets", label: "My Timesheets", icon: Timer },
      { to: "/emp/leave", label: "Leave", icon: Plane },
      { to: "/emp/holidays", label: "Holiday Calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Payroll & Payslips", icon: Wallet, children: [
      { to: "/emp/payslips", label: "Salary & Payslips", icon: FileText },
      { to: "/emp/ytd", label: "YTD Reports", icon: BarChart3 },
      { to: "/emp/it-statement", label: "IT Statement", icon: ScrollText },
      { to: "/emp/it-declaration", label: "IT Declaration", icon: ClipboardSignature },
      { to: "/emp/tax", label: "Proof of Investment", icon: FileBadge },
      { to: "/emp/reimbursements", label: "Claims & Insurance", icon: ReceiptText },
    ],
  },
  {
    label: "Performance & Growth", icon: Target, children: [
      { to: "/emp/goals", label: "My Goals", icon: Flag },
      { to: "/emp/projects", label: "Projects & Assignments", icon: FolderKanban },
      { to: "/emp/reviews", label: "Team Reviews", icon: Target },
      { to: "/emp/training", label: "My Trainings", icon: GraduationCap },
    ],
  },
  {
    label: "Workplace", icon: Megaphone, children: [
      { to: "/emp/notices", label: "Notices & Circulars", icon: Megaphone },
      { to: "/emp/support", label: "Support Tickets", icon: LifeBuoy },
      { to: "/emp/complaints", label: "Raise a Grievance", icon: MessageSquareWarning },
      { to: "/emp/referrals", label: "Refer a Candidate", icon: UserPlus },
    ],
  },
  {
    label: "Career & Exit", icon: DoorOpen, children: [
      { to: "/emp/movements", label: "Appraisals & Transfers", icon: Repeat },
      { to: "/emp/resignation", label: "Resignation & Exit", icon: DoorOpen },
    ],
  },
];

export function EmpSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const me = useCurrentUser();
  const visible = items
    .map((i) =>
      "children" in i ? { ...i, children: i.children.filter((c) => canOpen(me.role, c.to)) } : i,
    )
    .filter((i) => ("children" in i ? i.children.length > 0 : canOpen(me.role, i.to)));

  const isActive = (to: string) => pathname === to || pathname.startsWith(to + "/");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const linkClass = (active: boolean, nested = false) =>
    cn(
      "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
      active
        ? "bg-sidebar-accent text-white shadow-sm border-l-2 border-gold"
        : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white",
      nested && "py-2 pl-9 text-[13px]",
      collapsed && "justify-center px-0 pl-0",
    );

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 border-r border-sidebar-border",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border/60">
        {!collapsed ? <SeerHRLogo variant="dark" /> : (
          <img src={logoAsset.url} alt="SeerHR" className="mx-auto h-9 w-9 rounded-xl bg-white object-contain p-0.5 ring-1 ring-gold/40" />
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
            Employee Portal · {me.role}
          </div>
        )}
        {visible.map((item) => {
          const Icon = item.icon;
          if (!("children" in item)) {
            const active = isActive(item.to);
            return (
              <Link key={item.to} to={item.to} className={linkClass(active)} title={collapsed ? item.label : undefined}>
                <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-gold")} />
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
              </Link>
            );
          }
          const groupActive = item.children.some((c) => isActive(c.to));
          const expanded = open[item.label] ?? groupActive;
          if (collapsed) {
            return item.children.map((c) => (
              <Link key={c.to} to={c.to} className={linkClass(isActive(c.to))} title={c.label}>
                <c.icon className={cn("h-[18px] w-[18px] shrink-0", isActive(c.to) && "text-gold")} />
              </Link>
            ));
          }
          return (
            <div key={item.label}>
              <button
                type="button"
                onClick={() => setOpen((p) => ({ ...p, [item.label]: !expanded }))}
                aria-expanded={expanded}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  groupActive ? "text-white" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px] shrink-0", groupActive && "text-gold")} />
                <span className="flex-1 truncate text-left">{item.label}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
              </button>
              {expanded && (
                <div className="mt-0.5 space-y-0.5">
                  {item.children.map((c) => (
                    <Link key={c.to} to={c.to} className={linkClass(isActive(c.to), true)}>
                      <c.icon className={cn("h-4 w-4 shrink-0", isActive(c.to) && "text-gold")} />
                      <span className="flex-1 truncate">{c.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border/60 p-3">
        {me.role !== "Employee" && (
          <Link
            to="/org/dashboard"
            className={cn(
              "mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gold hover:bg-sidebar-accent/60 transition",
              collapsed && "justify-center px-0",
            )}
            title={collapsed ? "Back to admin portal" : undefined}
          >
            <Building2 className="h-[18px] w-[18px]" />
            {!collapsed && <span>Back to {me.role} portal</span>}
          </Link>
        )}
        <Link
          to="/emp-login"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white transition",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && <span>Sign out</span>}
        </Link>
      </div>
    </aside>
  );
}
