import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Target, Plus, Users, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { useCurrentEmployee } from "@/lib/emp-session";
import { EMPLOYEES } from "@/lib/employee-directory";
import {
  useManagerMap, directReports, teamReviewStore, addTeamReview, updateTeamReview,
  substituteStore, type TeamReview,
} from "@/lib/manager-data";
import { REVIEW_CYCLE_ROWS, RATINGS, REVIEW_STATUSES } from "@/lib/performance-data";

export const Route = createFileRoute("/emp/reviews")({
  head: () => ({ meta: [
    { title: "Team Reviews — SeerHR" },
    { name: "description", content: "Managers run review cycles and record performance reviews for their direct reports." },
    { property: "og:title", content: "Team Reviews — SeerHR" },
    { property: "og:description", content: "Schedule review cycles and rate your team from the employee portal." },
  ]}),
  component: EmpReviews,
});

function EmpReviews() {
  const me = useCurrentEmployee();
  const map = useManagerMap();
  const reviews = teamReviewStore.use();
  const substitutes = substituteStore.use();

  const reports = useMemo(() => directReports(map, me.id), [map, me.id]);
  const delegated = substitutes.filter((s) => s.substituteId === me.id && s.status === "Active");
  const delegatedManagerIds = delegated.map((s) => s.managerId);
  const teamIds = useMemo(() => {
    const ids = new Set(reports.map((r) => r.id));
    delegatedManagerIds.forEach((mid) => directReports(map, mid).forEach((r) => ids.add(r.id)));
    return ids;
  }, [reports, delegatedManagerIds, map]);

  const isManager = teamIds.size > 0;
  const teamReviews = reviews.filter((r) => teamIds.has(r.empId));

  const [open, setOpen] = useState(false);
  const [empId, setEmpId] = useState("");
  const [cycle, setCycle] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("Scheduled");
  const [rating, setRating] = useState("");
  const [strengths, setStrengths] = useState("");
  const [improvements, setImprovements] = useState("");
  const [remarks, setRemarks] = useState("");
  const [edit, setEdit] = useState<TeamReview | null>(null);

  const valid = empId && cycle && date;

  function submit() {
    const emp = EMPLOYEES.find((e) => e.id === empId)!;
    addTeamReview({
      empId, employee: emp.name, managerId: me.id, manager: me.name,
      cycle, date, rating, status: status as TeamReview["status"], strengths, improvements, remarks,
    });
    toast.success(`Review created for ${emp.name}`);
    setOpen(false); setEmpId(""); setCycle(""); setDate(""); setRating(""); setStrengths(""); setImprovements(""); setRemarks("");
  }

  if (!isManager) {
    return (
      <Card className="shadow-card"><CardContent className="p-10 text-center space-y-2">
        <ShieldCheck className="h-8 w-8 text-primary mx-auto" />
        <div className="font-semibold">Manager access required</div>
        <p className="text-sm text-muted-foreground">
          This screen is available to employees who hold the Manager role and have direct reports assigned to them.
        </p>
      </CardContent></Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Target className="h-6 w-6 text-primary" /> Team Reviews</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Run review cycles and record performance reviews for the people reporting to you.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> New Review</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Start a performance review</DialogTitle>
              <DialogDescription>Only your direct reports appear in the employee list.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Employee <span className="text-destructive">*</span></Label>
                <Select value={empId} onValueChange={setEmpId}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>
                    {EMPLOYEES.filter((e) => teamIds.has(e.id)).map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Review cycle <span className="text-destructive">*</span></Label>
                <Select value={cycle} onValueChange={setCycle}>
                  <SelectTrigger><SelectValue placeholder="Select cycle" /></SelectTrigger>
                  <SelectContent>{REVIEW_CYCLE_ROWS.map((c) => <SelectItem key={c.id} value={c.name}>{c.name} · {c.frequency}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Review date <span className="text-destructive">*</span></Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{REVIEW_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Rating</Label>
                <Select value={rating} onValueChange={setRating}>
                  <SelectTrigger><SelectValue placeholder="Rate on completion" /></SelectTrigger>
                  <SelectContent>{RATINGS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Strengths</Label>
                <Textarea rows={2} value={strengths} onChange={(e) => setStrengths(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Areas to improve</Label>
                <Textarea rows={2} value={improvements} onChange={(e) => setImprovements(e.target.value)} /></div>
              <div className="space-y-1.5 sm:col-span-2"><Label className="text-xs text-muted-foreground">Remarks</Label>
                <Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Save review</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {delegated.length > 0 && (
        <Card className="shadow-card border-gold/40"><CardContent className="p-4 text-sm">
          <span className="font-semibold">Substitute access:</span>{" "}
          you are covering {delegated.map((d) => `${d.manager} (${d.scope}, until ${d.to})`).join(", ")}.
        </CardContent></Card>
      )}

      <Card className="shadow-card border-primary/30"><CardContent className="p-4 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">Confidential:</span> reviews you record here are shared with HR
        and administrators only — they are never visible to the reviewed employee in their portal.
      </CardContent></Card>

      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-4 border-b border-border font-semibold">Active review cycles</CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Cycle</th><th className="p-3 text-left">Frequency</th>
                <th className="p-3 text-left">Reviewed</th><th className="p-3 text-left">Pending</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {REVIEW_CYCLE_ROWS.filter((c) => c.status !== "Inactive").map((c) => {
                const done = [...teamIds].filter((id) =>
                  reviews.some((r) => r.empId === id && r.cycle === c.name && r.status === "Completed")).length;
                const pending = teamIds.size - done;
                return (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3 text-muted-foreground">{c.frequency}</td>
                    <td className="p-3">{done} / {teamIds.size}</td>
                    <td className="p-3">
                      <Badge variant="outline" className={pending === 0
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{pending} pending</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Button size="sm" variant="ghost" onClick={() => { setCycle(c.name); setOpen(true); }}>
                        Start review
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>


      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-4 border-b border-border font-semibold flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" /> My team ({teamIds.size})
        </CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="p-3 text-left">Employee</th><th className="p-3 text-left">Designation</th><th className="p-3 text-left">Department</th><th className="p-3 text-left">Branch</th><th className="p-3 text-left">Reviews</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {EMPLOYEES.filter((e) => teamIds.has(e.id)).map((e) => (
                <tr key={e.id} className="hover:bg-muted/30">
                  <td className="p-3 font-medium">{e.name}<div className="text-xs font-normal text-muted-foreground">{e.id}</div></td>
                  <td className="p-3 text-muted-foreground">{e.role}</td>
                  <td className="p-3 text-muted-foreground">{e.dept}</td>
                  <td className="p-3 text-muted-foreground">{e.branch}</td>
                  <td className="p-3">{reviews.filter((r) => r.empId === e.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <CardContent className="p-4 border-b border-border font-semibold">Review cycles I run</CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Ref</th><th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Cycle</th><th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Rating</th><th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {teamReviews.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 align-top">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3 font-medium">{r.employee}</td>
                  <td className="p-3 text-muted-foreground">{r.cycle}</td>
                  <td className="p-3 text-muted-foreground">{r.date}</td>
                  <td className="p-3">{r.rating || "—"}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={r.status === "Completed" ? "border-primary/30 bg-primary/10 text-primary" : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{r.status}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => setEdit(r)}>Record outcome</Button>
                  </td>
                </tr>
              ))}
              {teamReviews.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">No reviews yet for your team.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review outcome — {edit?.employee}</DialogTitle>
            <DialogDescription>{edit?.cycle} · {edit?.date}</DialogDescription>
          </DialogHeader>
          {edit && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Rating</Label>
                <Select value={edit.rating} onValueChange={(v) => setEdit({ ...edit, rating: v })}>
                  <SelectTrigger><SelectValue placeholder="Select rating" /></SelectTrigger>
                  <SelectContent>{RATINGS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Status</Label>
                <Select value={edit.status} onValueChange={(v) => setEdit({ ...edit, status: v as TeamReview["status"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{REVIEW_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Strengths</Label>
                <Textarea rows={2} value={edit.strengths} onChange={(e) => setEdit({ ...edit, strengths: e.target.value })} /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Areas to improve</Label>
                <Textarea rows={2} value={edit.improvements} onChange={(e) => setEdit({ ...edit, improvements: e.target.value })} /></div>
              <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Remarks</Label>
                <Textarea rows={2} value={edit.remarks} onChange={(e) => setEdit({ ...edit, remarks: e.target.value })} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button>
            <Button className="bg-gradient-emerald text-white" onClick={() => {
              if (edit) updateTeamReview(edit.id, edit);
              setEdit(null);
              toast.success("Review updated");
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
