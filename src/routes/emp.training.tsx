import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GraduationCap, MapPin, CalendarDays, User, Play, FileText, HelpCircle, Upload, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { useCurrentEmployee } from "@/lib/emp-session";
import { TRAININGS } from "@/lib/training-data";
import {
  assignTone, toggleAssignmentModule, updateAssignment, useAssignments, useResources,
  type TrainingAssignment, type TrainingModuleItem,
} from "@/lib/training-assign";

export const Route = createFileRoute("/emp/training")({
  head: () => ({ meta: [
    { title: "My Trainings — SeerHR Employee Portal" },
    { name: "description", content: "Watch training videos, read documents, mark modules complete, upload assignments and track your completion percentage." },
    { property: "og:title", content: "My Trainings — SeerHR Employee Portal" },
    { property: "og:description", content: "Complete your assigned trainings and track progress module by module." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpTraining,
});

const tone: Record<string, string> = {
  Completed: "border-primary/30 bg-primary/10 text-primary",
  Ongoing: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  Planned: "border-border bg-muted text-muted-foreground",
  Cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
};

const kindIcon = (k: TrainingModuleItem["kind"]) =>
  k === "Video" ? Play : k === "Document" ? FileText : k === "Quiz" ? HelpCircle : Upload;

function EmpTraining() {
  const me = useCurrentEmployee();
  const mine = useAssignments().filter((a) => a.empId === me.id);
  const [openId, setOpenId] = useState<string | null>(null);
  const active = mine.find((a) => a.id === openId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" /> My Trainings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your assigned learning, the wider training calendar for {me.branch}, and product resources to get started.
        </p>
      </div>

      <Tabs defaultValue="assigned">
        <ScrollTabsList>
          <TabsTrigger value="assigned"><GraduationCap className="h-4 w-4" /> Assigned to me</TabsTrigger>
          <TabsTrigger value="calendar"><CalendarDays className="h-4 w-4" /> Training Calendar</TabsTrigger>
          <TabsTrigger value="resources"><BookOpen className="h-4 w-4" /> Getting Started</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="assigned" className="pt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {mine.map((a) => (
              <Card key={a.id} className="shadow-card"><CardContent className="p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={assignTone(a.status)}>{a.status}</Badge>
                  {a.mandatory && <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">Mandatory</Badge>}
                  <span className="text-xs text-muted-foreground ml-auto">Due {a.dueDate}</span>
                </div>
                <h2 className="font-semibold">{a.training}</h2>
                <div className="text-xs text-muted-foreground">Assigned by {a.assignedBy} on {a.assignedOn}</div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Completion</span><span className="font-semibold">{a.progress}%</span>
                  </div>
                  <Progress value={a.progress} />
                </div>
                {a.evaluation && (
                  <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
                    <span className="font-medium">Evaluation: </span>{a.evaluation}{a.score ? ` · score ${a.score}` : ""}
                  </div>
                )}
                <Button size="sm" className="w-full bg-gradient-emerald text-white" onClick={() => setOpenId(a.id)}>
                  Open training
                </Button>
              </CardContent></Card>
            ))}
            {mine.length === 0 && (
              <Card className="shadow-card md:col-span-2"><CardContent className="p-10 text-center text-muted-foreground">
                No trainings are assigned to you right now.
              </CardContent></Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="calendar" className="pt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TRAININGS.map((t) => (
              <Card key={String(t.id)} className="shadow-card"><CardContent className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{String(t.type)}</Badge>
                  <Badge variant="outline" className={tone[String(t.status)]}>{String(t.status)}</Badge>
                </div>
                <h2 className="font-semibold">{String(t.title)}</h2>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {String(t.trainer)}</div>
                  <div className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {String(t.start)} → {String(t.end)}</div>
                  <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {String(t.branch)} · {String(t.location)}</div>
                </div>
              </CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="resources" className="pt-4"><EmpResources /></TabsContent>
      </Tabs>

      <Dialog open={!!active} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="sm:max-w-lg">
          {active && <Player a={active} onClose={() => setOpenId(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Player({ a, onClose }: { a: TrainingAssignment; onClose: () => void }) {
  const [file, setFile] = useState(a.submission);

  return (
    <>
      <DialogHeader>
        <DialogTitle>{a.training}</DialogTitle>
        <DialogDescription>Due {a.dueDate} · {a.progress}% complete</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
        <Progress value={a.progress} />
        <div className="space-y-2">
          {a.modules.map((m) => {
            const Icon = kindIcon(m.kind);
            return (
              <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <Checkbox checked={m.done} onCheckedChange={() => toggleAssignmentModule(a.id, m.id)} />
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1 text-sm">
                  {m.title}
                  <div className="text-xs text-muted-foreground">{m.kind} · {m.duration}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast.success(`Opening “${m.title}”`)}>
                  {m.kind === "Video" ? "Watch" : m.kind === "Document" ? "Read" : "Open"}
                </Button>
              </div>
            );
          })}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Upload assignment</Label>
          <Input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
          {file && <p className="text-xs text-muted-foreground">{file}</p>}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button className="bg-gradient-emerald text-white"
          onClick={() => {
            updateAssignment(a.id, { submission: file, status: "Submitted" });
            toast.success("Submitted for review");
            onClose();
          }}>
          Submit for review
        </Button>
      </DialogFooter>
    </>
  );
}

function EmpResources() {
  const resources = useResources();
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {resources.map((r) => (
        <Card key={r.id} className="shadow-card"><CardContent className="p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{r.category}</Badge>
            <span className="text-xs text-muted-foreground ml-auto">{r.format}</span>
          </div>
          <h3 className="font-semibold">{r.title}</h3>
          <p className="text-xs text-muted-foreground">{r.description}</p>
          <div className="text-xs text-muted-foreground">{r.duration} · {r.audience}</div>
          <Button size="sm" variant="outline" className="w-full mt-1" onClick={() => toast.success(`Opening “${r.title}”`)}>
            Open resource
          </Button>
        </CardContent></Card>
      ))}
    </div>
  );
}
