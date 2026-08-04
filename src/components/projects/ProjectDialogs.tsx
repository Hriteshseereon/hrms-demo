import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { EMPLOYEES } from "@/lib/employee-directory";
import { SEEREON_USERS } from "@/lib/auth-session";
import {
  addProject, updateProject, addProjectMember, removeProjectMember,
  PROJECT_PRIORITIES, PROJECT_STATUSES, type Project, type ProjectPriority, type ProjectStatus,
} from "@/lib/project-data";
import { nameOf } from "./project-shared";

const MANAGERS = SEEREON_USERS.filter((u) => u.role === "Manager" || u.role === "HR" || u.role === "Admin");

export function NewProjectDialog({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState<Record<string, string>>({ priority: "Medium", status: "Planning", managerId: MANAGERS[0]?.id ?? "" });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const manager = SEEREON_USERS.find((u) => u.id === f.managerId);
  const valid = (f.name ?? "").trim() && (f.code ?? "").trim() && (f.client ?? "").trim() && f.managerId && f.startDate && f.endDate;

  function submit() {
    if (!manager) return;
    addProject({
      name: f.name.trim(),
      code: f.code.trim(),
      client: f.client.trim(),
      description: (f.description ?? "").trim(),
      manager: manager.name,
      managerId: manager.id,
      startDate: f.startDate,
      endDate: f.endDate,
      priority: (f.priority as ProjectPriority) ?? "Medium",
      status: f.status as ProjectStatus,
    });
    toast.success("Project created");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Create project</DialogTitle>
        <DialogDescription>Set up a new client engagement with a manager and timeline.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Project name *</Label>
          <Input value={f.name ?? ""} onChange={(e) => set("name", e.target.value)} placeholder="NorthBridge Bank — Core Ledger Migration" />
        </div>
        <div className="space-y-1.5">
          <Label>Project code *</Label>
          <Input value={f.code ?? ""} onChange={(e) => set("code", e.target.value)} placeholder="NBB-CLM" />
        </div>
        <div className="space-y-1.5">
          <Label>Client *</Label>
          <Input value={f.client ?? ""} onChange={(e) => set("client", e.target.value)} placeholder="NorthBridge Bank Ltd." />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Description</Label>
          <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Manager *</Label>
          <Select value={f.managerId} onValueChange={(v) => set("managerId", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{MANAGERS.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={f.priority} onValueChange={(v) => set("priority", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={f.status} onValueChange={(v) => set("status", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Start date *</Label>
          <Input type="date" value={f.startDate ?? ""} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>End date *</Label>
          <Input type="date" value={f.endDate ?? ""} onChange={(e) => set("endDate", e.target.value)} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" disabled={!valid} onClick={submit}>Create Project</Button>
      </DialogFooter>
    </DialogContent>
  );
}

export function EditProjectDialog({ project, onDone }: { project: Project; onDone: () => void }) {
  const [f, setF] = useState({ ...project });
  const set = (k: keyof Project, v: string) => setF((p) => ({ ...p, [k]: v }));

  function submit() {
    updateProject(project.id, {
      name: f.name, code: f.code, client: f.client, description: f.description,
      startDate: f.startDate, endDate: f.endDate,
      priority: f.priority, status: f.status,
      progress: Number(f.progress),
    });
    toast.success("Project updated");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Edit project</DialogTitle>
        <DialogDescription>{project.id} · {project.code}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Project name</Label>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Project code</Label>
          <Input value={f.code} onChange={(e) => set("code", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Client</Label>
          <Input value={f.client} onChange={(e) => set("client", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Description</Label>
          <Textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={f.priority} onValueChange={(v) => set("priority", v as ProjectPriority)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={f.status} onValueChange={(v) => set("status", v as ProjectStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Start date</Label>
          <Input type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>End date</Label>
          <Input type="date" value={f.endDate} onChange={(e) => set("endDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Progress (%)</Label>
          <Input type="number" min={0} max={100} value={f.progress} onChange={(e) => set("progress", e.target.value)} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>Save changes</Button>
      </DialogFooter>
    </DialogContent>
  );
}

export function MembersDialog({ project, onDone }: { project: Project; onDone: () => void }) {
  const [empId, setEmpId] = useState("");
  const [role, setRole] = useState("");
  const available = EMPLOYEES.filter((e) => !project.members.some((m) => m.empId === e.id));

  function add() {
    const e = EMPLOYEES.find((x) => x.id === empId);
    if (!e) return;
    addProjectMember(project.id, { empId: e.id, name: e.name, role: role.trim() || e.role });
    setEmpId(""); setRole("");
    toast.success("Member added");
  }

  return (
    <DialogContent className="sm:max-w-lg max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Project members</DialogTitle>
        <DialogDescription>{project.name}</DialogDescription>
      </DialogHeader>
      <div className="space-y-3">
        {project.members.map((m) => (
          <div key={m.empId} className="flex items-center justify-between rounded-lg border border-border p-2.5">
            <div>
              <div className="text-sm font-medium">{m.name}</div>
              <div className="text-xs text-muted-foreground">{m.role}</div>
            </div>
            {m.empId !== project.managerId && (
              <Button size="sm" variant="outline" className="text-destructive" onClick={() => { removeProjectMember(project.id, m.empId); toast.success("Member removed"); }}>
                Remove
              </Button>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-end gap-2 pt-2 border-t border-border">
        <div className="flex-1 space-y-1.5">
          <Label>Add member</Label>
          <Select value={empId} onValueChange={setEmpId}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>{available.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex-1 space-y-1.5">
          <Label>Role</Label>
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. QA Engineer" />
        </div>
        <Button disabled={!empId} onClick={add}>Add</Button>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Close</Button>
      </DialogFooter>
    </DialogContent>
  );
}
