import { Bell, Search, Menu, HelpCircle, ChevronRight, Plus, Command } from "lucide-react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { BranchSwitcher } from "@/components/shell/BranchSwitcher";
import { ORGANIZATION, canOpenPath, roleInitials, signOut, useCurrentUser } from "@/lib/auth-session";


function Breadcrumbs() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav className="hidden md:flex items-center gap-1.5 text-sm">
      <Link to="/org/dashboard" className="text-muted-foreground hover:text-foreground">Home</Link>
      {parts.slice(1).map((p, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className={i === parts.length - 2 ? "font-semibold text-foreground capitalize" : "text-muted-foreground capitalize"}>
            {p.replace(/-/g, " ")}
          </span>
        </span>
      ))}
    </nav>
  );
}

export function OrgTopbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  const me = useCurrentUser();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/95 backdrop-blur px-4 md:px-6 shadow-card">
      <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <Breadcrumbs />
      <Badge variant="outline" className="hidden 2xl:inline-flex border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]">
        {ORGANIZATION.name} · {ORGANIZATION.code}
      </Badge>
      <BranchSwitcher />
      <div className="flex-1" />

      <form
        onSubmit={(e) => { e.preventDefault(); navigate({ to: "/org/employees" }); }}
        className="hidden lg:flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 w-[260px] hover:border-primary/40 transition"
      >
        <Search className="h-4 w-4 text-muted-foreground" />
        <input placeholder="Search employees, tickets, docs…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        <kbd className="hidden xl:inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
          <Command className="h-3 w-3" />K
        </kbd>
      </form>

      <Button asChild size="sm" className="hidden sm:inline-flex bg-gradient-emerald text-white hover:opacity-95 shadow-premium">
        <Link to="/org/employees"><Plus className="h-4 w-4" /> Add Employee</Link>
      </Button>

      <ThemeToggle />

      <Link to="/org/support" aria-label="Help & support" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <HelpCircle className="h-5 w-5 text-muted-foreground" />
      </Link>

      <Link to="/org/announcements" aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <Bell className="h-5 w-5 text-muted-foreground" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-gold ring-2 ring-card" />
      </Link>


      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg pl-1 pr-2 py-1 hover:bg-muted transition">
          <Avatar className="h-8 w-8 border border-gold/40">
            <AvatarFallback className="bg-gradient-emerald text-white text-xs font-semibold">{roleInitials(me.name)}</AvatarFallback>
          </Avatar>
          <div className="hidden lg:block max-w-[168px] text-left leading-tight">
            <div className="truncate text-sm font-semibold">{me.name}</div>
            <div className="truncate text-[11px] text-muted-foreground">{me.role} · {me.designation}</div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>{me.name} · {me.role}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/emp/dashboard">My employee portal</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/org/exits">Exit Management</Link></DropdownMenuItem>
          {canOpenPath(me.role, "/org/settings") && (
            <DropdownMenuItem asChild><Link to="/org/settings">Settings</Link></DropdownMenuItem>
          )}
          {canOpenPath(me.role, "/org/roles") && (
            <DropdownMenuItem asChild><Link to="/org/roles">Users & Roles</Link></DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onSelect={() => { signOut(); toast.success("Signed out"); navigate({ to: "/login" }); }}
          >
            Sign out
          </DropdownMenuItem>

        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}