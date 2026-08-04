import { Bell, Menu, ChevronRight, HelpCircle } from "lucide-react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/employee-directory";
import { useCurrentEmployee, useEmployeeAvatar } from "@/lib/emp-session";
import { ORGANIZATION, signOut, useCurrentUser } from "@/lib/auth-session";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

function Breadcrumbs() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav className="hidden md:flex items-center gap-1.5 text-sm">
      <Link to="/emp/dashboard" className="text-muted-foreground hover:text-foreground">My Space</Link>
      {parts.slice(1).map((p, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="font-semibold text-foreground capitalize">{p.replace(/-/g, " ")}</span>
        </span>
      ))}
    </nav>
  );
}

export function EmpTopbar({ onMenu }: { onMenu: () => void }) {
  const me = useCurrentEmployee();
  const user = useCurrentUser();
  const avatar = useEmployeeAvatar();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/95 backdrop-blur px-4 md:px-6 shadow-card">
      <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <Breadcrumbs />
      <Badge variant="outline" className="hidden md:inline-flex border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]">
        {ORGANIZATION.name} · {me.id}
      </Badge>
      <div className="flex-1" />

      <ThemeToggle />
      <Link to="/emp/complaints" aria-label="Help & support" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <HelpCircle className="h-5 w-5 text-muted-foreground" />
      </Link>
      <Link to="/emp/notices" aria-label="Notices" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <Bell className="h-5 w-5 text-muted-foreground" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-gold ring-2 ring-card" />
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg pl-1 pr-2 py-1 hover:bg-muted transition">
          <Avatar className="h-8 w-8 border border-gold/40">
            {avatar && <AvatarImage src={avatar} alt={me.name} />}
            <AvatarFallback className="bg-gradient-emerald text-white text-xs font-semibold">{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div className="hidden lg:block text-left leading-tight">
            <div className="text-sm font-semibold">{me.name}</div>
            <div className="text-[11px] text-muted-foreground">{me.role}</div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>{me.name} · {user.role}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/emp/profile">My Profile</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/emp/tasks">My Tasks</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/emp/resignation">Resignation & Exit</Link></DropdownMenuItem>
          {user.role !== "Employee" && (
            <DropdownMenuItem asChild><Link to="/org/dashboard">Switch to admin portal</Link></DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive" onSelect={() => { signOut(); toast.success("Signed out"); navigate({ to: "/login" }); }}>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
