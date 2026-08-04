import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { KeyRound, Plus, Check, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { RBAC_MODULES, PERMISSION_ACTIONS, screenId, ORG_USERS, type PermissionAction } from "@/lib/rbac";
import { ALL_MANAGED_BRANCHES } from "@/lib/branch-session";

type TempGrant = {
  id: string;
  user: string;
  branch: string;
  from: string;
  to: string;
  reason: string;
  screens: { id: string; label: string; perms: PermissionAction[] }[];
  status: "Active" | "Revoked";
};

const SEED: TempGrant[] = [
  {
    id: "TMP-001", user: "Priya Nair", branch: "Bengaluru HQ", from: "2026-07-25", to: "2026-08-08",
    reason: "Covering payroll while the Payroll Admin is on leave",
    screens: [
      { id: "payroll.run.payroll-run", label: "Payroll › Payroll Run › Process Payroll", perms: ["View", "Edit"] },
      { id: "payroll.run.payslips", label: "Payroll › Payroll Run › Payslips", perms: ["View"] },
    ],
    status: "Active",
  },
];

const STEPS = ["User & window", "Modules & permissions", "Review & submit"];

export function TemporaryAccessTab() {
  const [grants, setGrants] = useSharedList<TempGrant>("temp-grants", SEED);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const [user, setUser] = useState("");
  const [branch, setBranch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [perms, setPerms] = useState<Record<string, PermissionAction[]>>({});

  const labelFor = (m: any, s: any, sc: any) => `${m.name} › ${s.name} › ${sc.name}`;

  const togglePerm = (id: string, action: PermissionAction, on: boolean) =>
    setPerms((p) => {
      const cur = p[id] ?? [];
      const next = on ? Array.from(new Set([...cur, action])) : cur.filter((a) => a !== action);
      const copy = { ...p };
      if (next.length) copy[id] = next; else delete copy[id];
      return copy;
    });

  const selected = Object.entries(perms);
  const canNext = step === 0 ? !!user && !!from && !!to : step === 1 ? selected.length > 0 : true;

  function reset() {
    setStep(0); setUser(""); setBranch(""); setFrom(""); setTo(""); setReason(""); setPerms({});
  }

  function submit() {
    const screens = selected.map(([id, list]) => {
      let label = id;
      RBAC_MODULES.forEach((m) => m.submodules.forEach((s) => s.screens.forEach((sc) => {
        if (screenId(m.key, s.key, sc.key) === id) label = labelFor(m, s, sc);
      })));
      return { id, label, perms: list };
    });
    setGrants((p) => [{
      id: `TMP-${String(p.length + 1).padStart(3, "0")}`,
      user, branch: branch || "All branches", from, to, reason, screens, status: "Active" as const,
    }, ...p]);
    toast.success(`Temporary access granted to ${user} until ${to}`);
    setOpen(false); reset();
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><KeyRound className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">Temporary Access</div>
            <div className="text-xs text-muted-foreground">Time-boxed permissions that expire automatically</div>
          </div>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Grant Access</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Grant temporary access</DialogTitle>
              <DialogDescription>Pick the person, the exact screens and permissions, then review before granting.</DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-2 py-2">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
                    i === step ? "bg-gradient-emerald text-white" : i < step ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}>
                    {i < step ? <Check className="h-3 w-3" /> : <span>{i + 1}</span>} {s}
                  </div>
                  {i < STEPS.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">User <span className="text-destructive">*</span></Label>
                  <Select value={user} onValueChange={setUser}>
                    <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
                    <SelectContent>{ORG_USERS.map((u) => <SelectItem key={u.id} value={u.name}>{u.name} · {u.email}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">Branch scope</Label>
                  <Select value={branch} onValueChange={setBranch}>
                    <SelectTrigger><SelectValue placeholder="All branches" /></SelectTrigger>
                    <SelectContent>{ALL_MANAGED_BRANCHES.map((b) => <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Valid from <span className="text-destructive">*</span></Label>
                  <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Valid to <span className="text-destructive">*</span></Label>
                  <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground">Reason</Label>
                  <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Covering payroll during leave" />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                {RBAC_MODULES.map((m) => (
                  <div key={m.key} className="rounded-lg border border-border">
                    <div className="bg-muted/40 px-3 py-2 text-sm font-semibold">{m.name}</div>
                    {m.submodules.map((s) => (
                      <div key={s.key} className="border-t border-border px-3 py-2">
                        <div className="text-xs font-medium text-muted-foreground mb-2">{s.name}</div>
                        <div className="space-y-2">
                          {s.screens.map((sc) => {
                            const id = screenId(m.key, s.key, sc.key);
                            return (
                              <div key={id} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted/30 px-3 py-2">
                                <div className="text-sm">{sc.name}</div>
                                <div className="flex gap-3">
                                  {PERMISSION_ACTIONS.map((a) => (
                                    <label key={a} className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                                      <Checkbox checked={(perms[id] ?? []).includes(a)} onCheckedChange={(v) => togglePerm(id, a, !!v)} /> {a}
                                    </label>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-muted/30 p-4 grid gap-2 sm:grid-cols-2 text-sm">
                  <div><span className="text-muted-foreground">User:</span> <span className="font-medium">{user}</span></div>
                  <div><span className="text-muted-foreground">Branch:</span> <span className="font-medium">{branch || "All branches"}</span></div>
                  <div><span className="text-muted-foreground">Window:</span> <span className="font-medium">{from} → {to}</span></div>
                  <div><span className="text-muted-foreground">Screens:</span> <span className="font-medium">{selected.length}</span></div>
                  {reason && <div className="sm:col-span-2"><span className="text-muted-foreground">Reason:</span> {reason}</div>}
                </div>
                <div className="space-y-2">
                  {selected.map(([id, list]) => {
                    let label = id;
                    RBAC_MODULES.forEach((m) => m.submodules.forEach((s) => s.screens.forEach((sc) => {
                      if (screenId(m.key, s.key, sc.key) === id) label = labelFor(m, s, sc);
                    })));
                    return (
                      <div key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
                        <span>{label}</span>
                        <div className="flex gap-1">{list.map((p) => <Badge key={p} variant="outline" className="border-primary/30 bg-primary/10 text-primary">{p}</Badge>)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              {step > 0 && <Button variant="outline" onClick={() => setStep((s) => s - 1)}>Back</Button>}
              {step < 2 ? (
                <Button disabled={!canNext} className="bg-gradient-emerald text-white" onClick={() => setStep((s) => s + 1)}>Continue</Button>
              ) : (
                <Button className="bg-gradient-emerald text-white" onClick={submit}>Grant access</Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Ref</th><th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Branch</th><th className="p-3 text-left">Window</th>
              <th className="p-3 text-left">Screens & permissions</th><th className="p-3 text-left">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {grants.map((g) => (
              <tr key={g.id} className="hover:bg-muted/30 align-top">
                <td className="p-3 font-mono text-xs text-muted-foreground">{g.id}</td>
                <td className="p-3 font-medium">{g.user}<div className="text-xs font-normal text-muted-foreground">{g.reason}</div></td>
                <td className="p-3 text-muted-foreground">{g.branch}</td>
                <td className="p-3 text-muted-foreground">{g.from} → {g.to}</td>
                <td className="p-3">
                  <div className="space-y-1">
                    {g.screens.map((s) => (
                      <div key={s.id} className="text-xs">
                        {s.label} <span className="text-muted-foreground">({s.perms.join(", ")})</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="p-3">
                  <Badge variant="outline" className={g.status === "Active" ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground"}>{g.status}</Badge>
                </td>
                <td className="p-3 text-right">
                  {g.status === "Active" && (
                    <Button size="sm" variant="ghost" onClick={() => {
                      setGrants((p) => p.map((x) => (x.id === g.id ? { ...x, status: "Revoked" as const } : x)));
                      toast.success("Temporary access revoked");
                    }}>Revoke</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}
