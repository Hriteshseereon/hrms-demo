import { useMemo, useState } from "react";
import { UserPlus, Check, ChevronRight, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  ROLES, RBAC_MODULES, PERMISSION_ACTIONS, screenId,
  type PermissionAction, type PermissionSelection,
} from "@/lib/rbac";
import { ALL_MANAGED_BRANCHES } from "@/lib/branch-session";
import { EMPLOYEES, initials } from "@/lib/employee-directory";
import { useOrgUsers, grantRole, addOrgUser } from "@/lib/user-store";

const STEPS = ["User & Credentials", "Role", "Permissions", "Review & Submit"];
const branchName = (id: string) => ALL_MANAGED_BRANCHES.find((b) => b.id === id)?.name ?? id;

export function UserAssignmentTab() {
  const users = useOrgUsers();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const [empId, setEmpId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [branches, setBranches] = useState<Record<string, boolean>>({});

  const [roleMode, setRoleMode] = useState<"predefined" | "custom">("predefined");
  const [roleName, setRoleName] = useState(ROLES[0].name);
  const [customName, setCustomName] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [perms, setPerms] = useState<PermissionSelection>({});

  const employee = EMPLOYEES.find((e) => e.id === empId);
  const branchIds = useMemo(() => Object.keys(branches).filter((b) => branches[b]), [branches]);
  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected]);
  const allScreenIds = useMemo(
    () => RBAC_MODULES.flatMap((m) => m.submodules.flatMap((s) => s.screens.map((sc) => screenId(m.key, s.key, sc.key)))),
    [],
  );
  const finalRoleName = roleMode === "custom" ? customName.trim() : roleName;

  const reset = () => {
    setStep(0); setEmpId(""); setEmail(""); setPassword(""); setBranches({});
    setRoleMode("predefined"); setRoleName(ROLES[0].name); setCustomName("");
    setSelected({}); setPerms({});
  };

  const pickEmployee = (id: string) => {
    setEmpId(id);
    const e = EMPLOYEES.find((x) => x.id === id);
    if (e) setEmail(e.email);
  };

  const toggleScreen = (id: string, on: boolean) => {
    setSelected((s) => ({ ...s, [id]: on }));
    setPerms((p) => {
      const next = { ...p };
      if (on) next[id] = next[id] ?? { View: true, Edit: false, Delete: false };
      else delete next[id];
      return next;
    });
  };
  const toggleMany = (ids: string[], on: boolean) => ids.forEach((id) => toggleScreen(id, on));

  const setPerm = (id: string, action: PermissionAction, on: boolean) =>
    setPerms((p) => {
      const current = p[id] ?? { View: true, Edit: false, Delete: false };
      const next = { ...current, [action]: on };
      if (action === "View" && !on) { next.Edit = false; next.Delete = false; }
      if (action !== "View" && on) next.View = true;
      return { ...p, [id]: next };
    });

  // Skip the permissions step entirely when a predefined role is chosen.
  const visibleSteps = roleMode === "custom" ? STEPS : STEPS.filter((s) => s !== "Permissions");
  const stepName = visibleSteps[step];

  const canNext =
    stepName === "User & Credentials" ? !!empId && email.trim().length > 3 && branchIds.length > 0
      : stepName === "Role" ? finalRoleName.length > 1
        : stepName === "Permissions" ? selectedIds.length > 0
          : true;

  const submit = () => {
    if (!employee) return;
    const existing = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!existing) addOrgUser(employee.name, email.trim());
    const target = (existing?.id) ?? `USR-${String(users.length + 1).padStart(2, "0")}`;
    grantRole(target, finalRoleName, branchIds);
    toast.success(`${finalRoleName} assigned to ${employee.name} across ${branchIds.length} branch(es)`);
    setOpen(false); reset();
  };

  return (
    <div className="space-y-4">
      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold">User assignments</div>
            <p className="text-sm text-muted-foreground">
              Pick an employee, set their login credentials and assign a predefined or custom role.
            </p>
          </div>
          <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"
            onClick={() => { reset(); setOpen(true); }}>
            <UserPlus className="h-4 w-4" /> Assign User
          </Button>
        </CardContent>
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">User</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Roles by branch</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border border-gold/30">
                        <AvatarFallback className="bg-gradient-emerald text-white text-xs font-semibold">{initials(u.name)}</AvatarFallback>
                      </Avatar>
                      <div className="font-semibold">{u.name}
                        <div className="text-xs font-normal text-muted-foreground">{u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{u.email}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {u.assignments.length === 0 && <span className="text-xs text-muted-foreground">No roles assigned</span>}
                      {u.assignments.flatMap((a) => a.roles.map((r) => (
                        <Badge key={a.branchId + r} variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                          {r} · {branchName(a.branchId)}
                        </Badge>
                      )))}
                    </div>
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={u.status === "Active"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{u.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
        <DialogContent className="max-w-4xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Assign user access</DialogTitle>
            <DialogDescription>Select the employee, set credentials and grant a role.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap items-center gap-2">
            {visibleSteps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  i === step ? "bg-gradient-emerald text-white shadow-premium"
                    : i < step ? "text-primary" : "text-muted-foreground",
                )}>
                  <span className={cn("grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold",
                    i === step ? "bg-white/20" : i < step ? "bg-primary/15 text-primary" : "bg-muted")}>
                    {i < step ? <Check className="h-3 w-3" /> : i + 1}
                  </span>
                  {s}
                </div>
                {i < visibleSteps.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground/50" />}
              </div>
            ))}
          </div>

          <Separator />

          {stepName === "User & Credentials" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Employee</Label>
                  <Select value={empId} onValueChange={pickEmployee}>
                    <SelectTrigger><SelectValue placeholder="Select an employee" /></SelectTrigger>
                    <SelectContent>
                      {EMPLOYEES.map((e) => (
                        <SelectItem key={e.id} value={e.id}>{e.name} · {e.role} · {e.branch}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Login email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
                </div>
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5"><KeyRound className="h-3.5 w-3.5" /> Temporary password</Label>
                  <Input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Auto-generated if left blank" />
                </div>
                {employee && (
                  <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
                    <div className="font-semibold">{employee.name}</div>
                    <div className="text-xs text-muted-foreground">{employee.id} · {employee.dept} · {employee.role}</div>
                  </div>
                )}
              </div>
              <div>
                <div className="mb-2 text-sm font-medium">Branches this user can manage</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {ALL_MANAGED_BRANCHES.map((b) => (
                    <label key={b.id} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-sm cursor-pointer">
                      <Checkbox checked={!!branches[b.id]} onCheckedChange={(v) => setBranches((p) => ({ ...p, [b.id]: !!v }))} />
                      <span>{b.name}<span className="text-xs text-muted-foreground"> · {b.office}</span></span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {stepName === "Role" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => setRoleMode("predefined")}
                  className={cn("rounded-lg border p-4 text-left transition",
                    roleMode === "predefined" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40")}>
                  <div className="font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Predefined role</div>
                  <p className="text-xs text-muted-foreground mt-1">Use one of the roles already configured.</p>
                </button>
                <button type="button" onClick={() => setRoleMode("custom")}
                  className={cn("rounded-lg border p-4 text-left transition",
                    roleMode === "custom" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40")}>
                  <div className="font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> Custom role</div>
                  <p className="text-xs text-muted-foreground mt-1">Pick modules, submodules, screens and permissions.</p>
                </button>
              </div>
              {roleMode === "predefined" ? (
                <div className="space-y-1.5 max-w-md">
                  <Label>Role</Label>
                  <Select value={roleName} onValueChange={setRoleName}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {ROLES.find((r) => r.name === roleName)?.description}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 max-w-md">
                  <Label>Custom role name</Label>
                  <Input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="e.g. Regional Payroll Reviewer" />
                </div>
              )}
            </div>
          )}

          {stepName === "Permissions" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {selectedIds.length} of {allScreenIds.length} screens selected
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => toggleMany(allScreenIds, true)}>Select all screens</Button>
                  {PERMISSION_ACTIONS.map((a) => (
                    <Button key={a} variant="outline" size="sm" onClick={() => selectedIds.forEach((id) => setPerm(id, a, true))}>
                      All {a}
                    </Button>
                  ))}
                  <Button variant="ghost" size="sm" onClick={() => { setSelected({}); setPerms({}); }}>Clear</Button>
                </div>
              </div>
              <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
                {RBAC_MODULES.map((m) => {
                  const moduleIds = m.submodules.flatMap((s) => s.screens.map((sc) => screenId(m.key, s.key, sc.key)));
                  const allOn = moduleIds.every((id) => selected[id]);
                  return (
                    <div key={m.key} className="rounded-lg border border-border p-4 space-y-3">
                      <label className="flex items-center gap-2.5 font-semibold cursor-pointer">
                        <Checkbox checked={allOn} onCheckedChange={(v) => toggleMany(moduleIds, !!v)} />
                        {m.name}
                        <Badge variant="outline" className="ml-auto border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">
                          {moduleIds.filter((id) => selected[id]).length}/{moduleIds.length}
                        </Badge>
                      </label>
                      <div className="grid gap-3 md:grid-cols-2">
                        {m.submodules.map((s) => {
                          const ids = s.screens.map((sc) => screenId(m.key, s.key, sc.key));
                          const subOn = ids.every((id) => selected[id]);
                          return (
                            <div key={s.key} className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
                              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                                <Checkbox checked={subOn} onCheckedChange={(v) => toggleMany(ids, !!v)} />
                                {s.name}
                              </label>
                              <div className="space-y-2 pl-6">
                                {s.screens.map((sc) => {
                                  const id = screenId(m.key, s.key, sc.key);
                                  const p = perms[id];
                                  return (
                                    <div key={sc.key} className="space-y-1">
                                      <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                                        <Checkbox checked={!!selected[id]} onCheckedChange={(v) => toggleScreen(id, !!v)} />
                                        {sc.name}
                                      </label>
                                      {p && (
                                        <div className="flex flex-wrap gap-3 pl-6">
                                          {PERMISSION_ACTIONS.map((a) => (
                                            <label key={a} className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                                              <Checkbox checked={p[a]} onCheckedChange={(v) => setPerm(id, a, !!v)} />
                                              {a}
                                            </label>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {stepName === "Review & Submit" && (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-4 grid gap-3 sm:grid-cols-2">
                <div><div className="text-xs uppercase tracking-wider text-muted-foreground">Employee</div>
                  <div className="font-medium">{employee?.name ?? "—"}</div></div>
                <div><div className="text-xs uppercase tracking-wider text-muted-foreground">Login email</div>
                  <div className="font-medium">{email}</div></div>
                <div><div className="text-xs uppercase tracking-wider text-muted-foreground">Password</div>
                  <div className="font-medium">{password ? "•".repeat(password.length) : "Auto-generated"}</div></div>
                <div><div className="text-xs uppercase tracking-wider text-muted-foreground">Role</div>
                  <div className="font-medium">{finalRoleName} <span className="text-xs text-muted-foreground">({roleMode})</span></div></div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Branches</div>
                <div className="flex flex-wrap gap-1.5">
                  {branchIds.map((id) => (
                    <Badge key={id} variant="outline" className="border-primary/30 bg-primary/10 text-primary">{branchName(id)}</Badge>
                  ))}
                </div>
              </div>
              {roleMode === "custom" && (
                <div className="overflow-x-auto rounded-lg border border-border max-h-[35vh]">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                      <tr><th className="p-3 text-left">Screen</th>{PERMISSION_ACTIONS.map((a) => <th key={a} className="p-3 text-center">{a}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {RBAC_MODULES.flatMap((m) => m.submodules.flatMap((s) => s.screens
                        .filter((sc) => selected[screenId(m.key, s.key, sc.key)])
                        .map((sc) => {
                          const id = screenId(m.key, s.key, sc.key);
                          const p = perms[id] ?? { View: true, Edit: false, Delete: false };
                          return (
                            <tr key={id}>
                              <td className="p-3">{m.name} › {s.name} › <span className="font-medium">{sc.name}</span></td>
                              {PERMISSION_ACTIONS.map((a) => (
                                <td key={a} className="p-3 text-center">{p[a] ? <Check className="mx-auto h-4 w-4 text-primary" /> : "—"}</td>
                              ))}
                            </tr>
                          );
                        })))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            {step > 0 && <Button variant="outline" onClick={() => setStep((s) => s - 1)}>Back</Button>}
            {step < visibleSteps.length - 1 ? (
              <Button className="bg-gradient-emerald text-white" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button className="bg-gradient-emerald text-white" onClick={submit}>Submit assignment</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
