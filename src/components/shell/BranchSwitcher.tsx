import { Building2, Check, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MY_BRANCHES, setActiveBranch, useActiveBranch } from "@/lib/branch-session";

export function BranchSwitcher() {
  const active = useActiveBranch();

  const groups = Array.from(new Set(MY_BRANCHES.map((b) => b.office)));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm hover:border-primary/40 transition">
        <Building2 className="h-4 w-4 text-primary" />
        <span className="hidden sm:inline font-medium">{active.name}</span>
        <span className="hidden xl:inline text-xs text-muted-foreground">· {active.office}</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Branches you can manage
        </DropdownMenuLabel>
        {groups.map((office) => (
          <div key={office}>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {office}
            </DropdownMenuLabel>
            {MY_BRANCHES.filter((b) => b.office === office).map((b) => (
              <DropdownMenuItem
                key={b.id}
                onSelect={() => {
                  setActiveBranch(b.id);
                  toast.success(`Switched to ${b.name} · ${b.office}`);
                }}
                className="flex items-center justify-between"
              >
                {b.name}
                {b.id === active.id && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
