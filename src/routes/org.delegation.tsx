import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { UserCog, Plus, Check, X, History } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEES } from "@/lib/employee-directory";
import {
  DELEGATABLE_MODULES, DELEGATION_LEVELS, addDelegation, delegationTone, effectiveStatus,
  setDelegationStatus, useDelegations, type Delegation, type DelegationLevel,
} from "@/lib/delegation-data";

export const Route = createFileRoute("/org/delegation")({
  head: () => ({
    meta: [
      { title: "Role Delegation — SeerHR" },
      { name: "description", content: "Delegate module responsibilities from any user to another employee for a bounded period with auto-expiry and full history." },
      { property: "og:title", content: "Role Delegation — SeerHR" },
      { property: "og:description", content: "Universal, time-bound delegation of responsibilities across every module." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DelegationPage,
});

function DelegationPage() {
  const rows = useDelegations();
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<Delegation | null>(null);

  const filtered = useMemo(
    () => rows.filter((d) => status === "all" || effectiveStatus(d) === status),
    [rows, status],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <UserCog className="h-6 w-6 text-primary" /> Role Delegation
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Any user can hand selected module responsibilities to a colleague for a fixed period. Delegations expire automatically.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active delegations", value: rows.filter((d) => effectiveStatus(d) === "Active").length },
          { label: "Awaiting approval", value: rows.filter((d) => effectiveStatus(d) === "Pending Approval").length },
          { label: "Total on record", value: rows.length },
        ].map((s) => (
          <Card key={s.label} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="text-2xl font-bold mt-1">{s.value}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["Pending Approval", "Active", "Expired", "Revoked", "Rejected"].map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> New Delegation
            </Button>
          </DialogTrigger>
          <DelegationDialog onDone={() => setOpen(false)} />
        </Dialog>
      </CardContent></Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Ref</th>
                <th className="p-3 text-left">Delegated by</th>
                <th className="p-3 text-left">Delegated to</th>
                <th className="p-3 text-left">Modules</th>
                <th className="p-3 text-left">Permission</th>
                <th className="p-3 text-left">Period</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((d) => {
                const st = effectiveStatus(d);
                return (
                  <tr key={d.id} className="hover:bg-muted/30 align-top">
                    <td className="p-3 font-medium">{d.id}</td>
                    <td className="p-3">{d.from}<div className="text-xs text-muted-foreground">{d.fromId}</div></td>
                    <td className="p-3">{d.to}<div className="text-xs text-muted-foreground">{d.toId}</div></td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {d.modules.map((m) => <Badge key={m} variant="outline" className="text-[10px]">{m}</Badge>)}
                      </div>
                    </td>
                    <td className="p-3">{d.level}</td>
                    <td className="p-3 text-xs text-muted-foreground">{d.start} → {d.end}</td>
                    <td className="p-3"><Badge variant="outline" className={delegationTone(st)}>{st}</Badge></td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        {st === "Pending Approval" && (
                          <>
                            <Button size="sm" variant="ghost"
                              onClick={() => { setDelegationStatus(d.id, "Active", "Org Admin"); toast.success("Delegation approved"); }}>
                              <Check className="h-4 w-4 text-primary" />
                            </Button>
                            <Button size="sm" variant="ghost"
                              onClick={() => { setDelegationStatus(d.id, "Rejected", "Org Admin"); toast.success("Delegation rejected"); }}>
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                        {st === "Active" && (
                          <Button size="sm" variant="outline" className="text-destructive"
                            onClick={() => { setDelegationStatus(d.id, "Revoked", "Org Admin"); toast.success("Delegation revoked"); }}>
                            Revoke
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setHistory(d)}><History className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">No delegations match this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!history} onOpenChange={(o) => !o && setHistory(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delegation history</DialogTitle>
            <DialogDescription>{history?.from} → {history?.to}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {history?.history.map((h, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="text-sm font-medium">{h.action}</div>
                <div className="text-xs text-muted-foreground">{h.by} · {h.at}</div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DelegationDialog({ onDone }: { onDone: () => void }) {
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [modules, setModules] = useState<string[]>([]);
  const [level, setLevel] = useState<DelegationLevel>("View Only");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [requiresApproval, setRequiresApproval] = useState(false);

  const from = EMPLOYEES.find((e) => e.id === fromId);
  const to = EMPLOYEES.find((e) => e.id === toId);
  const valid = from && to && fromId !== toId && modules.length > 0 && start && end;
  const allSelected = modules.length === DELEGATABLE_MODULES.length;

  return (
    <DialogContent className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>New delegation</DialogTitle>
        <DialogDescription>Hand over selected responsibilities for a bounded period. Access expires automatically on the end date.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2 sm:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Delegated by *</Label>
          <Select value={fromId} onValueChange={setFromId}>
            <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
            <SelectContent>{EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Delegated to *</Label>
          <Select value={toId} onValueChange={setToId}>
            <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
            <SelectContent>
              {EMPLOYEES.filter((e) => e.id !== fromId).map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Permission level *</Label>
          <Select value={level} onValueChange={(v) => setLevel(v as DelegationLevel)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{DELEGATION_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <div className="text-sm font-medium">Needs approval</div>
            <div className="text-xs text-muted-foreground">Route through an approver first</div>
          </div>
          <Switch checked={requiresApproval} onCheckedChange={setRequiresApproval} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Start date *</Label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">End date *</Label>
          <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <div className="flex items-center gap-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Modules *</Label>
            <Button size="sm" variant="ghost" className="ml-auto h-7 text-xs"
              onClick={() => setModules(allSelected ? [] : [...DELEGATABLE_MODULES])}>
              {allSelected ? "Clear all" : "Select all"}
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3 rounded-lg border border-border p-3">
            {DELEGATABLE_MODULES.map((m) => (
              <label key={m} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={modules.includes(m)}
                  onCheckedChange={(v) => setModules((p) => (v ? [...p, m] : p.filter((x) => x !== m)))} />
                {m}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Reason</Label>
          <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Annual leave cover" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button disabled={!valid} className="bg-gradient-emerald text-white"
          onClick={() => {
            addDelegation({
              fromId: from!.id, from: from!.name, toId: to!.id, to: to!.name,
              modules, level, start, end, reason: reason.trim(),
              status: requiresApproval ? "Pending Approval" : "Active", requiresApproval,
            });
            toast.success(`Responsibilities delegated to ${to!.name}`);
            onDone();
          }}>
          Create delegation
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
