import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { EMPLOYEES } from "@/lib/employee-directory";
import {
  addProjectTask, updateProjectTask, postTaskUpdate, approveTaskUpdate, rejectTaskUpdate,
  PROJECT_PRIORITIES, PROJECT_TASK_STATUSES, taskStatusClass, approvalClass,
  type Project, type ProjectTask, type ProjectPriority, type ProjectTaskStatus,
} from "@/lib/project-data";
import { nameOf } from "./project-shared";

export function NewTaskDialog({ projects, currentUser, onDone }: { projects: Project[]; currentUser: string; onDone: () => void }) {
  const [f, setF] = useState<Record<string, string>>({ priority: "Medium", projectId: "none", estimatedHours: "8" });
  const [assignees, setAssignees] = useState<string[]>([]);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = (f.name ?? "").trim() && assignees.length > 0 && f.dueDate && f.startDate;

  function submit() {
    addProjectTask({
      projectId: f.projectId === "none" ? null : f.projectId,
      name: f.name.trim(),
      description: (f.description ?? "").trim(),
      assignees,
      priority: (f.priority as ProjectPriority) ?? "Medium",
      estimatedHours: Number(f.estimatedHours ?? 0),
      startDate: f.startDate,
      dueDate: f.dueDate,
      createdBy: currentUser,
    });
    toast.success("Task created and assigned");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Create task</DialogTitle>
        <DialogDescription>Assign work under a project or as a miscellaneous task.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Task name *</Label>
          <Input value={f.name ?? ""} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Description</Label>
          <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Project</Label>
          <Select value={f.projectId} onValueChange={(v) => set("projectId", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Miscellaneous (no project)</SelectItem>
              {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Assign to * (multiple)</Label>
          <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-border p-3 max-h-52 overflow-y-auto">
            {EMPLOYEES.map((e) => (
              <label key={e.id} className="flex items-center gap-2 text-sm">
                <Checkbox checked={assignees.includes(e.id)} onCheckedChange={(v) => setAssignees((p) => v ? [...p, e.id] : p.filter((x) => x !== e.id))} />
                <span>{e.name} <span className="text-xs text-muted-foreground">· {e.role}</span></span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={f.priority} onValueChange={(v) => set("priority", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Estimated hours</Label>
          <Input type="number" step="0.5" value={f.estimatedHours ?? ""} onChange={(e) => set("estimatedHours", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Start date *</Label>
          <Input type="date" value={f.startDate ?? ""} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Due date *</Label>
          <Input type="date" value={f.dueDate ?? ""} onChange={(e) => set("dueDate", e.target.value)} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" disabled={!valid} onClick={submit}>Create & Assign</Button>
      </DialogFooter>
    </DialogContent>
  );
}

export function EditTaskDialog({ task, projects, onDone }: { task: ProjectTask; projects: Project[]; onDone: () => void }) {
  const [f, setF] = useState({ ...task, projectId: task.projectId ?? "none" });
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  function submit() {
    updateProjectTask(task.id, {
      name: f.name, description: f.description,
      projectId: f.projectId === "none" ? null : f.projectId,
      priority: f.priority, status: f.status,
      estimatedHours: Number(f.estimatedHours), loggedHours: Number(f.loggedHours),
      startDate: f.startDate, dueDate: f.dueDate, progress: Number(f.progress),
    });
    toast.success("Task updated");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Edit task</DialogTitle>
        <DialogDescription>{task.id}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Task name</Label>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Description</Label>
          <Textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Project</Label>
          <Select value={f.projectId} onValueChange={(v) => set("projectId", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Miscellaneous</SelectItem>
              {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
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
          <Select value={f.status} onValueChange={(v) => set("status", v as ProjectTaskStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROJECT_TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Estimated hours</Label>
          <Input type="number" step="0.5" value={f.estimatedHours} onChange={(e) => set("estimatedHours", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Logged hours</Label>
          <Input type="number" step="0.5" value={f.loggedHours} onChange={(e) => set("loggedHours", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Start date</Label>
          <Input type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Due date</Label>
          <Input type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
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

export function TaskDetailView({ task, project, selfView, currentUser }: {
  task: ProjectTask; project: Project | undefined; selfView: boolean; currentUser: string;
}) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>{task.name}</DialogTitle>
        <DialogDescription>{task.id} · {project ? project.name : "Miscellaneous"} · created by {task.createdBy}</DialogDescription>
      </DialogHeader>
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">{task.description}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {([
            ["Priority", task.priority],
            ["Status", task.status],
            ["Approval", task.approval],
            ["Estimated", `${task.estimatedHours} h`],
            ["Logged", `${task.loggedHours} h`],
            ["Start", task.startDate],
            ["Due", task.dueDate],
            ["Progress", `${task.progress}%`],
            ["Assignees", task.assignees.map(nameOf).join(", ")],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className="text-sm font-medium mt-0.5">{v}</div>
            </div>
          ))}
        </div>
        {task.updates.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-semibold">Update trail</div>
            {task.updates.map((u, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="text-xs text-muted-foreground">{u.at} · {u.by}</div>
                <div className="text-sm mt-0.5">{u.note}</div>
                {(u.hours !== undefined || u.progress !== undefined || u.status) && (
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                    {u.hours !== undefined && <Badge variant="outline">{u.hours}h logged</Badge>}
                    {u.progress !== undefined && <Badge variant="outline">{u.progress}% progress</Badge>}
                    {u.status && <Badge variant="outline">{u.status}</Badge>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function PostUpdateDialog({ task, empName, onDone }: { task: ProjectTask; empName: string; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [hours, setHours] = useState(String(task.loggedHours));
  const [progress, setProgress] = useState(String(task.progress));
  const [status, setStatus] = useState<ProjectTaskStatus>(task.status);

  function submit() {
    postTaskUpdate(task.id, empName, note.trim(), { hours: Number(hours), progress: Number(progress), status });
    toast.success("Update submitted for manager approval");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Post update</DialogTitle>
        <DialogDescription>{task.name}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Note</Label>
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you work on?" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Hours logged</Label>
            <Input type="number" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Progress (%)</Label>
            <Input type="number" min={0} max={100} value={progress} onChange={(e) => setProgress(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Requested status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ProjectTaskStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PROJECT_TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" disabled={!note.trim()} onClick={submit}>Submit for approval</Button>
      </DialogFooter>
    </DialogContent>
  );
}

export function PendingUpdateRow({ task, project, onDecided }: { task: ProjectTask; project: Project | undefined; onDecided: () => void }) {
  const [reason, setReason] = useState("");
  const latest = task.updates[0];
  return (
    <div className="rounded-lg border border-border p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold text-sm">{task.name}</div>
          <div className="text-xs text-muted-foreground">{task.id} · {project ? project.name : "Miscellaneous"}</div>
        </div>
        <Badge variant="outline" className={approvalClass(task.approval)}>{task.approval}</Badge>
      </div>
      {latest && (
        <div className="text-sm">
          <div className="text-muted-foreground">{latest.at} · {latest.by}</div>
          <div>{latest.note}</div>
          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
            {latest.hours !== undefined && <Badge variant="outline">{latest.hours}h</Badge>}
            {latest.progress !== undefined && <Badge variant="outline">{latest.progress}%</Badge>}
            {latest.status && <Badge variant="outline">{latest.status}</Badge>}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Input placeholder="Rejection reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} className="max-w-xs" />
        <Button size="sm" className="bg-gradient-emerald text-white" onClick={() => { approveTaskUpdate(task.id, "Subh Sahoo"); toast.success("Update approved"); onDecided(); }}>Approve</Button>
        <Button size="sm" variant="outline" className="text-destructive" onClick={() => { rejectTaskUpdate(task.id, "Subh Sahoo", reason.trim() || "Not sufficient detail"); toast.success("Update rejected"); onDecided(); }}>Reject</Button>
      </div>
    </div>
  );
}
