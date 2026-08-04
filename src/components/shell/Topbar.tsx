import { Bell, Search, Menu, HelpCircle, ChevronRight, Plus, Command } from "lucide-react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

function Breadcrumbs() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav className="hidden md:flex items-center gap-1.5 text-sm">
      <Link to="/app/dashboard" className="text-muted-foreground hover:text-foreground">Home</Link>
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

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/95 backdrop-blur px-4 md:px-6 shadow-card">
      <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted lg:hidden">
        <Menu className="h-5 w-5" />
      </button>

      <Breadcrumbs />

      <div className="flex-1" />

      <form
        onSubmit={(e) => { e.preventDefault(); navigate({ to: "/app/organizations" }); }}
        className="hidden md:flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 w-[320px] hover:border-primary/40 transition"
      >
        <Search className="h-4 w-4 text-muted-foreground" />
        <input placeholder="Search organizations, users, tickets…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        <kbd className="hidden lg:inline-flex items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
          <Command className="h-3 w-3" />K
        </kbd>
      </form>

      <Button asChild size="sm" className="hidden sm:inline-flex bg-gradient-emerald text-white hover:opacity-95 shadow-premium">
        <Link to="/app/organizations/new"><Plus className="h-4 w-4" /> Quick Action</Link>
      </Button>

      <ThemeToggle />

      <Link to="/app/support" aria-label="Help & support" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <HelpCircle className="h-5 w-5 text-muted-foreground" />
      </Link>

      <Link to="/app/notifications" aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
        <Bell className="h-5 w-5 text-muted-foreground" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-gold ring-2 ring-card" />
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg pl-1 pr-2 py-1 hover:bg-muted transition">
          <Avatar className="h-8 w-8 border border-gold/40">
            <AvatarFallback className="bg-gradient-emerald text-white text-xs font-semibold">AK</AvatarFallback>
          </Avatar>
          <div className="hidden lg:block text-left leading-tight">
            <div className="text-sm font-semibold">Aditi Kumar</div>
            <div className="text-[11px] text-muted-foreground">Super Administrator</div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link to="/app/profile">Profile</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/app/settings">Settings</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/app/authentication">My Security</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive" onSelect={() => { toast.success("Signed out"); navigate({ to: "/login" }); }}>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}