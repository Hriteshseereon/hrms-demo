import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, Send, Info, Undo2, CalendarClock, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { userById, useCurrentUser } from "@/lib/auth-session";
import {
  RESIGNATION_REASONS, addDays, fmtDate, myExit, myExitHistory, stageTone,
  submitResignation, todayISO, withdrawResignation, useExitRequests,
} from "@/lib/exit-data";
import { ClearanceSummary, ExitStepper, ExitTimeline, NoticePeriodCard } from "@/components/exit/ExitPieces";

export const Route = createFileRoute("/emp/resignation")({
  head: () => ({
    meta: [
      { title: "Resignation & Exit — Seereon HR" },
      { name: "description", content: "Submit your resignation, track manager and HR approval, and follow your notice period and clearance status." },
      { property: "og:title", content: "Resignation & Exit — Seereon HR" },
      { property: "og:description", content: "Submit and track your resignation, clearances and notice period." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyResignation,
});

function MyResignation() {
  const me = useCurrentUser();
  const all = useExitRequests();
  const active = myExit(all, me.id);
  const history = myExitHistory(all, me.id);
  const manager = userById(me.managerId);

  const openRequest =
    active && ["Manager Review", "HR Clearance", "Notice Period"].includes(active.stage) ? active : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <LogOut className="h-6 w-6 text-primary" /> Resignation &amp; Exit
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {openRequest
            ? "Track your resignation through manager approval, HR clearance and your notice period."
            : "Submit your resignation. It goes to your reporting manager first, then to HR for clearance."}
        </p>
      </div>

      {openRequest ? (
        <ActiveExit request={openRequest} />
      ) : (
        <ResignationForm managerName={manager?.name ?? "your reporting manager"} />
      )}

      {history.length > 0 && (
        <Card className="shadow-card">
          <CardHeader className="pb-3"><CardTitle className="text-sm">My exit records</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {history.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <div>
                  <span className="font-medium">{r.id}</span>
                  <span className="text-muted-foreground"> · applied {fmtDate(r.appliedOn)} · {r.reason}</span>
                </div>
                <Badge variant="outline" className={stageTone(r.stage)}>{r.stage}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ActiveExit({ request }: { request: ReturnType<typeof myExit> & object }) {
  const me = useCurrentUser();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [note, setNote] = useState("");
  const req = request as NonNullable<ReturnType<typeof myExit>>;

  return (
    <div className="space-y-5">
      <ExitStepper request={req} />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> My Resignation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <Kv k="Reference" v={req.id} />
              <Kv k="Applied on" v={fmtDate(req.appliedOn)} />
              <Kv k="Reason" v={req.reason} />
              <Kv k="Requested last working day" v={fmtDate(req.requestedLwd)} />
              <Kv k="Reporting manager" v={req.managerName} />
              <Kv k="Letter" v={req.document || "Not attached"} />
            </div>
            <p className="rounded-lg border border-border bg-muted/30 p-3 text-muted-foreground">{req.description}</p>

            {req.managerDecision && (
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs">
                <span className="font-semibold text-foreground">Manager · {req.managerDecision.action}</span> —{" "}
                {req.managerDecision.by}, {fmtDate(req.managerDecision.on)}. {req.managerDecision.note}
              </div>
            )}
            {req.hrDecision && (
              <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs">
                <span className="font-semibold text-foreground">HR · {req.hrDecision.action}</span> —{" "}
                {req.hrDecision.by}, {fmtDate(req.hrDecision.on)}. {req.hrDecision.note}
              </div>
            )}

            {req.stage === "Manager Review" && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 px-3 py-2 text-xs text-[oklch(0.35_0.08_85)]">
                  <Info className="h-3.5 w-3.5" /> Waiting for {req.managerName} to review your resignation.
                </div>
                <Button size="sm" variant="outline" onClick={() => { setNote(""); setWithdrawOpen(true); }}>
                  <Undo2 className="h-4 w-4" /> Withdraw resignation
                </Button>
              </div>
            )}
            {req.stage === "HR Clearance" && (
              <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-600 dark:text-blue-400">
                <Info className="h-3.5 w-3.5" /> Your manager approved. HR is verifying finance, documents, projects and assets.
              </div>
            )}
            {req.stage === "Notice Period" && (
              <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary">
                <CalendarClock className="h-3.5 w-3.5" /> HR approved your exit. Your notice period is running — see the countdown alongside.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          {req.stage === "Notice Period" || req.stage === "Exit Completed"
            ? <NoticePeriodCard request={req} />
            : (
              <Card className="shadow-card">
                <CardHeader className="pb-3"><CardTitle className="text-sm">Notice Period</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Your notice period length is set by HR once all clearances are complete. It will appear here with your
                  confirmed last working day and a live countdown.
                </CardContent>
              </Card>
            )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ClearanceSummary request={req} />
        <ExitTimeline request={req} />
      </div>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Withdraw resignation</DialogTitle>
            <DialogDescription>This closes {req.id}. You can submit a new resignation later.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs text-muted-foreground">Reason <span className="text-destructive">*</span></Label>
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawOpen(false)}>Cancel</Button>
            <Button disabled={!note.trim()} className="bg-destructive text-destructive-foreground"
              onClick={() => { withdrawResignation(req.id, me, note.trim()); toast.success("Resignation withdrawn"); setWithdrawOpen(false); }}>
              Withdraw
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Kv({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
      <div className="text-sm font-semibold mt-0.5">{v}</div>
    </div>
  );
}

function ResignationForm({ managerName }: { managerName: string }) {
  const me = useCurrentUser();
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [lwd, setLwd] = useState(addDays(todayISO(), 30));
  const [doc, setDoc] = useState("");
  const [confirm, setConfirm] = useState(false);
  const valid = reason && description.trim().length > 10 && lwd;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="shadow-card lg:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Submit Resignation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm">
            <span className="text-muted-foreground">Submitting as</span>{" "}
            <span className="font-semibold">{me.name}</span>{" "}
            <span className="text-muted-foreground">· {me.id} · {me.designation} · {me.dept}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Reason <span className="text-destructive">*</span></Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger><SelectValue placeholder="Select a reason" /></SelectTrigger>
                <SelectContent>
                  {RESIGNATION_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Requested last working day <span className="text-destructive">*</span></Label>
              <Input type="date" value={lwd} min={todayISO()} onChange={(e) => setLwd(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Resignation note <span className="text-destructive">*</span></Label>
            <Textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the context of your decision and your handover plan…" />
          </div>

          <div className="space-y-1.5">
            <Label>Resignation letter (file name)</Label>
            <Input value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="resignation-letter.pdf" />
          </div>

          <Button className="bg-gradient-emerald text-white shadow-premium" disabled={!valid} onClick={() => setConfirm(true)}>
            <Send className="h-4 w-4" /> Submit to {managerName}
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader className="pb-3"><CardTitle className="text-sm">How the exit process works</CardTitle></CardHeader>
        <CardContent>
          <ol className="space-y-4 text-sm">
            {[
              ["You submit", "Your resignation is recorded and routed to your reporting manager."],
              ["Manager review", `${managerName} approves or rejects with a note.`],
              ["HR clearance", "HR verifies finance dues, documents, project handover and assets."],
              ["Notice period", "HR sets your notice period in days — the countdown and your last working day appear here."],
              ["Exit complete", "Exit interview and full & final settlement close the record."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">{i + 1}</span>
                <span>
                  <span className="font-semibold">{t}</span>
                  <span className="block text-xs text-muted-foreground">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm resignation</DialogTitle>
            <DialogDescription>
              This sends your resignation to {managerName}. Requested last working day {fmtDate(lwd)}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button className="bg-gradient-emerald text-white shadow-premium"
              onClick={() => {
                submitResignation({ employee: me, reason, description: description.trim(), requestedLwd: lwd, document: doc.trim() });
                toast.success(`Resignation submitted to ${managerName}`);
                setConfirm(false);
              }}>
              Submit resignation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
