import { useMemo, useState } from "react";
import { Plus, Paperclip, Users, Clock3, AlarmClock, CheckCircle2, ListTodo, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { EMPLOYEES } from "@/lib/employee-directory";
import {
  useTasks, addTask, updateTask, addTaskUpdate, priorityClass, statusToneClass, dueDateClass, isDelayed,
  TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskPriority, type TaskStatus,
} from "@/lib/task-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

const nameOf = (id: string) => EMPLOYEES.find((e) => e.id === id)?.name ?? id;

function Kpi({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <Card className="shadow-card"><CardContent className="p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1.5 text-2xl font-bold tracking-tight">{value}</div>
    </CardContent></Card>
  );
}

export function TaskBoard({
  scopeEmployeeId, title = "Task Management", canCreate = true,
}: { scopeEmployeeId?: string; title?: string; canCreate?: boolean }) {
  const all = useTasks();
  const tasks = useMemo(
    () => (scopeEmployeeId ? all.filter((t) => t.assignees.includes(scopeEmployeeId)) : all),
    [all, scopeEmployeeId],
  );

  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Task | null>(null);

  const rows = tasks.filter((t) =>
    (status === "all" || t.status === status) && (priority === "all" || t.priority === priority));

  const kpi = {
    total: tasks.length,
    active: tasks.filter((t) => t.status === "In Progress").length,
    done: tasks.filter((t) => t.status === "Completed").length,
    overdue: tasks.filter((t) => t.status !== "Completed" && t.dueDate < "2026-07-29").length,
  };

  const columns = ["Task", "Name", "Assignees", "Priority", "Start", "End", "Due", "Deadline", "Est. hrs", "Logged hrs", "Progress %", "Status"];
  const reportRows: (string | number)[][] = rows.map((t) => [
    t.id, t.name, t.assignees.map(nameOf).join(", "), t.priority, t.startDate, t.endDate,
    t.dueDate, t.deadline, t.estimatedHours, t.loggedHours, Math.round(t.progress), t.status,
  ]);

  function downloadPdf() {
    const ok = exportReportPdf({
      title: `${title} — Register`,
      subtitle: scopeEmployeeId ? `Tasks assigned to ${nameOf(scopeEmployeeId)}` : "All assigned tasks with effort and progress",
      filters: [
        { label: "Status", value: status === "all" ? "All statuses" : status },
        { label: "Priority", value: priority === "all" ? "All priorities" : priority },
      ],
      summary: [
        { label: "Total", value: String(kpi.total) },
        { label: "In progress", value: String(kpi.active) },
        { label: "Completed", value: String(kpi.done) },
        { label: "Overdue", value: String(kpi.overdue) },
      ],
      columns, rows: reportRows,
    });
    if (ok) toast.success("Task register PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total Tasks" value={String(kpi.total)} icon={ListTodo} />
        <Kpi label="In Progress" value={String(kpi.active)} icon={Clock3} />
        <Kpi label="Completed" value={String(kpi.done)} icon={CheckCircle2} />
        <Kpi label="Overdue" value={String(kpi.overdue)} icon={AlarmClock} />
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[170px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="w-[170px]"><SelectValue placeholder="Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {TASK_PRIORITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{rows.length} of {tasks.length}</span>
            <Button size="sm" variant="outline" onClick={() => { exportCsv("tasks", columns, reportRows); toast.success("CSV exported"); }}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button size="sm" variant="outline" onClick={downloadPdf}>
              <FileText className="h-4 w-4" /> PDF
            </Button>
            {canCreate && (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Task</Button>
                </DialogTrigger>
                <NewTaskDialog onDone={() => setOpen(false)} />
              </Dialog>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Task</th>
                <th className="p-3 text-left">Assignees</th>
                <th className="p-3 text-left">Priority</th>
                <th className="p-3 text-left">Date Range</th>
                <th className="p-3 text-left">Due / Deadline</th>
                <th className="p-3 text-left">Est. / Logged</th>
                <th className="p-3 text-left">Progress</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((t) => (
                <tr key={t.id} onClick={() => setDetail(t)} className="hover:bg-muted/30 transition cursor-pointer">
                  <td className="p-3 max-w-[300px]">
                    <div className="font-semibold flex items-center gap-2">
                      {t.name}{t.attachment && <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{t.id} · {t.description}</div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {t.assignees.map((a) => (
                        <Badge key={a} variant="outline" className="text-[10px]">{nameOf(a)}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="p-3"><Badge variant="outline" className={priorityClass(t.priority)}>{t.priority}</Badge></td>
                  <td className="p-3 whitespace-nowrap text-muted-foreground">{t.startDate} → {t.endDate}</td>
                  <td className="p-3 whitespace-nowrap">
                    <div className={dueDateClass(t)}>
                      {t.dueDate}{isDelayed(t) ? " · delayed" : ""}
                    </div>
                    <div className="text-xs text-muted-foreground">{t.deadline.replace("T", " ")}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{t.estimatedHours} h / <span className="text-muted-foreground">{t.loggedHours} h</span></td>
                  <td className="p-3 min-w-[140px]">
                    <div className="flex items-center gap-2">
                      <Progress value={t.progress} className="h-2 flex-1" />
                      <span className="text-xs font-semibold">{t.progress}%</span>
                    </div>
                  </td>
                  <td className="p-3"><Badge variant="outline" className={statusToneClass(t)}>{t.status}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">No tasks match the current filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
          {detail && <TaskDetail task={all.find((t) => t.id === detail.id) ?? detail} selfView={!!scopeEmployeeId} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaskDetail({ task, selfView }: { task: Task; selfView: boolean }) {
  const [note, setNote] = useState("");
  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">{task.name}</DialogTitle>
        <DialogDescription>{task.id} · created by {task.createdBy}</DialogDescription>
      </DialogHeader>

      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">{task.description}</p>

        <div className="grid gap-4 sm:grid-cols-3">
          {([
            ["Priority", task.priority],
            ["Estimated", `${task.estimatedHours} h`],
            ["Logged", `${task.loggedHours} h`],
            ["Start", task.startDate],
            ["End", task.endDate],
            ["Due date", task.dueDate],
            ["Deadline", task.deadline.replace("T", " ")],
            ["Attachment", task.attachment ?? "—"],
            ["Assignees", task.assignees.map(nameOf).join(", ")],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k}>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className="text-sm font-medium mt-0.5">{v}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3 rounded-lg border border-border p-4">
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={task.status} onValueChange={(v) => { updateTask(task.id, { status: v as TaskStatus, progress: v === "Completed" ? 100 : task.progress }); toast.success("Status updated"); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TASK_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Progress (%)</Label>
            <Input type="number" min={0} max={100} value={task.progress}
              onChange={(e) => updateTask(task.id, { progress: Math.max(0, Math.min(100, Number(e.target.value))) })} />
          </div>
          <div className="space-y-1.5">
            <Label>Hours logged</Label>
            <Input type="number" step="0.5" value={task.loggedHours}
              onChange={(e) => updateTask(task.id, { loggedHours: Number(e.target.value) })} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Add an update</Label>
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="What changed on this task?" />
          <div className="flex justify-end">
            <Button size="sm" className="bg-gradient-emerald text-white" disabled={!note.trim()}
              onClick={() => { addTaskUpdate(task.id, selfView ? "Me" : "Varen Mishra", note.trim()); setNote(""); toast.success("Update added"); }}>
              Post Update
            </Button>
          </div>
        </div>

        {task.updates.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-semibold">Activity</div>
            {task.updates.map((u, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="text-xs text-muted-foreground">{u.at} · {u.by}</div>
                <div className="text-sm mt-0.5">{u.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function NewTaskDialog({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState<Record<string, string>>({ priority: "Medium", estimatedHours: "8" });
  const [assignees, setAssignees] = useState<string[]>([]);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const valid = (f.name ?? "").trim() && assignees.length > 0 && f.dueDate;

  function submit() {
    addTask({
      name: f.name.trim(),
      description: (f.description ?? "").trim(),
      assignees,
      priority: (f.priority as TaskPriority) ?? "Medium",
      estimatedHours: Number(f.estimatedHours ?? 0),
      startDate: f.startDate ?? "",
      endDate: f.endDate ?? "",
      dueDate: f.dueDate ?? "",
      deadline: f.deadline ?? `${f.dueDate}T18:00`,
      attachment: f.attachment || undefined,
      createdBy: "Varen Mishra",
    });
    toast.success("Task created and assigned");
    onDone();
  }

  return (
    <DialogContent className="sm:max-w-2xl max-h-[88vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Create task</DialogTitle>
        <DialogDescription>Assign work to one or more employees with a deadline and effort estimate.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Task name *</Label>
          <Input value={f.name ?? ""} onChange={(e) => set("name", e.target.value)} placeholder="Q3 payroll data reconciliation" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Task description</Label>
          <Textarea rows={3} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} placeholder="What needs to be done and what does done look like?" />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> Assign to employees * (multiple)</Label>
          <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-border p-3 max-h-52 overflow-y-auto">
            {EMPLOYEES.map((e) => (
              <label key={e.id} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={assignees.includes(e.id)}
                  onCheckedChange={(v) => setAssignees((p) => v ? [...p, e.id] : p.filter((x) => x !== e.id))}
                />
                <span>{e.name} <span className="text-xs text-muted-foreground">· {e.role}</span></span>
              </label>
            ))}
          </div>
          {assignees.length > 0 && <div className="text-xs text-muted-foreground">{assignees.length} employee(s) selected</div>}
        </div>

        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={f.priority} onValueChange={(v) => set("priority", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TASK_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Estimated time (hours)</Label>
          <Input type="number" step="0.5" value={f.estimatedHours ?? ""} onChange={(e) => set("estimatedHours", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Start date</Label>
          <Input type="date" value={f.startDate ?? ""} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>End date</Label>
          <Input type="date" value={f.endDate ?? ""} onChange={(e) => set("endDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Due date *</Label>
          <Input type="date" value={f.dueDate ?? ""} onChange={(e) => set("dueDate", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Deadline (date & time)</Label>
          <Input type="datetime-local" value={f.deadline ?? ""} onChange={(e) => set("deadline", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="flex items-center gap-2"><Paperclip className="h-3.5 w-3.5" /> Document attachment</Label>
          <Input type="file" onChange={(e) => set("attachment", e.target.files?.[0]?.name ?? "")} />
          {f.attachment && <div className="text-xs text-muted-foreground">Attached: {f.attachment}</div>}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" disabled={!valid} onClick={submit}>Create & Assign</Button>
      </DialogFooter>
    </DialogContent>
  );
}
