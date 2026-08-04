import { useState } from "react";
import { Search, UserPlus, CalendarClock, CheckCircle2, XCircle, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEE_OPTIONS } from "@/lib/hr-data";
import { INTERVIEW_TYPES } from "@/lib/recruitment-data";
import {
  useReferrals, scheduleReferralInterview, setReferralStatus, type Referral,
} from "@/lib/referral-data";

const ROUNDS = ["HR Screening", "Technical Round 1", "Technical Round 2", "Managerial Round", "Final Round"];

const STATUS_CLASS: Record<string, string> = {
  New: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  "Interview Scheduled": "border-primary/30 bg-primary/10 text-primary",
  Hired: "border-primary/30 bg-primary/10 text-primary",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function ReferralsTab() {
  const referrals = useReferrals();
  const [q, setQ] = useState("");
  const [scheduling, setScheduling] = useState<Referral | null>(null);

  const rows = referrals.filter((r) =>
    `${r.candidate} ${r.referredBy} ${r.position}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search referrals…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <div className="ml-auto flex gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">{referrals.filter((r) => r.status === "New").length} awaiting action</Badge>
            <Badge variant="outline">{referrals.length} total</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Reference</th>
                <th className="p-3 text-left">Candidate</th>
                <th className="p-3 text-left">Referred By</th>
                <th className="p-3 text-left">Position</th>
                <th className="p-3 text-left">Experience</th>
                <th className="p-3 text-left">Interview</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30 transition align-top">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3">
                    <div className="font-semibold flex items-center gap-1.5"><UserPlus className="h-3.5 w-3.5 text-primary" /> {r.candidate}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{r.email}</span>
                      <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{r.phone}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div>{r.referredBy}</div>
                    <div className="text-xs text-muted-foreground">{r.referrerEmpId} · {r.relation}</div>
                  </td>
                  <td className="p-3">{r.position}</td>
                  <td className="p-3 text-muted-foreground">{r.experience}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {r.interview
                      ? <>{r.interview.round}<br />{r.interview.date} {r.interview.time} · {r.interview.type}<br />with {r.interview.interviewer}</>
                      : "—"}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={STATUS_CLASS[r.status]}>{r.status}</Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setScheduling(r)}>
                        <CalendarClock className="h-3.5 w-3.5" /> {r.interview ? "Reschedule" : "Schedule"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { setReferralStatus(r.id, "Hired"); toast.success(`${r.candidate} marked as hired`); }}>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { setReferralStatus(r.id, "Rejected"); toast(`${r.candidate} rejected`); }}>
                        <XCircle className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="p-10 text-center text-sm text-muted-foreground">No referrals yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!scheduling} onOpenChange={(o) => !o && setScheduling(null)}>
        {scheduling && (
          <ScheduleDialog
            referral={scheduling}
            onDone={() => setScheduling(null)}
          />
        )}
      </Dialog>
    </div>
  );
}

function ScheduleDialog({ referral, onDone }: { referral: Referral; onDone: () => void }) {
  const [round, setRound] = useState(referral.interview?.round ?? "");
  const [type, setType] = useState(referral.interview?.type ?? "");
  const [date, setDate] = useState(referral.interview?.date ?? "");
  const [time, setTime] = useState(referral.interview?.time ?? "");
  const [interviewer, setInterviewer] = useState(referral.interview?.interviewer ?? "");
  const valid = round && type && date && time && interviewer;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Schedule Interview</DialogTitle>
        <DialogDescription>{referral.candidate} · referred by {referral.referredBy}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs font-medium text-muted-foreground">Interview Round *</Label>
          <Select value={round} onValueChange={setRound}>
            <SelectTrigger><SelectValue placeholder="Select round" /></SelectTrigger>
            <SelectContent>{ROUNDS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Type *</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>{INTERVIEW_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Interviewer *</Label>
          <Select value={interviewer} onValueChange={setInterviewer}>
            <SelectTrigger><SelectValue placeholder="Select interviewer" /></SelectTrigger>
            <SelectContent>{EMPLOYEE_OPTIONS.map((e) => <SelectItem key={e.id} value={e.name}>{e.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Date *</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Time *</Label>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white"
          onClick={() => {
            scheduleReferralInterview(referral.id, { round, type, date, time, interviewer });
            toast.success(`Interview scheduled for ${referral.candidate}`);
            onDone();
          }}
        >
          Save Schedule
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
