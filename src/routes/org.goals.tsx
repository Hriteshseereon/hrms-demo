import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Flag, Plus, Check, X, Milestone as MilestoneIcon, Paperclip, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEES } from "@/lib/employee-directory";
import { raiseApproval } from "@/lib/approval-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";
import {
  GOAL_LEVELS, GOAL_RATINGS, addGoal, addMilestone, goalTone, toggleMilestone, updateGoal, useGoals,
  type Goal, type GoalLevel,
} from "@/lib/goals-data";

export const Route = createFileRoute("/org/goals")({
  head: () => ({
    meta: [
      { title: "Goals Management — SeerHR" },
      { name: "description", content: "Create, approve and track individual, team, department and organizational goals with milestones and ratings." },
      { property: "og:title", content: "Goals Management — SeerHR" },
      { property: "og:description", content: "Cascade goals across the organization and track milestone-level progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const goals = useGoals();
  const [level, setLevel] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Goal | null>(null);

  const rows = useMemo(
    () => goals.filter((g) => (level === "all" || g.level === level) && (status === "all" || g.status === status)),
    [goals, level, status],
  );
  const active = detail ? goals.find((g) => g.id === detail.id) ?? null : null;

  const columns = ["Goal", "Title", "Level", "Owner", "Target", "Weight %", "Due", "Progress %", "Status", "Rating"];
  const reportRows: (string | number)[][] = rows.map((g) => [
    g.id, g.title, g.level, g.owner, g.target, g.weight, g.due,
    Math.round(g.progress ?? 0), g.status, g.rating || "—",
  ]);

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Goals Register",
      subtitle: "Individual, team, department and organizational goals with progress",
      filters: [
        { label: "Level", value: level === "all" ? "All levels" : level },
        { label: "Status", value: status === "all" ? "All statuses" : status },
      ],
      summary: [
        { label: "Goals", value: String(rows.length) },
        { label: "Approved", value: String(rows.filter((g) => g.status === "Approved").length) },
        { label: "Completed", value: String(rows.filter((g) => g.status === "Completed").length) },
      ],
      columns, rows: reportRows,
    });
    if (ok) toast.success("Goals PDF ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Flag className="h-6 w-6 text-primary" /> Goals Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Individual, team, department and organizational goals — approved through the multi-level approval engine.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {GOAL_LEVELS.map((l) => (
          <Card key={l} className="shadow-card"><CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{l}</div>
            <div className="text-2xl font-bold mt-1">{goals.filter((g) => g.level === l).length}</div>
          </CardContent></Card>
        ))}
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Level</Label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              {GOAL_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["Draft", "Pending Approval", "Approved", "In Progress", "Completed", "Rejected"].map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => { exportCsv("goals", columns, reportRows); toast.success("CSV exported"); }}>
          <Download className="h-4 w-4" /> CSV
        </Button>
        <Button size="sm" variant="outline" onClick={downloadPdf}>
          <FileText className="h-4 w-4" /> PDF
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> Create Goal
            </Button>
          </DialogTrigger>
          <GoalDialog onDone={() => setOpen(false)} />
        </Dialog>
      </CardContent></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((g) => (
          <Card key={g.id} className="shadow-card hover:border-primary/30 transition cursor-pointer"
            onClick={() => setDetail(g)}>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{g.level}</Badge>
                <Badge variant="outline" className={goalTone(g.status)}>{g.status}</Badge>
                <span className="text-xs text-muted-foreground ml-auto">{g.id}</span>
              </div>
              <div>
                <h3 className="font-semibold">{g.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{g.description}</p>
              </div>
              <div className="text-xs text-muted-foreground">
                {g.owner} · target {g.target} · weight {g.weight}% · due {g.due}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs"><span className="text-muted-foreground">Progress</span><span className="font-semibold">{g.progress}%</span></div>
                <Progress value={g.progress} />
              </div>
            </CardContent>
          </Card>
        ))}
        {rows.length === 0 && (
          <Card className="shadow-card lg:col-span-2"><CardContent className="p-10 text-center text-muted-foreground">
            No goals match these filters.
          </CardContent></Card>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl">
          {active && <GoalDetail goal={active} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function GoalDetail({ goal }: { goal: Goal }) {
  const [note, setNote] = useState(goal.managerRemarks);
  const [msTitle, setMsTitle] = useState("");
  const [msDue, setMsDue] = useState("");

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">{goal.title}</DialogTitle>
        <DialogDescription>{goal.level} goal · {goal.owner} · created by {goal.createdBy} ({goal.createdByRole})</DialogDescription>
      </DialogHeader>
      <div className="space-y-5 py-2 max-h-[65vh] overflow-y-auto pr-1">
        <p className="text-sm text-muted-foreground">{goal.description}</p>

        <div className="grid gap-3 sm:grid-cols-4 text-sm">
          {[["Start", goal.start], ["Due", goal.due], ["Target", goal.target], ["Weight", `${goal.weight}%`]].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className="font-medium mt-0.5">{v}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Progress</Label>
          <div className="flex items-center gap-3">
            <Input type="number" min={0} max={100} value={goal.progress} className="w-24"
              onChange={(e) => updateGoal(goal.id, { progress: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} />
            <Progress value={goal.progress} className="flex-1" />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Milestones</Label>
          {goal.milestones.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <Checkbox checked={m.done} onCheckedChange={() => toggleMilestone(goal.id, m.id)} />
              <div className="flex-1">
                <div className={"text-sm " + (m.done ? "line-through text-muted-foreground" : "")}>{m.title}</div>
                <div className="text-xs text-muted-foreground">Due {m.due}</div>
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <Input value={msTitle} onChange={(e) => setMsTitle(e.target.value)} placeholder="New milestone" />
            <Input type="date" className="w-40" value={msDue} onChange={(e) => setMsDue(e.target.value)} />
            <Button variant="outline" disabled={!msTitle.trim() || !msDue}
              onClick={() => { addMilestone(goal.id, msTitle.trim(), msDue); setMsTitle(""); setMsDue(""); toast.success("Milestone added"); }}>
              <MilestoneIcon className="h-4 w-4" /> Add
            </Button>
          </div>
        </div>

        {goal.documents.length > 0 && (
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Supporting documents</Label>
            {goal.documents.map((d) => (
              <div key={d} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Paperclip className="h-3.5 w-3.5" /> {d}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Manager remarks &amp; rating</Label>
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex flex-wrap items-center gap-2">
            <Select value={goal.rating} onValueChange={(v) => updateGoal(goal.id, { rating: v })}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>{GOAL_RATINGS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
            <Button variant="outline" size="sm"
              onClick={() => { updateGoal(goal.id, { managerRemarks: note }); toast.success("Remarks saved"); }}>
              Save remarks
            </Button>
          </div>
        </div>
      </div>
      <DialogFooter className="flex-wrap gap-2">
        <Button variant="outline" className="text-destructive"
          onClick={() => { updateGoal(goal.id, { status: "Rejected" }); toast.success("Goal rejected"); }}>
          <X className="h-4 w-4" /> Reject
        </Button>
        <Button variant="outline"
          onClick={() => { updateGoal(goal.id, { status: "Completed", progress: 100 }); toast.success("Goal marked complete"); }}>
          Mark complete
        </Button>
        <Button className="bg-gradient-emerald text-white"
          onClick={() => { updateGoal(goal.id, { status: "Approved" }); toast.success("Goal approved"); }}>
          <Check className="h-4 w-4" /> Approve
        </Button>
      </DialogFooter>
    </>
  );
}

function GoalDialog({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<GoalLevel>("Individual");
  const [ownerId, setOwnerId] = useState("");
  const [start, setStart] = useState("");
  const [due, setDue] = useState("");
  const [weight, setWeight] = useState("20");
  const [target, setTarget] = useState("");
  const [doc, setDoc] = useState("");

  const owner = EMPLOYEES.find((e) => e.id === ownerId);
  const valid = title.trim() && owner && start && due;

  return (
    <DialogContent className="sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Create goal</DialogTitle>
        <DialogDescription>Goals route through the configured approval chain before they become active.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2 sm:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Title *</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Reduce onboarding time to 5 days" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Goal level *</Label>
          <Select value={level} onValueChange={(v) => setLevel(v as GoalLevel)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{GOAL_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Owner *</Label>
          <Select value={ownerId} onValueChange={setOwnerId}>
            <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>{EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Start date *</Label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Due date *</Label>
          <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Target</Label>
          <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g. 5 days" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Weight (%)</Label>
          <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Description</Label>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Supporting document</Label>
          <Input type="file" onChange={(e) => setDoc(e.target.files?.[0]?.name ?? "")} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button disabled={!valid} className="bg-gradient-emerald text-white"
          onClick={() => {
            addGoal({
              title: title.trim(), description: description.trim(), level,
              ownerId: owner!.id, owner: owner!.name, createdBy: "Org Admin", createdByRole: "Admin",
              start, due, weight: Number(weight) || 0, target: target || "—", progress: 0,
              status: "Pending Approval", rating: "Not Rated", managerRemarks: "",
              documents: doc ? [doc] : [], milestones: [],
            });
            raiseApproval({
              module: "Goals", reference: title.trim().slice(0, 24), title: `Goal · ${title.trim()}`,
              requestedBy: owner!.id, requestedByName: owner!.name,
            });
            toast.success("Goal created and sent for approval");
            onDone();
          }}>
          Create goal
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
