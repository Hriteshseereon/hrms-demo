import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  LogOut, Check, X, ShieldCheck, CalendarClock, Users, AlertTriangle,
  Search, RotateCcw, ClipboardCheck, Hourglass, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { can, useCurrentUser } from "@/lib/auth-session";
import {
  CLEARANCE_AREAS, allCleared, blockedAreas, clearanceTone, completeExit,
  fmtDate, hrApprove, hrReject, managerDecide, noticeProgress, NOTICE_PRESETS, resetExitData,
  setClearance, stageTone, toggleExitChecklist, updateNoticePeriod, useExitRequests,
  type ClearanceArea, type ClearanceStatus, type ExitRequest,
} from "@/lib/exit-data";
import { ClearanceSummary, ExitIdentity, ExitStepper, ExitTimeline, NoticePeriodCard } from "@/components/exit/ExitPieces";

export const Route = createFileRoute("/org/exits")({
  head: () => ({
    meta: [
      { title: "Exit Management — Seereon HR" },
      { name: "description", content: "Run the full employee exit process at Seereon: resignation review, manager approval, HR clearance and notice period tracking." },
      { property: "og:title", content: "Exit Management — Seereon HR" },
      { property: "og:description", content: "Resignation approvals, finance, document and project clearance plus notice period tracking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExitManagement,
});

function ExitManagement() {
  const me = useCurrentUser();
  const all = useExitRequests();
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const isManagerReviewer = can(me.role, "exit.manager.decide");
  const isHr = can(me.role, "exit.hr.approve");
  const canClear = can(me.role, "exit.hr.clearance");
  const seesEverything = can(me.role, "exit.viewAll");

  /** Managers only see their own team unless they also have org-wide visibility. */
  const visible = useMemo(
    () => (seesEverything ? all : all.filter((r) => r.managerId === me.id)),
    [all, seesEverything, me.id],
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return visible;
    return visible.filter((r) =>
      [r.id, r.empName, r.empId, r.designation, r.dept, r.stage, r.reason].join(" ").toLowerCase().includes(t),
    );
  }, [visible, q]);

  const pendingManager = filtered.filter((r) => r.stage === "Manager Review" && (seesEverything || r.managerId === me.id));
  const pendingHr = filtered.filter((r) => r.stage === "HR Clearance");
  const onNotice = filtered.filter((r) => r.stage === "Notice Period");
  const closed = filtered.filter((r) => ["Exit Completed", "Manager Rejected", "HR Rejected", "Withdrawn"].includes(r.stage));
  const openRequest = all.find((r) => r.id === openId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LogOut className="h-6 w-6 text-primary" /> Exit Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Resignation → manager approval → HR clearance → notice period.
            {seesEverything ? " Organization-wide view." : " Showing your direct reports."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 min-w-[220px]">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exits…"
              className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          {isHr && (
            <Button variant="outline" size="sm" onClick={() => { resetExitData(); toast.success("Exit demo data reset"); }}>
              <RotateCcw className="h-4 w-4" /> Reset demo data
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Hourglass} label="Awaiting manager" value={visible.filter((r) => r.stage === "Manager Review").length} tone="gold" />
        <Kpi icon={ShieldCheck} label="In HR clearance" value={visible.filter((r) => r.stage === "HR Clearance").length} tone="blue" />
        <Kpi icon={CalendarClock} label="Serving notice" value={visible.filter((r) => r.stage === "Notice Period").length} tone="primary" />
        <Kpi icon={Users} label="Exits completed" value={visible.filter((r) => r.stage === "Exit Completed").length} tone="muted" />
      </div>

      <Tabs defaultValue={isManagerReviewer && !isHr ? "manager" : canClear ? "hr" : "notice"}>
        <ScrollTabsList>
          {isManagerReviewer && <TabsTrigger value="manager">Manager Approvals ({pendingManager.length})</TabsTrigger>}
          {canClear && <TabsTrigger value="hr">HR Clearance ({pendingHr.length})</TabsTrigger>}
          <TabsTrigger value="notice">Notice Period ({onNotice.length})</TabsTrigger>
          <TabsTrigger value="all">All Exits ({filtered.length})</TabsTrigger>
          <TabsTrigger value="closed">Closed ({closed.length})</TabsTrigger>
        </ScrollTabsList>

        {isManagerReviewer && (
          <TabsContent value="manager" className="mt-6 space-y-4">
            {pendingManager.length === 0 && <Empty text="No resignations waiting for a manager decision." />}
            {pendingManager.map((r) => (
              <ManagerReviewCard key={r.id} request={r} onOpen={() => setOpenId(r.id)} />
            ))}
          </TabsContent>
        )}

        {canClear && (
          <TabsContent value="hr" className="mt-6 space-y-4">
            {pendingHr.length === 0 && <Empty text="Nothing pending in HR clearance." />}
            {pendingHr.map((r) => (
              <HrClearanceCard key={r.id} request={r} onOpen={() => setOpenId(r.id)} />
            ))}
          </TabsContent>
        )}

        <TabsContent value="notice" className="mt-6 space-y-4">
          {onNotice.length === 0 && <Empty text="No employee is currently serving notice." />}
          {onNotice.map((r) => (
            <NoticeBoardCard key={r.id} request={r} onOpen={() => setOpenId(r.id)} />
          ))}
        </TabsContent>

        <TabsContent value="all" className="mt-6">
          <ExitTable rows={filtered} onOpen={setOpenId} />
        </TabsContent>

        <TabsContent value="closed" className="mt-6">
          <ExitTable rows={closed} onOpen={setOpenId} />
        </TabsContent>
      </Tabs>

      <Sheet open={!!openRequest} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
          {openRequest && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  {openRequest.empName}
                  <Badge variant="outline" className={stageTone(openRequest.stage)}>{openRequest.stage}</Badge>
                </SheetTitle>
              </SheetHeader>
              <div className="space-y-5 p-4 pt-0">
                <ExitIdentity request={openRequest} />
                <ExitStepper request={openRequest} />
                <Card className="shadow-card">
                  <CardHeader className="pb-3"><CardTitle className="text-sm">Resignation</CardTitle></CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <Row k="Reference" v={openRequest.id} />
                    <Row k="Applied on" v={fmtDate(openRequest.appliedOn)} />
                    <Row k="Reason" v={openRequest.reason} />
                    <Row k="Requested last day" v={fmtDate(openRequest.requestedLwd)} />
                    <div className="pt-1 text-muted-foreground">{openRequest.description}</div>
                  </CardContent>
                </Card>
                <NoticePeriodCard request={openRequest} />
                <ClearanceSummary request={openRequest} />
                <ExitTimeline request={openRequest} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

/* ------------------------------- pieces ------------------------------- */

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium text-right">{v}</span>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <Card className="shadow-card border-dashed">
      <CardContent className="p-10 text-center text-sm text-muted-foreground">{text}</CardContent>
    </Card>
  );
}

function Kpi({ icon: Icon, label, value, tone }: { icon: typeof Users; label: string; value: number; tone: string }) {
  const toneCls =
    tone === "gold" ? "bg-gold/15 text-[oklch(0.35_0.08_85)]"
    : tone === "blue" ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
    : tone === "primary" ? "bg-primary/10 text-primary"
    : "bg-muted text-muted-foreground";
  return (
    <Card className="shadow-card">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn("grid h-10 w-10 place-items-center rounded-xl", toneCls)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function CardShell({ request, onOpen, children }: { request: ExitRequest; onOpen: () => void; children: React.ReactNode }) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{request.empName}</span>
              <Badge variant="outline" className={stageTone(request.stage)}>{request.stage}</Badge>
              <span className="text-xs text-muted-foreground">{request.id}</span>
            </div>
            <div className="mt-1.5"><ExitIdentity request={request} /></div>
          </div>
          <Button variant="outline" size="sm" onClick={onOpen}>View full exit file</Button>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function ManagerReviewCard({ request, onOpen }: { request: ExitRequest; onOpen: () => void }) {
  const me = useCurrentUser();
  const [action, setAction] = useState<"Approved" | "Rejected" | null>(null);
  const [note, setNote] = useState("");

  return (
    <CardShell request={request} onOpen={onOpen}>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Applied on" value={fmtDate(request.appliedOn)} />
        <Field label="Reason" value={request.reason} />
        <Field label="Requested last day" value={fmtDate(request.requestedLwd)} />
      </div>
      <p className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">{request.description}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"
          onClick={() => { setNote(""); setAction("Approved"); }}>
          <Check className="h-4 w-4" /> Approve &amp; send to HR
        </Button>
        <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10"
          onClick={() => { setNote(""); setAction("Rejected"); }}>
          <X className="h-4 w-4" /> Reject
        </Button>
      </div>

      <Dialog open={!!action} onOpenChange={(o) => !o && setAction(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{action === "Rejected" ? "Reject" : "Approve"} resignation</DialogTitle>
            <DialogDescription>
              {request.empName} · {request.id} ·{" "}
              {action === "Approved" ? "this moves the request to HR clearance." : "the employee will be notified."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs text-muted-foreground">Manager note <span className="text-destructive">*</span></Label>
            <Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)}
              placeholder={action === "Rejected" ? "Why is this resignation being rejected?" : "Handover plan, backfill notes…"} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAction(null)}>Cancel</Button>
            <Button
              disabled={!note.trim()}
              className={action === "Rejected" ? "bg-destructive text-destructive-foreground" : "bg-gradient-emerald text-white shadow-premium"}
              onClick={() => {
                managerDecide(request.id, action!, me, note.trim());
                toast.success(action === "Approved"
                  ? `${request.empName}'s resignation approved — sent to HR for clearance`
                  : `${request.empName}'s resignation rejected`);
                setAction(null);
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CardShell>
  );
}

function HrClearanceCard({ request, onOpen }: { request: ExitRequest; onOpen: () => void }) {
  const me = useCurrentUser();
  const canApprove = can(me.role, "exit.hr.approve");
  const [edit, setEdit] = useState<{ area: ClearanceArea; status: ClearanceStatus } | null>(null);
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("0");
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [days, setDays] = useState("60");
  const [hrNote, setHrNote] = useState("");
  const ready = allCleared(request);
  const blocked = blockedAreas(request);

  return (
    <CardShell request={request} onOpen={onOpen}>
      <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs">
        <span className="font-semibold text-foreground">Manager approval:</span>{" "}
        {request.managerDecision?.by} · {fmtDate(request.managerDecision?.on ?? null)} — {request.managerDecision?.note}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {CLEARANCE_AREAS.map((a) => {
          const c = request.clearances[a.key];
          return (
            <div key={a.key} className="rounded-lg border border-border p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">{a.label}</div>
                  <div className="text-[11px] text-muted-foreground">{a.owner}</div>
                </div>
                <Badge variant="outline" className={clearanceTone(c.status)}>{c.status}</Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">{a.hint}</p>
              {c.note && <p className="text-xs">{c.note}</p>}
              {a.key === "finance" && !!c.amount && (
                <div className="flex items-center gap-1.5 text-xs text-destructive">
                  <Wallet className="h-3.5 w-3.5" /> Outstanding ₹ {c.amount.toLocaleString("en-IN")}
                </div>
              )}
              {c.by && <div className="text-[11px] text-muted-foreground">{c.by} · {fmtDate(c.on)}</div>}
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" className="h-7 text-xs"
                  onClick={() => { setNote(c.note); setAmount(String(c.amount ?? 0)); setEdit({ area: a.key, status: "Cleared" }); }}>
                  <Check className="h-3.5 w-3.5" /> Clear
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs text-destructive border-destructive/30"
                  onClick={() => { setNote(c.note); setAmount(String(c.amount ?? 0)); setEdit({ area: a.key, status: "Blocked" }); }}>
                  <AlertTriangle className="h-3.5 w-3.5" /> Block
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {canApprove && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button size="sm" disabled={!ready} className="bg-gradient-emerald text-white shadow-premium"
            onClick={() => { setDays("60"); setHrNote(""); setApproveOpen(true); }}>
            <ClipboardCheck className="h-4 w-4" /> Approve &amp; start notice period
          </Button>
          <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10"
            onClick={() => { setHrNote(""); setRejectOpen(true); }}>
            <X className="h-4 w-4" /> Reject
          </Button>
          {!ready && (
            <span className="text-xs text-muted-foreground">
              {blocked.length
                ? `Blocked: ${blocked.map((b) => b.label).join(", ")}`
                : "All four clearances must be cleared before the notice period can start."}
            </span>
          )}
        </div>
      )}

      {/* clearance edit dialog */}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {edit?.status === "Cleared" ? "Clear" : "Block"} {CLEARANCE_AREAS.find((a) => a.key === edit?.area)?.label}
            </DialogTitle>
            <DialogDescription>{request.empName} · {request.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {edit?.area === "finance" && (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Outstanding amount (₹)</Label>
                <Input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Note <span className="text-destructive">*</span></Label>
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
                placeholder={edit?.status === "Cleared" ? "What was verified?" : "What is outstanding?"} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button>
            <Button disabled={!note.trim()}
              className={edit?.status === "Blocked" ? "bg-destructive text-destructive-foreground" : "bg-gradient-emerald text-white shadow-premium"}
              onClick={() => {
                setClearance(request.id, edit!.area, edit!.status, me, note.trim(),
                  edit!.area === "finance" ? Number(amount) || 0 : undefined);
                toast.success(`${CLEARANCE_AREAS.find((a) => a.key === edit!.area)?.label} marked ${edit!.status.toLowerCase()}`);
                setEdit(null);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* HR approve dialog with notice-period configuration */}
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Approve exit &amp; set notice period</DialogTitle>
            <DialogDescription>
              {request.empName} · all clearances complete. The notice period starts today and is visible in the employee portal.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Notice period (days) <span className="text-destructive">*</span></Label>
              <div className="flex flex-wrap gap-2">
                {NOTICE_PRESETS.map((d) => (
                  <Button key={d} type="button" size="sm" variant={days === String(d) ? "default" : "outline"}
                    className={cn("h-8", days === String(d) && "bg-gradient-emerald text-white")}
                    onClick={() => setDays(String(d))}>{d} days</Button>
                ))}
              </div>
              <Input type="number" min={1} max={180} value={days} onChange={(e) => setDays(e.target.value)} className="mt-1" />
            </div>
            <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
              Last working day will be{" "}
              <span className="font-semibold text-primary">
                {fmtDate(new Date(Date.now() + (Number(days) || 0) * 86400000).toISOString().slice(0, 10))}
              </span>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">HR note</Label>
              <Textarea rows={3} value={hrNote} onChange={(e) => setHrNote(e.target.value)}
                placeholder="Grade-based notice, waivers, F&F schedule…" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>Cancel</Button>
            <Button disabled={!Number(days)} className="bg-gradient-emerald text-white shadow-premium"
              onClick={() => {
                hrApprove(request.id, me, Number(days), hrNote.trim());
                toast.success(`Exit approved — ${Number(days)} day notice period started for ${request.empName}`);
                setApproveOpen(false);
              }}
            >
              Start notice period
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject exit request</DialogTitle>
            <DialogDescription>{request.empName} · {request.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label className="text-xs text-muted-foreground">Reason <span className="text-destructive">*</span></Label>
            <Textarea rows={4} value={hrNote} onChange={(e) => setHrNote(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button disabled={!hrNote.trim()} className="bg-destructive text-destructive-foreground"
              onClick={() => {
                hrReject(request.id, me, hrNote.trim());
                toast.success("Exit request rejected");
                setRejectOpen(false);
              }}
            >
              Confirm rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CardShell>
  );
}

function NoticeBoardCard({ request, onOpen }: { request: ExitRequest; onOpen: () => void }) {
  const me = useCurrentUser();
  const canConfigure = can(me.role, "exit.notice.configure");
  const canFinish = can(me.role, "exit.complete");
  const { remaining, served, pct } = noticeProgress(request);
  const [reviseOpen, setReviseOpen] = useState(false);
  const [days, setDays] = useState(String(request.noticeDays ?? 60));
  const [note, setNote] = useState("");

  return (
    <CardShell request={request} onOpen={onOpen}>
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label="Notice length" value={`${request.noticeDays} days`} />
        <Field label="Started" value={fmtDate(request.noticeStart)} />
        <Field label="Last working day" value={fmtDate(request.noticeEnd)} highlight />
        <Field label="Days remaining" value={String(remaining)} highlight />
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{served} of {request.noticeDays} days served</span><span>{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-emerald transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {canConfigure && (
          <Button size="sm" variant="outline" onClick={() => { setDays(String(request.noticeDays ?? 60)); setNote(""); setReviseOpen(true); }}>
            <CalendarClock className="h-4 w-4" /> Revise notice period
          </Button>
        )}
        {canFinish && (
          <>
            <Button size="sm" variant="outline" onClick={() => toggleExitChecklist(request.id, "exitInterviewDone", me)}>
              {request.exitInterviewDone ? "Reopen" : "Mark"} exit interview
            </Button>
            <Button size="sm" variant="outline" onClick={() => toggleExitChecklist(request.id, "fnfSettled", me)}>
              {request.fnfSettled ? "Reopen" : "Mark"} F&amp;F settled
            </Button>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"
              disabled={!request.exitInterviewDone || !request.fnfSettled}
              onClick={() => {
                completeExit(request.id, me, "Exit interview and full & final settlement completed.");
                toast.success(`${request.empName}'s exit completed`);
              }}>
              <Check className="h-4 w-4" /> Complete exit
            </Button>
          </>
        )}
      </div>

      <Dialog open={reviseOpen} onOpenChange={setReviseOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Revise notice period</DialogTitle>
            <DialogDescription>{request.empName} · started {fmtDate(request.noticeStart)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex flex-wrap gap-2">
              {NOTICE_PRESETS.map((d) => (
                <Button key={d} type="button" size="sm" variant={days === String(d) ? "default" : "outline"}
                  className={cn("h-8", days === String(d) && "bg-gradient-emerald text-white")}
                  onClick={() => setDays(String(d))}>{d} days</Button>
              ))}
            </div>
            <Input type="number" min={1} max={180} value={days} onChange={(e) => setDays(e.target.value)} />
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason for the revision (buyout, waiver, extension)…" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviseOpen(false)}>Cancel</Button>
            <Button disabled={!Number(days)} className="bg-gradient-emerald text-white shadow-premium"
              onClick={() => {
                updateNoticePeriod(request.id, me, Number(days), note.trim());
                toast.success(`Notice period updated to ${Number(days)} days`);
                setReviseOpen(false);
              }}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CardShell>
  );
}

function Field({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("text-sm font-semibold mt-0.5", highlight && "text-primary")}>{value}</div>
    </div>
  );
}

function ExitTable({ rows, onOpen }: { rows: ExitRequest[]; onOpen: (id: string) => void }) {
  return (
    <Card className="shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Reference</th>
              <th className="p-3 text-left">Employee</th>
              <th className="p-3 text-left">Manager</th>
              <th className="p-3 text-left">Applied</th>
              <th className="p-3 text-left">Reason</th>
              <th className="p-3 text-left">Clearances</th>
              <th className="p-3 text-left">Notice</th>
              <th className="p-3 text-left">Last working day</th>
              <th className="p-3 text-left">Stage</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && (
              <tr><td colSpan={10} className="p-8 text-center text-muted-foreground">No exit records.</td></tr>
            )}
            {rows.map((r) => {
              const cleared = CLEARANCE_AREAS.filter((a) => r.clearances[a.key].status === "Cleared").length;
              return (
                <tr key={r.id} className="hover:bg-muted/30 transition">
                  <td className="p-3 font-medium">{r.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{r.empName}</div>
                    <div className="text-xs text-muted-foreground">{r.empId} · {r.designation}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{r.managerName}</td>
                  <td className="p-3 text-xs text-muted-foreground">{fmtDate(r.appliedOn)}</td>
                  <td className="p-3 max-w-[180px] truncate">{r.reason}</td>
                  <td className="p-3 text-xs">{cleared}/4</td>
                  <td className="p-3 text-xs">{r.noticeDays ? `${r.noticeDays} days` : "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground">{fmtDate(r.noticeEnd ?? r.requestedLwd)}</td>
                  <td className="p-3"><Badge variant="outline" className={stageTone(r.stage)}>{r.stage}</Badge></td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => onOpen(r.id)}>Open</Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
