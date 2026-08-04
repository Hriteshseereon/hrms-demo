import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  UsersRound, UserPlus, ClipboardList, Star, Download, Trash2, Save, Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { EMPLOYEES, initials, getEmployeeProfile } from "@/lib/employee-directory";
import { useCurrentUser } from "@/lib/auth-session";
import {
  addTeamReview, directReports, setManager, teamReviewStore, updateTeamReview,
  useManagerMap, type TeamReview,
} from "@/lib/manager-data";
import { addTask, useTasks, TASK_PRIORITIES, type TaskPriority, statusClass, priorityClass } from "@/lib/task-data";
import { exportReportPdf, exportCsv } from "@/lib/export-utils";

export const Route = createFileRoute("/org/team")({
  head: () => ({ meta: [
    { title: "My Team — SeerHR" },
    { name: "description", content: "Managers add team members, run performance reviews and assign tasks — everything reflects instantly in the HR and Admin portals." },
    { property: "og:title", content: "My Team — SeerHR" },
    { property: "og:description", content: "Manage direct reports, reviews and task assignments in one place." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: TeamPage,
});

const RATINGS = ["1 — Below", "2 — Partially Meets", "3 — Meets", "4 — Exceeds", "5 — Outstanding"];
const today = () => new Date().toISOString().slice(0, 10);

function TeamPage() {
  const me = useCurrentUser();
  const map = useManagerMap();
  const reviews = teamReviewStore.use();
  const tasks = useTasks();

  // HR / Admin / CEO can inspect any manager's team; a manager only sees their own.
  const isOverseer = me.role === "HR" || me.role === "Admin" || me.role === "CEO";
  /** Session ids mirror employee ids for every user except the org administrator. */
  const myEmpId = EMPLOYEES.some((e) => e.id === me.id) ? me.id : "SRN-0005";
  const managerIds = useMemo(
    () => [...new Set([myEmpId, ...Object.values(map)])].filter(Boolean) as string[],
    [map, myEmpId],
  );
  const [managerId, setManagerId] = useState(myEmpId);
  const activeManager = isOverseer ? managerId : myEmpId;
  const managerRecord = EMPLOYEES.find((e) => e.id === activeManager);

  const team = directReports(map, activeManager);
  const teamIds = team.map((t) => t.id);
  const teamReviews = reviews.filter((r) => teamIds.includes(r.empId) || r.managerId === activeManager);
  const teamTasks = tasks.filter((t) => t.assignees.some((a) => teamIds.includes(a)));

  const available = EMPLOYEES.filter((e) => e.id !== activeManager && map[e.id] !== activeManager);

  /* ---------- add member ---------- */
  const [addId, setAddId] = useState("");

  /* ---------- review dialog ---------- */
  const [reviewFor, setReviewFor] = useState<string>("");
  const [cycle, setCycle] = useState("Q3 FY26 Review");
  const [rating, setRating] = useState(RATINGS[2]);
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
  const [remarks, setRemarks] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);

  /* ---------- task dialog ---------- */
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskAssignees, setTaskAssignees] = useState<string[]>([]);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [hours, setHours] = useState("8");
  const [due, setDue] = useState(today());

  const teamRows = team.map((t) => {
    const p = getEmployeeProfile(t.id);
    const last = teamReviews.find((r) => r.empId === t.id);
    return [
      t.id, t.name, t.role, t.dept, t.status,
      p.performance.overallRating,
      last?.rating || "Not reviewed",
      String(teamTasks.filter((k) => k.assignees.includes(t.id)).length),
    ];
  });
  const teamCols = ["Employee ID", "Name", "Designation", "Department", "Status", "Overall rating", "Latest review", "Open tasks"];

  function downloadTeam() {
    const ok = exportReportPdf({
      title: "My Team Register",
      subtitle: `${managerRecord?.name ?? "Manager"} · ${team.length} direct report(s)`,
      summary: [
        { label: "Direct reports", value: String(team.length) },
        { label: "Reviews on record", value: String(teamReviews.length) },
        { label: "Assigned tasks", value: String(teamTasks.length) },
      ],
      columns: teamCols,
      rows: teamRows,
    });
    toast[ok ? "success" : "error"](ok ? "Team register ready — save as PDF" : "Allow pop-ups to download the register");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <UsersRound className="h-6 w-6 text-primary" /> My Team
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Add members to your team, review their performance and assign work. Everything here is visible to HR and the
          Org Admin instantly.
        </p>
      </div>

      {isOverseer && (
        <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Viewing team of</Label>
            <Select value={activeManager} onValueChange={setManagerId}>
              <SelectTrigger className="w-[280px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {managerIds.map((id) => {
                  const e = EMPLOYEES.find((x) => x.id === id);
                  return <SelectItem key={id} value={id}>{e ? `${e.name} · ${e.role}` : id}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          </div>
          <Badge variant="outline" className="ml-auto">HR / Admin oversight view</Badge>
        </CardContent></Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Direct reports", String(team.length), "Reporting into you", UsersRound],
          ["Reviews on record", String(teamReviews.length), `${teamReviews.filter((r) => r.status === "Completed").length} completed`, Star],
          ["Assigned tasks", String(teamTasks.length), `${teamTasks.filter((t) => t.status !== "Completed").length} open`, ClipboardList],
          ["On notice / leave", String(team.filter((t) => t.status !== "Active").length), "Needs attention", UserPlus],
        ].map(([label, value, sub, Icon]) => {
          const I = Icon as typeof UsersRound;
          return (
            <Card key={label as string} className="shadow-card"><CardContent className="p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <I className="h-3.5 w-3.5" /> {label as string}
              </div>
              <div className="mt-1.5 text-2xl font-bold tracking-tight">{value as string}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{sub as string}</div>
            </CardContent></Card>
          );
        })}
      </div>

      <Tabs defaultValue="members">
        <ScrollTabsList>
          <TabsTrigger value="members"><UsersRound className="h-4 w-4" /> Team Members</TabsTrigger>
          <TabsTrigger value="reviews"><Star className="h-4 w-4" /> Performance Reviews</TabsTrigger>
          <TabsTrigger value="tasks"><ClipboardList className="h-4 w-4" /> Assigned Tasks</TabsTrigger>
        </ScrollTabsList>

        {/* -------------------- Members -------------------- */}
        <TabsContent value="members" className="pt-4 space-y-4">
          <Card className="shadow-card border-primary/20"><CardContent className="p-5 space-y-3">
            <div>
              <h2 className="font-semibold flex items-center gap-2"><UserPlus className="h-4 w-4 text-primary" /> Add a team member</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                The employee starts reporting to {managerRecord?.name ?? "this manager"} and appears in HR's hierarchy view.
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Employee</Label>
                <Select value={addId} onValueChange={setAddId}>
                  <SelectTrigger className="w-[320px]"><SelectValue placeholder="Select an employee" /></SelectTrigger>
                  <SelectContent>
                    {available.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.role}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button className="bg-gradient-emerald text-white" disabled={!addId} onClick={() => {
                const e = EMPLOYEES.find((x) => x.id === addId);
                setManager(addId, activeManager);
                setAddId("");
                toast.success(`${e?.name} now reports to ${managerRecord?.name}`);
              }}>
                <UserPlus className="h-4 w-4" /> Add to my team
              </Button>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm" disabled={!team.length} onClick={() => {
                  exportCsv("my-team-register", teamCols, teamRows);
                  toast.success("Team register exported as CSV");
                }}>
                  <Download className="h-4 w-4" /> CSV
                </Button>
                <Button variant="outline" size="sm" disabled={!team.length} onClick={downloadTeam}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
              </div>
            </div>
          </CardContent></Card>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {team.map((t) => {
              const p = getEmployeeProfile(t.id);
              return (
                <Card key={t.id} className="shadow-card"><CardContent className="p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10"><AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials(t.name)}</AvatarFallback></Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate">{t.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{t.role} · {t.dept}</div>
                    </div>
                    <Badge variant="outline" className={t.status === "Active" ? "border-primary/30 bg-primary/10 text-primary" : "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"}>{t.status}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      ["Rating", p.performance.overallRating],
                      ["Avg hrs", `${p.attendance.avgHours}`],
                      ["Tasks", String(teamTasks.filter((k) => k.assignees.includes(t.id)).length)],
                    ].map(([l, v]) => (
                      <div key={l} className="rounded-lg border border-border bg-muted/40 px-2 py-1.5">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</div>
                        <div className="text-sm font-bold">{v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => {
                      setReviewFor(t.id); setRating(RATINGS[2]); setStrengths(""); setImprovements(""); setRemarks(""); setReviewOpen(true);
                    }}>
                      <Star className="h-4 w-4" /> Review
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => {
                      setTaskAssignees([t.id]); setTaskName(""); setTaskDesc(""); setTaskOpen(true);
                    }}>
                      <ClipboardList className="h-4 w-4" /> Assign task
                    </Button>
                    <Button size="sm" variant="ghost" className="ml-auto text-destructive" onClick={() => {
                      setManager(t.id, "");
                      toast.success(`${t.name} removed from the team`);
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent></Card>
              );
            })}
            {team.length === 0 && (
              <Card className="shadow-card md:col-span-2 xl:col-span-3"><CardContent className="p-12 text-center text-muted-foreground">
                No team members yet — add someone above to start building your team.
              </CardContent></Card>
            )}
          </div>
        </TabsContent>

        {/* -------------------- Reviews -------------------- */}
        <TabsContent value="reviews" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-2">
            <div className="text-sm font-semibold">Reviews raised by this manager</div>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" disabled={!team.length} onClick={() => {
                setReviewFor(team[0].id); setReviewOpen(true);
              }}>
                <Plus className="h-4 w-4" /> New review
              </Button>
              <Button size="sm" variant="outline" disabled={!teamReviews.length} onClick={() => {
                const cols = ["Review ID", "Employee", "Cycle", "Date", "Rating", "Status", "Strengths", "Improvements", "Remarks"];
                const rows = teamReviews.map((r) => [r.id, r.employee, r.cycle, r.date, r.rating || "—", r.status, r.strengths || "—", r.improvements || "—", r.remarks || "—"]);
                const ok = exportReportPdf({
                  title: "Team Performance Reviews",
                  subtitle: `${managerRecord?.name ?? "Manager"} · ${teamReviews.length} review(s)`,
                  columns: cols, rows,
                });
                toast[ok ? "success" : "error"](ok ? "Reviews ready — save as PDF" : "Allow pop-ups to download");
              }}>
                <Download className="h-4 w-4" /> PDF
              </Button>
            </div>
          </CardContent></Card>

          <Card className="shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Employee</th><th className="p-3 text-left">Cycle</th>
                    <th className="p-3 text-left">Date</th><th className="p-3 text-left">Rating</th>
                    <th className="p-3 text-left">Feedback</th><th className="p-3 text-left">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {teamReviews.map((r: TeamReview) => (
                    <tr key={r.id} className="hover:bg-muted/30 align-top">
                      <td className="p-3 font-medium">{r.employee}<div className="text-xs font-normal text-muted-foreground">{r.empId}</div></td>
                      <td className="p-3 text-muted-foreground">{r.cycle}</td>
                      <td className="p-3 text-muted-foreground">{r.date}</td>
                      <td className="p-3">{r.rating || <span className="text-muted-foreground">—</span>}</td>
                      <td className="p-3 text-xs text-muted-foreground max-w-[320px]">
                        {r.strengths && <div><b>Strengths:</b> {r.strengths}</div>}
                        {r.improvements && <div><b>Improve:</b> {r.improvements}</div>}
                        {r.remarks && <div className="italic">{r.remarks}</div>}
                        {!r.strengths && !r.improvements && !r.remarks && "—"}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className={r.status === "Completed" ? "border-primary/30 bg-primary/10 text-primary" : "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"}>{r.status}</Badge>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {r.status !== "Completed" ? (
                          <Button size="sm" variant="ghost" onClick={() => {
                            updateTeamReview(r.id, { status: "Completed", date: today(), rating: r.rating || RATINGS[2] });
                            toast.success(`Review for ${r.employee} marked completed — visible to HR`);
                          }}>
                            <Save className="h-4 w-4 text-primary" /> Complete
                          </Button>
                        ) : <span className="text-xs text-muted-foreground">Shared with HR</span>}
                      </td>
                    </tr>
                  ))}
                  {teamReviews.length === 0 && (
                    <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">No reviews yet for this team.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* -------------------- Tasks -------------------- */}
        <TabsContent value="tasks" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-center gap-2">
            <div className="text-sm font-semibold">Tasks assigned to this team</div>
            <div className="ml-auto flex gap-2">
              <Button size="sm" className="bg-gradient-emerald text-white" disabled={!team.length} onClick={() => {
                setTaskAssignees([]); setTaskName(""); setTaskDesc(""); setTaskOpen(true);
              }}>
                <Plus className="h-4 w-4" /> Assign task
              </Button>
              <Button size="sm" variant="outline" disabled={!teamTasks.length} onClick={() => {
                const cols = ["Task ID", "Task", "Assignees", "Priority", "Status", "Progress", "Due"];
                const rows = teamTasks.map((t) => [
                  t.id, t.name,
                  t.assignees.map((a) => EMPLOYEES.find((e) => e.id === a)?.name ?? a).join(", "),
                  t.priority, t.status, `${t.progress}%`, t.dueDate,
                ]);
                const ok = exportReportPdf({
                  title: "Team Task Assignments",
                  subtitle: `${managerRecord?.name ?? "Manager"} · ${teamTasks.length} task(s)`,
                  columns: cols, rows,
                });
                toast[ok ? "success" : "error"](ok ? "Task list ready — save as PDF" : "Allow pop-ups to download");
              }}>
                <Download className="h-4 w-4" /> PDF
              </Button>
            </div>
          </CardContent></Card>

          <Card className="shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left">Task</th><th className="p-3 text-left">Assignees</th>
                    <th className="p-3 text-left">Priority</th><th className="p-3 text-left">Status</th>
                    <th className="p-3 text-right">Progress</th><th className="p-3 text-left">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {teamTasks.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/30 align-top">
                      <td className="p-3 font-medium">{t.name}<div className="text-xs font-normal text-muted-foreground">{t.description}</div></td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {t.assignees.map((a) => EMPLOYEES.find((e) => e.id === a)?.name ?? a).join(", ")}
                      </td>
                      <td className="p-3"><Badge variant="outline" className={priorityClass(t.priority)}>{t.priority}</Badge></td>
                      <td className="p-3"><Badge variant="outline" className={statusClass(t.status)}>{t.status}</Badge></td>
                      <td className="p-3 text-right font-semibold">{t.progress}%</td>
                      <td className="p-3 text-muted-foreground">{t.dueDate}</td>
                    </tr>
                  ))}
                  {teamTasks.length === 0 && (
                    <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">No tasks assigned to this team yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* -------------------- Review dialog -------------------- */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Record a performance review</DialogTitle>
            <DialogDescription>Saved reviews appear in the employee's profile and in HR's performance module.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Employee</Label>
              <Select value={reviewFor} onValueChange={setReviewFor}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{team.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Cycle</Label>
                <Input value={cycle} onChange={(e) => setCycle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Rating</Label>
                <Select value={rating} onValueChange={setRating}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{RATINGS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Strengths</Label>
              <Textarea rows={2} value={strengths} onChange={(e) => setStrengths(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Areas to improve</Label>
              <Textarea rows={2} value={improvements} onChange={(e) => setImprovements(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Remarks</Label>
              <Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button className="bg-gradient-emerald text-white" disabled={!reviewFor} onClick={() => {
              const e = EMPLOYEES.find((x) => x.id === reviewFor);
              addTeamReview({
                empId: reviewFor, employee: e?.name ?? reviewFor,
                managerId: activeManager, manager: managerRecord?.name ?? "Manager",
                cycle, date: today(), rating, status: "Completed",
                strengths, improvements, remarks,
              });
              setReviewOpen(false);
              toast.success(`Review saved for ${e?.name} — HR and Admin can see it now`);
            }}>
              <Save className="h-4 w-4" /> Save review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* -------------------- Task dialog -------------------- */}
      <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign a task</DialogTitle>
            <DialogDescription>The task shows up in the employee portal and in the org-wide task board.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Task name</Label>
              <Input value={taskName} onChange={(e) => setTaskName(e.target.value)} placeholder="e.g. Ship the billing API v2" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Description</Label>
              <Textarea rows={3} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Assign to</Label>
              <div className="flex flex-wrap gap-2">
                {team.map((t) => {
                  const on = taskAssignees.includes(t.id);
                  return (
                    <Button
                      key={t.id} type="button" size="sm" variant={on ? "default" : "outline"}
                      className={on ? "bg-gradient-emerald text-white" : ""}
                      onClick={() => setTaskAssignees((p) => on ? p.filter((x) => x !== t.id) : [...p, t.id])}
                    >
                      {t.name}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TASK_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Est. hours</Label>
                <Input type="number" min={1} value={hours} onChange={(e) => setHours(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Due date</Label>
                <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskOpen(false)}>Cancel</Button>
            <Button
              className="bg-gradient-emerald text-white"
              disabled={!taskName.trim() || taskAssignees.length === 0}
              onClick={() => {
                addTask({
                  name: taskName.trim(),
                  description: taskDesc.trim(),
                  assignees: taskAssignees,
                  priority,
                  estimatedHours: Number(hours) || 8,
                  startDate: today(),
                  endDate: due,
                  dueDate: due,
                  deadline: `${due}T18:00`,
                  createdBy: managerRecord?.name ?? me.name,
                });
                setTaskOpen(false);
                toast.success(`Task assigned to ${taskAssignees.length} team member(s)`);
              }}
            >
              <ClipboardList className="h-4 w-4" /> Assign task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
