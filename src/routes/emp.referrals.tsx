import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UserPlus, Plus, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { DESIGNATIONS } from "@/lib/hr-data";
import { useCurrentEmployee } from "@/lib/emp-session";
import { useReferrals, addReferral, REFERRAL_RELATIONS } from "@/lib/referral-data";

export const Route = createFileRoute("/emp/referrals")({
  head: () => ({ meta: [
    { title: "Refer a Candidate — SeerHR Employee Portal" },
    { name: "description", content: "Refer people from your network for open roles and follow their interview progress." },
    { property: "og:title", content: "Refer a Candidate — SeerHR Employee Portal" },
    { property: "og:description", content: "Submit referrals and track interview schedules set by HR." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpReferrals,
});

const tone: Record<string, string> = {
  New: "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]",
  "Interview Scheduled": "border-primary/30 bg-primary/10 text-primary",
  Hired: "border-primary/30 bg-primary/10 text-primary",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

function EmpReferrals() {
  const me = useCurrentEmployee();
  const all = useReferrals();
  const mine = all.filter((r) => r.referredBy === me.name);
  const [open, setOpen] = useState(false);

  const [candidate, setCandidate] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [experience, setExperience] = useState("");
  const [relation, setRelation] = useState("");
  const [resume, setResume] = useState("");
  const [notes, setNotes] = useState("");
  const valid = candidate && email && phone && position && relation;

  function reset() {
    setCandidate(""); setEmail(""); setPhone(""); setPosition(""); setExperience("");
    setRelation(""); setResume(""); setNotes("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <UserPlus className="h-6 w-6 text-primary" /> My Referrals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Refer someone from your network — HR reviews and schedules interviews.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> Refer a Candidate</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Refer a Candidate</DialogTitle>
              <DialogDescription>Referring as {me.name} · {me.id}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Candidate Name *</Label>
                <Input value={candidate} onChange={(e) => setCandidate(e.target.value)} placeholder="Full name" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Email *</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@mail.com" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Phone *</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Position *</Label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger><SelectValue placeholder="Select position" /></SelectTrigger>
                  <SelectContent>{DESIGNATIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Experience</Label>
                <Input value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 5 yrs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">How do you know them? *</Label>
                <Select value={relation} onValueChange={setRelation}>
                  <SelectTrigger><SelectValue placeholder="Select relation" /></SelectTrigger>
                  <SelectContent>{REFERRAL_RELATIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium text-muted-foreground">Resume</Label>
                <Input type="file" onChange={(e) => setResume(e.target.files?.[0]?.name ?? "")} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium text-muted-foreground">Why are you referring them?</Label>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                disabled={!valid}
                className="bg-gradient-emerald text-white"
                onClick={() => {
                  addReferral({
                    referredBy: me.name, referrerEmpId: me.id, candidate, email, phone,
                    position, experience: experience || "—", relation, resume: resume || "—", notes,
                  });
                  toast.success(`${candidate} referred to HR`);
                  reset();
                  setOpen(false);
                }}
              >
                Submit Referral
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Reference</th>
                <th className="p-3 text-left">Candidate</th>
                <th className="p-3 text-left">Position</th>
                <th className="p-3 text-left">Submitted</th>
                <th className="p-3 text-left">Interview</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mine.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                  <td className="p-3">
                    <div className="font-semibold">{r.candidate}</div>
                    <div className="text-xs text-muted-foreground">{r.email} · {r.phone}</div>
                  </td>
                  <td className="p-3">{r.position}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedOn}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {r.interview
                      ? <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5 text-primary" />{r.interview.date} {r.interview.time} · {r.interview.round}</span>
                      : "Awaiting HR"}
                  </td>
                  <td className="p-3"><Badge variant="outline" className={tone[r.status]}>{r.status}</Badge></td>
                </tr>
              ))}
              {mine.length === 0 && (
                <tr><td colSpan={6} className="p-10 text-center text-sm text-muted-foreground">You haven't referred anyone yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="shadow-card"><CardContent className="p-5 text-sm text-muted-foreground">
        Referral bonus is paid out 90 days after the candidate joins. HR will contact you once an interview is scheduled.
      </CardContent></Card>
    </div>
  );
}
