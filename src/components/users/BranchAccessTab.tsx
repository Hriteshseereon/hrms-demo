import { useState } from "react";
import { Building2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { ROLES, type OrgUserRecord } from "@/lib/rbac";
import { ALL_MANAGED_BRANCHES } from "@/lib/branch-session";
import { useOrgUsers, setUserAssignments } from "@/lib/user-store";

/** Branch × user role coverage with per-user editing. */
export function BranchAccessTab() {
  const users = useOrgUsers();
  const [draft, setDraft] = useState<OrgUserRecord | null>(null);

  const toggleRole = (branchId: string, role: string, on: boolean) =>
    setDraft((u) => {
      if (!u) return u;
      const rest = u.assignments.filter((a) => a.branchId !== branchId);
      const current = u.assignments.find((a) => a.branchId === branchId)?.roles ?? [];
      const roles = on ? Array.from(new Set([...current, role])) : current.filter((r) => r !== role);
      return { ...u, assignments: roles.length ? [...rest, { branchId, roles }] : rest };
    });

  const save = () => {
    if (!draft) return;
    setUserAssignments(draft.id, draft.assignments);
    toast.success(`Branch access updated for ${draft.name}`);
    setDraft(null);
  };

  return (
    <>
      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-5 space-y-1">
          <div className="font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" /> Branch access
          </div>
          <p className="text-sm text-muted-foreground">
            Which roles each user holds in each branch. Use Edit to change a user&apos;s branch access.
          </p>
        </CardContent>
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left min-w-[180px]">User</th>
                {ALL_MANAGED_BRANCHES.map((b) => (
                  <th key={b.id} className="p-3 text-left whitespace-nowrap">{b.name}</th>
                ))}
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30">
                  <td className="p-3">
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-muted-foreground">{u.email}</div>
                  </td>
                  {ALL_MANAGED_BRANCHES.map((b) => {
                    const roles = u.assignments.find((a) => a.branchId === b.id)?.roles ?? [];
                    return (
                      <td key={b.id} className="p-3">
                        {roles.length ? (
                          <div className="flex flex-wrap gap-1">
                            {roles.map((r) => (
                              <Badge key={r} variant="outline" className="border-primary/30 bg-primary/10 text-primary">{r}</Badge>
                            ))}
                          </div>
                        ) : <span className="text-muted-foreground/50">—</span>}
                      </td>
                    );
                  })}
                  <td className="p-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => setDraft({ ...u, assignments: u.assignments.map((a) => ({ ...a, roles: [...a.roles] })) })}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!draft} onOpenChange={(o) => { if (!o) setDraft(null); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit branch access — {draft?.name}</DialogTitle>
            <DialogDescription>Tick the roles this user holds in each branch.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="grid gap-3 md:grid-cols-2">
              {ALL_MANAGED_BRANCHES.map((b) => {
                const roles = draft.assignments.find((a) => a.branchId === b.id)?.roles ?? [];
                return (
                  <div key={b.id} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                    <div className="text-sm font-semibold">
                      {b.name} <span className="text-xs font-normal text-muted-foreground">· {b.office}</span>
                    </div>
                    <div className="space-y-1.5">
                      {ROLES.map((r) => (
                        <label key={r.id} className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                          <Checkbox checked={roles.includes(r.name)} onCheckedChange={(v) => toggleRole(b.id, r.name, !!v)} />
                          {r.name}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
            <Button className="bg-gradient-emerald text-white" onClick={save}>Save access</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
