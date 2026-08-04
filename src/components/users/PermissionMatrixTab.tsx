import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Minus, Grid3X3 } from "lucide-react";
import { RBAC_MODULES, ROLES, ROLE_PERMISSION_PRESETS, PERMISSION_ACTIONS } from "@/lib/rbac";
import { cn } from "@/lib/utils";

/** Read-only role × module permission grid. */
export function PermissionMatrixTab() {
  return (
    <Card className="shadow-card overflow-hidden">
      <CardContent className="p-5 space-y-1">
        <div className="font-semibold flex items-center gap-2">
          <Grid3X3 className="h-4 w-4 text-primary" /> Permission matrix
        </div>
        <p className="text-sm text-muted-foreground">
          Effective module access for every role. Open a role in the Roles tab to change it.
        </p>
      </CardContent>
      <div className="overflow-x-auto border-t border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left min-w-[200px] sticky left-0 bg-muted/40">Module</th>
              {ROLES.map((r) => (
                <th key={r.id} className="p-3 text-center whitespace-nowrap min-w-[150px]">{r.name}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {RBAC_MODULES.map((m) => (
              <tr key={m.key} className="hover:bg-muted/30">
                <td className="p-3 font-medium sticky left-0 bg-card">{m.name}</td>
                {ROLES.map((r) => {
                  const actions = ROLE_PERMISSION_PRESETS[r.name]?.[m.key] ?? [];
                  return (
                    <td key={r.id} className="p-3 text-center">
                      {actions.length === 0 ? (
                        <Minus className="mx-auto h-4 w-4 text-muted-foreground/40" />
                      ) : (
                        <div className="flex flex-wrap justify-center gap-1">
                          {PERMISSION_ACTIONS.filter((a) => actions.includes(a)).map((a) => (
                            <Badge
                              key={a}
                              variant="outline"
                              className={cn(
                                "px-1.5 text-[10px]",
                                a === "Delete"
                                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                                  : "border-primary/30 bg-primary/10 text-primary",
                              )}
                            >
                              <Check className="h-2.5 w-2.5" /> {a}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
