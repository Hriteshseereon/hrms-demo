import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import { Plus, Briefcase, Link2, Download } from "lucide-react";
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
import { JOB_POSTINGS, JOB_TYPES, JOB_LOCATIONS, PRIORITIES, type JobPosting } from "@/lib/recruitment-data";
import { BRANCHES } from "@/lib/hr-data";

export const Route = createFileRoute("/org/recruitment/postings")({
  head: () => ({
    meta: [
      { title: "Job Postings — SeerHR Recruitment" },
      { name: "description", content: "Publish job openings with salary bands, deadlines and a shareable application form link." },
      { property: "og:title", content: "Job Postings — SeerHR Recruitment" },
      { property: "og:description", content: "Publish openings and share a downloadable application form." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PostingsPage,
});

const ALL_BRANCHES = Object.values(BRANCHES).flat();

const EMPTY = {
  title: "", jobType: "", location: "", branch: "", positions: "", priority: "",
  minExp: "", maxExp: "", minSalary: "", maxSalary: "", deadline: "", skills: "", description: "",
};

function applicationFormHtml(p: JobPosting) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${p.title} — Application Form</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#14261f}
h1{margin-bottom:4px}label{display:block;margin:14px 0 4px;font-size:13px;font-weight:600}
input,textarea{width:100%;padding:8px;border:1px solid #ccd;border-radius:8px}
.meta{color:#5a6b64;font-size:13px}</style></head><body>
<h1>${p.title}</h1>
<p class="meta">${p.jobType} · ${p.location}${p.branch ? " · " + p.branch : ""} · ${p.positions} position(s) · Priority: ${p.priority}</p>
<p class="meta">Experience ${p.minExp}-${p.maxExp} yrs · Salary ${p.minSalary}-${p.maxSalary} · Apply before ${p.deadline}</p>
<p>${p.description}</p>
<p class="meta"><strong>Required skills:</strong> ${p.skills}</p>
<hr/>
<form><label>Full Name</label><input/><label>Email</label><input type="email"/><label>Phone</label><input/>
<label>Current Company</label><input/><label>Total Experience</label><input/>
<label>Current CTC</label><input/><label>Expected CTC</label><input/>
<label>Skills</label><textarea rows="3"></textarea><label>Cover Note</label><textarea rows="4"></textarea>
<p><button type="submit">Submit Application</button></p></form></body></html>`;
}

function PostingsPage() {
  const [rows, setRows] = useSharedList<JobPosting>("job-postings", JOB_POSTINGS);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  const set = (k: keyof typeof EMPTY, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const valid = form.title.trim() && form.jobType && form.location;

  function submit() {
    const id = `JP-${1000 + rows.length + 1}`;
    setRows((p) => [{ ...form, id, portalUrl: `https://careers.seerhr.app/jobs/${id}` }, ...p]);
    setForm({ ...EMPTY });
    setOpen(false);
    toast.success("Job posting published");
  }

  function download(p: JobPosting) {
    const blob = new Blob([applicationFormHtml(p)], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.id}-application-form.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Application form downloaded");
  }

  async function copyLink(p: JobPosting) {
    try {
      await navigator.clipboard.writeText(p.portalUrl);
      toast.success("Career portal link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">Job Postings</h1>
          <p className="text-sm text-muted-foreground">Every opening generates a shareable link and a downloadable application form.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-emerald text-white shrink-0"><Plus className="h-4 w-4" /> New Job Posting</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Job Posting</DialogTitle>
              <DialogDescription>Publishes the role and generates the application form.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <F label="Title" required full><Input value={form.title} onChange={(e) => set("title", e.target.value)} /></F>
              <F label="Job Type" required>
                <Select value={form.jobType} onValueChange={(v) => set("jobType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select job type" /></SelectTrigger>
                  <SelectContent>{JOB_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </F>
              <F label="Location" required>
                <Select value={form.location} onValueChange={(v) => set("location", v)}>
                  <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
                  <SelectContent>{JOB_LOCATIONS.map((o) => <SelectItem key={o.id} value={o.name}>{o.name}</SelectItem>)}</SelectContent>
                </Select>
              </F>
              <F label="Branch">
                <Select value={form.branch} onValueChange={(v) => set("branch", v)}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>{ALL_BRANCHES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </F>
              <F label="Priority">
                <Select value={form.priority} onValueChange={(v) => set("priority", v)}>
                  <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                  <SelectContent>{PRIORITIES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </F>
              <F label="Number of Positions"><Input type="number" value={form.positions} onChange={(e) => set("positions", e.target.value)} /></F>
              <F label="Application Deadline"><Input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} /></F>
              <F label="Min Experience (yrs)"><Input type="number" value={form.minExp} onChange={(e) => set("minExp", e.target.value)} /></F>
              <F label="Max Experience (yrs)"><Input type="number" value={form.maxExp} onChange={(e) => set("maxExp", e.target.value)} /></F>
              <F label="Min Salary"><Input type="number" value={form.minSalary} onChange={(e) => set("minSalary", e.target.value)} /></F>
              <F label="Max Salary"><Input type="number" value={form.maxSalary} onChange={(e) => set("maxSalary", e.target.value)} /></F>
              <F label="Required Skills" full><Textarea rows={2} value={form.skills} onChange={(e) => set("skills", e.target.value)} /></F>
              <F label="Description" full><Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} /></F>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Publish</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((p) => (
          <Card key={p.id} className="shadow-card"><CardContent className="p-6 space-y-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-emerald text-white"><Briefcase className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{p.title}</div>
                <div className="text-xs text-muted-foreground">{p.id} · {p.jobType} · {p.location}{p.branch ? ` · ${p.branch}` : ""}</div>
              </div>
              {p.priority && <Badge variant="outline" className="shrink-0 border-primary/30 bg-primary/10 text-primary">{p.priority}</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">{p.description}</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
              <div><div className="font-medium text-foreground">{p.positions || "—"}</div>Positions</div>
              <div><div className="font-medium text-foreground">{p.minExp}-{p.maxExp} yrs</div>Experience</div>
              <div><div className="font-medium text-foreground">{p.minSalary}-{p.maxSalary}</div>Salary</div>
              <div><div className="font-medium text-foreground">{p.deadline || "—"}</div>Deadline</div>
            </div>
            <div className="text-xs text-muted-foreground">Skills: {p.skills || "—"}</div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => copyLink(p)}><Link2 className="h-4 w-4" /> Copy career link</Button>
              <Button size="sm" className="bg-gradient-emerald text-white" onClick={() => download(p)}><Download className="h-4 w-4" /> Download form</Button>
            </div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}

function F({ label, required, full, children }: { label: string; required?: boolean; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}
