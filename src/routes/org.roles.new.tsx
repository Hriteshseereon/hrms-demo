import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ShieldCheck, ArrowLeft, ArrowRight, Check, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  RBAC_MODULES, PERMISSION_ACTIONS, screenId, ORG_USERS,
  type PermissionAction, type PermissionSelection,
} from "@/lib/rbac";
import { ALL_MANAGED_BRANCHES } from "@/lib/branch-session";

export const Route = createFileRoute("/org/roles/new")({
  head: () => ({
    meta: [
      { title: "Create Role — SeerHR" },
      { name: "description", content: "Create a role, pick modules, submodules and screens, then set View, Edit and Delete permissions." },
      { property: "og:title", content: "Create Role — SeerHR" },
      { property: "og:description", content: "Create a role, pick modules, submodules and screens, then set permissions." },
    ],
  }),
  component: CreateRole,
});

const STEPS = ["Role Details", "Branch Scope", "Select Screens", "Set Permissions", "Assign Users", "Review & Submit"];

const ALL_SCREEN_IDS = RBAC_MODULES.flatMap((m) =>
  m.submodules.flatMap((s) => s.screens.map((sc) => screenId(m.key, s.key, sc.key))),
);

function CreateRole() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [perms, setPerms] = useState<PermissionSelection>({});
  const [branches, setBranches] = useState<Record<string, boolean>>({});
  /** userId -> branchId[] this role is granted on */
  const [assigned, setAssigned] = useState<Record<string, string[]>>({});

  const branchIds = useMemo(() => Object.keys(branches).filter((b) => branches[b]), [branches]);
  const offices = useMemo(() => Array.from(new Set(ALL_MANAGED_BRANCHES.map((b) => b.office))), []);
  const branchName = (id: string) => ALL_MANAGED_BRANCHES.find((b) => b.id === id)?.name ?? id;

  const toggleBranch = (id: string, on: boolean) => {
    setBranches((b) => ({ ...b, [id]: on }));
    if (!on) setAssigned((a) => {
      const next: Record<string, string[]> = {};
      Object.entries(a).forEach(([u, ids]) => { next[u] = ids.filter((x) => x !== id); });
      return next;
    });
  };

  const toggleAssignment = (userId: string, branchId: string, on: boolean) =>
    setAssigned((a) => {
      const current = a[userId] ?? [];
      return { ...a, [userId]: on ? Array.from(new Set([...current, branchId])) : current.filter((x) => x !== branchId) };
    });

  const assignmentCount = Object.values(assigned).reduce((n, ids) => n + ids.length, 0);

  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected]);

  const toggleScreen = (id: string, on: boolean) => {
    setSelected((s) => ({ ...s, [id]: on }));
    setPerms((p) => {
      const next = { ...p };
      if (on) next[id] = next[id] ?? { View: true, Edit: false, Delete: false };
      else delete next[id];
      return next;
    });
  };

  const toggleSubmodule = (ids: string[], on: boolean) => ids.forEach((id) => toggleScreen(id, on));

  const setPerm = (id: string, action: PermissionAction, on: boolean) =>
    setPerms((p) => {
      const current = p[id] ?? { View: true, Edit: false, Delete: false };
      const next = { ...current, [action]: on };
      // Edit/Delete imply View; removing View removes the rest.
      if (action === "View" && !on) { next.Edit = false; next.Delete = false; }
      if (action !== "View" && on) next.View = true;
      return { ...p, [id]: next };
    });

  const canNext =
    step === 0 ? name.trim().length > 1
      : step === 1 ? branchIds.length > 0
        : step === 2 ? selectedIds.length > 0
          : true;

  const submit = () => {
    toast.success(`Role "${name}" created · ${selectedIds.length} screens · ${branchIds.length} branches · ${assignmentCount} user assignments`);
    navigate({ to: "/org/roles" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" /> Create Role
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pick the modules, submodules and screens this role can reach, then set permissions.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/org/roles"><ArrowLeft className="h-4 w-4" /> Back to Roles</Link>
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                i === step ? "bg-gradient-emerald text-white shadow-premium"
                  : i < step ? "text-primary" : "text-muted-foreground",
              )}>
                <span className={cn(
                  "grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold",
                  i === step ? "bg-white/20" : i < step ? "bg-primary/15 text-primary" : "bg-muted",
                )}>
                  {i < step ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                {s}
              </div>
              {i < STEPS.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground/50" />}
            </div>
          ))}
        </CardContent>
      </Card>

      {step === 0 && (
        <Card className="shadow-card">
          <CardContent className="p-6 space-y-4 max-w-2xl">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Role Name <span className="text-destructive">*</span></Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Regional HR Manager" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Description</Label>
              <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this role responsible for?" />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card className="shadow-card">
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold">Branches this role applies to</div>
                <p className="text-sm text-muted-foreground">
                  A role can be granted on one branch, several branches, or the whole organization.
                  Users can hold different roles in different branches.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() =>
                  setBranches(Object.fromEntries(ALL_MANAGED_BRANCHES.map((b) => [b.id, true])))}>
                  Select all
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setBranches({}); setAssigned({}); }}>
                  Clear
                </Button>
              </div>
            </div>
            <Separator />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {offices.map((office) => {
                const list = ALL_MANAGED_BRANCHES.filter((b) => b.office === office);
                const allOn = list.every((b) => branches[b.id]);
                return (
                  <div key={office} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                      <Checkbox checked={allOn} onCheckedChange={(v) => list.forEach((b) => toggleBranch(b.id, !!v))} />
                      {office}
                    </label>
                    <div className="space-y-1.5 pl-6">
                      {list.map((b) => (
                        <label key={b.id} className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                          <Checkbox checked={!!branches[b.id]} onCheckedChange={(v) => toggleBranch(b.id, !!v)} />
                          {b.name}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {branchIds.map((id) => (
                <Badge key={id} variant="outline" className="border-primary/30 bg-primary/10 text-primary">{branchName(id)}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}


      {step === 2 && (
        <div className="space-y-4">
          <Card className="shadow-card">
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold">All modules &amp; screens</div>
                <p className="text-xs text-muted-foreground">
                  {selectedIds.length} of {ALL_SCREEN_IDS.length} screens selected across {RBAC_MODULES.length} modules
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => toggleSubmodule(ALL_SCREEN_IDS, true)}>Select all screens</Button>
                <Button variant="ghost" size="sm" onClick={() => { setSelected({}); setPerms({}); }}>Clear all</Button>
              </div>
            </CardContent>
          </Card>
          {RBAC_MODULES.map((m) => {
            const moduleIds = m.submodules.flatMap((s) => s.screens.map((sc) => screenId(m.key, s.key, sc.key)));
            const allOn = moduleIds.every((id) => selected[id]);
            return (
              <Card key={m.key} className="shadow-card">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center gap-2.5 font-semibold cursor-pointer">
                      <Checkbox checked={allOn} onCheckedChange={(v) => toggleSubmodule(moduleIds, !!v)} />
                      {m.name}
                    </label>
                    <Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">
                      {moduleIds.filter((id) => selected[id]).length}/{moduleIds.length} screens
                    </Badge>
                  </div>
                  <Separator />
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {m.submodules.map((s) => {
                      const ids = s.screens.map((sc) => screenId(m.key, s.key, sc.key));
                      const subOn = ids.every((id) => selected[id]);
                      return (
                        <div key={s.key} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                            <Checkbox checked={subOn} onCheckedChange={(v) => toggleSubmodule(ids, !!v)} />
                            {s.name}
                          </label>
                          <div className="space-y-1.5 pl-6">
                            {s.screens.map((sc) => {
                              const id = screenId(m.key, s.key, sc.key);
                              return (
                                <label key={sc.key} className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                                  <Checkbox checked={!!selected[id]} onCheckedChange={(v) => toggleScreen(id, !!v)} />
                                  {sc.name}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {step === 3 && (
        <Card className="shadow-card overflow-hidden">
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold">Set permissions</div>
              <p className="text-xs text-muted-foreground">Apply an action to every selected screen at once, or fine-tune row by row.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PERMISSION_ACTIONS.map((a) => (
                <Button key={a} variant="outline" size="sm"
                  onClick={() => selectedIds.forEach((id) => setPerm(id, a, true))}>
                  Select all {a}
                </Button>
              ))}
              <Button variant="ghost" size="sm"
                onClick={() => setPerms(Object.fromEntries(selectedIds.map((id) => [id, { View: true, Edit: false, Delete: false }])))}>
                Reset to view only
              </Button>
            </div>
          </CardContent>
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Module</th>
                  <th className="p-3 text-left">Submodule</th>
                  <th className="p-3 text-left">Screen</th>
                  {PERMISSION_ACTIONS.map((a) => <th key={a} className="p-3 text-center w-24">{a}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {RBAC_MODULES.flatMap((m) =>
                  m.submodules.flatMap((s) =>
                    s.screens
                      .filter((sc) => selected[screenId(m.key, s.key, sc.key)])
                      .map((sc) => {
                        const id = screenId(m.key, s.key, sc.key);
                        const p = perms[id] ?? { View: true, Edit: false, Delete: false };
                        return (
                          <tr key={id} className="hover:bg-muted/30">
                            <td className="p-3">{m.name}</td>
                            <td className="p-3 text-muted-foreground">{s.name}</td>
                            <td className="p-3 font-medium">{sc.name}</td>
                            {PERMISSION_ACTIONS.map((a) => (
                              <td key={a} className="p-3 text-center">
                                <Checkbox checked={p[a]} onCheckedChange={(v) => setPerm(id, a, !!v)} />
                              </td>
                            ))}
                          </tr>
                        );
                      }),
                  ),
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card className="shadow-card overflow-hidden">
          <CardContent className="p-5 space-y-1">
            <div className="font-semibold">Assign this role to users, per branch</div>
            <p className="text-sm text-muted-foreground">
              Tick a branch for a user to grant them this role there. The same user can hold other roles
              in the same branch, and this role across multiple branches.
            </p>
          </CardContent>
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left min-w-[220px]">User</th>
                  <th className="p-3 text-left min-w-[200px]">Existing roles</th>
                  {branchIds.map((id) => (
                    <th key={id} className="p-3 text-center whitespace-nowrap">{branchName(id)}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ORG_USERS.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="p-3">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {u.assignments.flatMap((a) => a.roles.map((r) => (
                          <Badge key={a.branchId + r} variant="outline" className="border-border text-muted-foreground">
                            {r} · {branchName(a.branchId)}
                          </Badge>
                        )))}
                      </div>
                    </td>
                    {branchIds.map((id) => (
                      <td key={id} className="p-3 text-center">
                        <Checkbox
                          checked={(assigned[u.id] ?? []).includes(id)}
                          onCheckedChange={(v) => toggleAssignment(u.id, id, !!v)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}


      {step === 5 && (
        <div className="space-y-4">
          <Card className="shadow-card">
            <CardContent className="p-5 space-y-2">
              <div className="text-lg font-semibold">{name || "Untitled role"}</div>
              <p className="text-sm text-muted-foreground">{description || "No description provided."}</p>
              <div className="flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground">
                <span>{selectedIds.length} screens selected</span>
                <span>{selectedIds.filter((id) => perms[id]?.Edit).length} with edit access</span>
                <span>{selectedIds.filter((id) => perms[id]?.Delete).length} with delete access</span>
                <span>{branchIds.length} branches in scope</span>
                <span>{assignmentCount} user-branch assignments</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="font-semibold">Branch scope &amp; users</div>
              {branchIds.map((id) => {
                const users = ORG_USERS.filter((u) => (assigned[u.id] ?? []).includes(id));
                return (
                  <div key={id} className="flex flex-wrap items-center gap-2 text-sm">
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{branchName(id)}</Badge>
                    <span className="text-muted-foreground">
                      {users.length ? users.map((u) => u.name).join(", ") : "No users assigned yet"}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>


          {RBAC_MODULES.map((m) => {
            const rows = m.submodules.flatMap((s) =>
              s.screens
                .filter((sc) => selected[screenId(m.key, s.key, sc.key)])
                .map((sc) => ({ sub: s.name, screen: sc.name, id: screenId(m.key, s.key, sc.key) })),
            );
            if (!rows.length) return null;
            return (
              <Card key={m.key} className="shadow-card">
                <CardContent className="p-5 space-y-3">
                  <div className="font-semibold">{m.name}</div>
                  <div className="space-y-2">
                    {rows.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-muted-foreground">{r.sub}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                        <span className="font-medium">{r.screen}</span>
                        <div className="ml-auto flex gap-1.5">
                          {PERMISSION_ACTIONS.filter((a) => perms[r.id]?.[a]).map((a) => (
                            <Badge key={a} variant="outline" className="border-primary/30 bg-primary/10 text-primary">{a}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button disabled={!canNext} className="bg-gradient-emerald text-white shadow-premium" onClick={() => setStep((s) => s + 1)}>
            Next <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button disabled={!name.trim() || !selectedIds.length || !branchIds.length} className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>
            <Check className="h-4 w-4" /> Submit Role
          </Button>
        )}
      </div>
    </div>
  );
}
