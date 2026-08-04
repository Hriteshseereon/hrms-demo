import { Check, Clock3, CalendarClock, FileText, User2, ShieldCheck, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  CLEARANCE_AREAS, EXIT_STEPS, clearanceTone, fmtDate, noticeProgress,
  stageTone, stepIndex, type ExitRequest,
} from "@/lib/exit-data";

/** 5-step horizontal workflow stepper. */
export function ExitStepper({ request }: { request: ExitRequest }) {
  const rejected = request.stage === "Manager Rejected" || request.stage === "HR Rejected";
  const withdrawn = request.stage === "Withdrawn";
  const active = stepIndex(request.stage);

  return (
    <div className="rounded-xl border border-border bg-card p-4 md:p-5 shadow-card">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="text-sm font-semibold">Exit Workflow</div>
        <Badge variant="outline" className={stageTone(request.stage)}>{request.stage}</Badge>
      </div>
      <div className="flex items-start">
        {EXIT_STEPS.map((label, i) => {
          const done = !rejected && !withdrawn && i < active;
          const current = !rejected && !withdrawn && i === active;
          const failed = (rejected || withdrawn) && i === active;
          return (
            <div key={label} className="flex flex-1 items-start last:flex-none">
              <div className="flex w-full flex-col items-center gap-2">
                <div className="flex w-full items-center">
                  <div className={cn("h-[2px] flex-1", i === 0 ? "bg-transparent" : done || current ? "bg-primary" : "bg-border")} />
                  <div
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-[11px] font-bold transition",
                      failed
                        ? "border-destructive bg-destructive text-destructive-foreground"
                        : done
                          ? "border-primary bg-primary text-primary-foreground"
                          : current
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {failed ? <AlertTriangle className="h-4 w-4" /> : done ? <Check className="h-4 w-4" /> : i + 1}
                  </div>
                  <div className={cn("h-[2px] flex-1", i === EXIT_STEPS.length - 1 ? "bg-transparent" : done ? "bg-primary" : "bg-border")} />
                </div>
                <div className={cn("text-center text-[11px] leading-tight", current || done ? "font-semibold text-foreground" : "text-muted-foreground")}>
                  {label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {rejected && (
        <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {request.stage === "Manager Rejected"
            ? `Rejected by ${request.managerDecision?.by}: ${request.managerDecision?.note}`
            : `Rejected by HR (${request.hrDecision?.by}): ${request.hrDecision?.note}`}
        </div>
      )}
    </div>
  );
}

/** Notice-period countdown card, shown to HR/manager and the employee. */
export function NoticePeriodCard({ request }: { request: ExitRequest }) {
  const { served, remaining, pct } = noticeProgress(request);
  if (request.stage !== "Notice Period" && request.stage !== "Exit Completed") return null;

  return (
    <Card className="shadow-card border-primary/30">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-primary" /> Notice Period
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="Notice length" value={`${request.noticeDays ?? 0} days`} />
          <Metric label="Started on" value={fmtDate(request.noticeStart)} />
          <Metric label="Last working day" value={fmtDate(request.noticeEnd)} highlight />
          <Metric label="Days remaining" value={`${remaining}`} highlight />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{served} of {request.noticeDays ?? 0} days served</span>
            <span>{pct}%</span>
          </div>
          <Progress value={pct} className="h-2" />
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="outline" className={request.exitInterviewDone ? "border-primary/30 bg-primary/10 text-primary" : "border-border"}>
            Exit interview {request.exitInterviewDone ? "done" : "pending"}
          </Badge>
          <Badge variant="outline" className={request.fnfSettled ? "border-primary/30 bg-primary/10 text-primary" : "border-border"}>
            F&amp;F {request.fnfSettled ? "settled" : "pending"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("text-sm font-semibold mt-0.5", highlight && "text-primary")}>{value}</div>
    </div>
  );
}

/** Read-only clearance summary (employee view). */
export function ClearanceSummary({ request }: { request: ExitRequest }) {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" /> HR Clearance Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {CLEARANCE_AREAS.map((a) => {
          const c = request.clearances[a.key];
          return (
            <div key={a.key} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold">{a.label}</div>
                <Badge variant="outline" className={clearanceTone(c.status)}>{c.status}</Badge>
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">{a.owner}</div>
              {c.note && <div className="mt-1.5 text-xs">{c.note}</div>}
              {c.by && <div className="mt-1 text-[11px] text-muted-foreground">{c.by} · {fmtDate(c.on)}</div>}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

/** Vertical audit timeline. */
export function ExitTimeline({ request }: { request: ExitRequest }) {
  return (
    <Card className="shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-primary" /> Exit Trail
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="relative space-y-4 border-l border-border pl-5">
          {[...request.timeline].reverse().map((t, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[26px] top-1 grid h-3 w-3 place-items-center rounded-full border-2 border-primary bg-background" />
              <div className="text-sm font-semibold">{t.stage}</div>
              <div className="text-[11px] text-muted-foreground">{t.by} · {t.role} · {fmtDate(t.on)}</div>
              {t.note && <div className="mt-1 text-xs text-muted-foreground">{t.note}</div>}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

/** Compact employee identity strip used on exit cards. */
export function ExitIdentity({ request }: { request: ExitRequest }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5"><User2 className="h-3.5 w-3.5" />{request.empId}</span>
      <span>{request.designation}</span>
      <span>{request.dept}</span>
      <span>{request.branch}</span>
      <span>Manager: {request.managerName}</span>
      <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />{request.document || "No letter attached"}</span>
    </div>
  );
}
