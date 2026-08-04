import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, UserSearch } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { JOB_TYPES, CANDIDATE_SOURCES } from "@/lib/recruitment-data";
import { addCandidate, useCandidates } from "@/lib/recruitment-store";

export const Route = createFileRoute("/org/recruitment/candidates")({
  head: () => ({
    meta: [
      { title: "Candidates — SeerHR Recruitment" },
      { name: "description", content: "Every applicant in one list with source, experience, compensation expectations and skills." },
      { property: "og:title", content: "Candidates — SeerHR Recruitment" },
      { property: "og:description", content: "Every applicant with source, experience and compensation details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CandidatesPage,
});

const EMPTY = {
  name: "", email: "", phone: "", jobType: "", source: "", position: "",
  currentCompany: "", experience: "", currentCtc: "", expectedCtc: "", skills: "", education: "",
};

function CandidatesPage() {
  const candidates = useCandidates();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [q, setQ] = useState("");

  const set = (k: keyof typeof EMPTY, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const valid = form.name.trim() && form.jobType && form.source;

  const rows = candidates.filter((c) =>
    [c.name, c.position, c.skills, c.source].join(" ").toLowerCase().includes(q.toLowerCase()),
  );

  function submit() {
    addCandidate({ ...form });
    setForm({ ...EMPTY });
    setOpen(false);
    toast.success("Candidate added to the pipeline");
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">Candidates</h1>
          <p className="text-sm text-muted-foreground">Applicants from the career portal plus manually added profiles.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-emerald text-white shrink-0"><Plus className="h-4 w-4" /> Add Candidate</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Candidate</DialogTitle>
              <DialogDescription>Manually register a candidate into the recruitment pipeline.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <Field label="Job Type" required>
                <Select value={form.jobType} onValueChange={(v) => set("jobType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select job type" /></SelectTrigger>
                  <SelectContent>{JOB_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Source" required>
                <Select value={form.source} onValueChange={(v) => set("source", v)}>
                  <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                  <SelectContent>{CANDIDATE_SOURCES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Full Name" required><Input value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="Email"><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
              <Field label="Contact Number"><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
              <Field label="Current Company"><Input value={form.currentCompany} onChange={(e) => set("currentCompany", e.target.value)} /></Field>
              <Field label="Position Applied"><Input value={form.position} onChange={(e) => set("position", e.target.value)} /></Field>
              <Field label="Experience"><Input value={form.experience} onChange={(e) => set("experience", e.target.value)} placeholder="5 yrs" /></Field>
              <Field label="Current CTC"><Input value={form.currentCtc} onChange={(e) => set("currentCtc", e.target.value)} /></Field>
              <Field label="Expected CTC"><Input value={form.expectedCtc} onChange={(e) => set("expectedCtc", e.target.value)} /></Field>
              <Field label="Skills" full><Textarea rows={2} value={form.skills} onChange={(e) => set("skills", e.target.value)} /></Field>
              <Field label="Career & Education Details" full><Textarea rows={3} value={form.education} onChange={(e) => set("education", e.target.value)} /></Field>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card"><CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-emerald text-white"><UserSearch className="h-5 w-5" /></div>
          <Input className="max-w-xs" placeholder="Search name, role, skill…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                {["Code", "Candidate", "Position", "Source", "Experience", "Current CTC", "Expected CTC", "Stage"].map((h) => (
                  <th key={h} className="p-3 text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{c.id}</td>
                  <td className="p-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.email || c.phone || "—"}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{c.position || "—"}</td>
                  <td className="p-3 text-muted-foreground">{c.source}</td>
                  <td className="p-3 text-muted-foreground">{c.experience || "—"}</td>
                  <td className="p-3 text-muted-foreground">{c.currentCtc || "—"}</td>
                  <td className="p-3 text-muted-foreground">{c.expectedCtc || "—"}</td>
                  <td className="p-3"><Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{c.stage}</Badge></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="p-10 text-center text-sm text-muted-foreground">No candidates match this search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </div>
  );
}

function Field({ label, required, full, children }: { label: string; required?: boolean; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}
