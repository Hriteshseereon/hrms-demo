import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Flag, Plus, Paperclip, Milestone as MilestoneIcon } from "lucide-react";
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
import { useCurrentEmployee } from "@/lib/emp-session";
import { raiseApproval } from "@/lib/approval-data";
import { addGoal, addMilestone, goalTone, toggleMilestone, updateGoal, useGoals } from "@/lib/goals-data";

export const Route = createFileRoute("/emp/goals")({
  head: () => ({ meta: [
    { title: "My Goals — SeerHR Employee Portal" },
    { name: "description", content: "Track your goals, update progress, add milestones and upload supporting documents." },
    { property: "og:title", content: "My Goals — SeerHR Employee Portal" },
    { property: "og:description", content: "Your individual and cascaded goals with milestone-level progress." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpGoals,
});

function EmpGoals() {
  const me = useCurrentEmployee();
  const goals = useGoals().filter((g) => g.ownerId === me.id || g.level === "Organizational");
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Flag className="h-6 w-6 text-primary" /> My Goals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your goals plus organization-wide goals. Update progress, tick milestones and attach evidence.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> Create Goal
            </Button>
          </DialogTrigger>
          <NewGoalDialog empId={me.id} empName={me.name} onDone={() => setOpen(false)} />
        </Dialog>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {goals.map((g) => (
          <Card key={g.id} className="shadow-card"><CardContent className="p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{g.level}</Badge>
              <Badge variant="outline" className={goalTone(g.status)}>{g.status}</Badge>
              <span className="text-xs text-muted-foreground ml-auto">{g.id}</span>
            </div>
            <div>
              <h2 className="font-semibold">{g.title}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{g.description}</p>
            </div>
            <div className="text-xs text-muted-foreground">Target {g.target} · weight {g.weight}% · due {g.due}</div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Progress</span><span className="font-semibold">{g.progress}%</span>
              </div>
              <Progress value={g.progress} />
              {g.ownerId === me.id && (
                <div className="flex items-center gap-2 pt-1">
                  <Input type="number" min={0} max={100} value={g.progress} className="w-24 h-8"
                    onChange={(e) => updateGoal(g.id, { progress: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} />
                  <span className="text-xs text-muted-foreground">Update your completion %</span>
                </div>
              )}
            </div>

            {g.milestones.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Milestones</Label>
                {g.milestones.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox checked={m.done} disabled={g.ownerId !== me.id} onCheckedChange={() => toggleMilestone(g.id, m.id)} />
                    <span className={m.done ? "line-through text-muted-foreground" : ""}>{m.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{m.due}</span>
                  </label>
                ))}
              </div>
            )}

            {g.ownerId === me.id && <MilestoneAdder goalId={g.id} />}

            {g.managerRemarks && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
                <span className="font-medium">Manager remarks: </span>{g.managerRemarks}
              </div>
            )}
            {g.documents.length > 0 && (
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {g.documents.map((d) => <span key={d} className="flex items-center gap-1"><Paperclip className="h-3 w-3" /> {d}</span>)}
              </div>
            )}
          </CardContent></Card>
        ))}
        {goals.length === 0 && (
          <Card className="shadow-card lg:col-span-2"><CardContent className="p-10 text-center text-muted-foreground">
            You have no goals yet. Create one and it will be sent to your manager for approval.
          </CardContent></Card>
        )}
      </div>
    </div>
  );
}

function MilestoneAdder({ goalId }: { goalId: string }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  return (
    <div className="flex gap-2">
      <Input className="h-9" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a milestone" />
      <Input className="h-9 w-36" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      <Button size="sm" variant="outline" disabled={!title.trim() || !due}
        onClick={() => { addMilestone(goalId, title.trim(), due); setTitle(""); setDue(""); toast.success("Milestone added"); }}>
        <MilestoneIcon className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

function NewGoalDialog({ empId, empName, onDone }: { empId: string; empName: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState("");
  const [due, setDue] = useState("");
  const [target, setTarget] = useState("");
  const [doc, setDoc] = useState("");

  const valid = title.trim() && start && due;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Create a goal</DialogTitle>
        <DialogDescription>Your goal is sent to your reporting manager for approval before it becomes active.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Title *</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Start date *</Label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Due date *</Label>
          <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs text-muted-foreground">Target</Label>
          <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g. Certified" />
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
              title: title.trim(), description: description.trim(), level: "Individual",
              ownerId: empId, owner: empName, createdBy: empName, createdByRole: "Employee",
              start, due, weight: 10, target: target || "—", progress: 0,
              status: "Pending Approval", rating: "Not Rated", managerRemarks: "",
              documents: doc ? [doc] : [], milestones: [],
            });
            raiseApproval({ module: "Goals", reference: title.trim().slice(0, 24), title: `Goal · ${title.trim()}`, requestedBy: empId, requestedByName: empName });
            toast.success("Goal submitted for approval");
            onDone();
          }}>
          Submit goal
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
