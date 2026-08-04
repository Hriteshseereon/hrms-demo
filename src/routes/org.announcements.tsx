import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import { Megaphone, Plus, CalendarRange, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { AcknowledgementsTab } from "@/components/announcements/AcknowledgementsTab";

import {
  ANNOUNCEMENT_TYPES as TYPES, ANNOUNCEMENTS as SEED, ANNOUNCEMENT_TONE as typeTone,
  type AnnType, type Announcement,
} from "@/lib/announcement-data";

export const Route = createFileRoute("/org/announcements")({
  head: () => ({ meta: [{ title: "Announcements — SeerHR" }, { name: "description", content: "Publish announcements, notices, events and circulars across your workforce." }] }),
  component: Announcements,
});

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}

function Announcements() {
  const [rows, setRows] = useSharedList<Announcement>("announcements", SEED);
  const [filter, setFilter] = useState<"all" | AnnType>("all");
  const [open, setOpen] = useState(false);

  const [type, setType] = useState<AnnType | "">("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [document, setDocument] = useState("");

  const valid = type && subject.trim() && from && to;
  const visible = filter === "all" ? rows : rows.filter((r) => r.type === filter);

  function submit() {
    const row: Announcement = {
      id: `ANN-${Math.floor(Math.random() * 9000) + 1000}`,
      type: type as AnnType,
      subject: subject.trim(),
      description: description.trim(),
      from, to,
      document: document || undefined,
    };
    setRows((p) => [row, ...p]);
    setOpen(false);
    setType(""); setSubject(""); setDescription(""); setFrom(""); setTo(""); setDocument("");
    toast.success(`${row.type} published`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-primary" /> Announcements
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Publish announcements, notices, events and circulars across your workforce.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gradient-emerald text-white shadow-premium">
              <Plus className="h-4 w-4" /> New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>New Announcement</DialogTitle>
              <DialogDescription>Broadcast a message to the organization.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <Field label="Type" required>
                <Select value={type} onValueChange={(v) => setType(v as AnnType)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Subject" required>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Q3 All-Hands" />
              </Field>
              <Field label="Description">
                <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Full message body…" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Valid from" required>
                  <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                </Field>
                <Field label="Valid to" required>
                  <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                </Field>
              </div>
              <Field label="Document upload">
                <Input type="file" onChange={(e) => setDocument(e.target.files?.[0]?.name ?? "")} />
                {document && <p className="text-xs text-muted-foreground">{document}</p>}
              </Field>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={!valid} className="bg-gradient-emerald text-white shadow-premium" onClick={submit}>
                Publish
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <ScrollTabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {TYPES.map((t) => <TabsTrigger key={t} value={t}>{t}s</TabsTrigger>)}
        </ScrollTabsList>
      </Tabs>

      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((r) => (
          <Card key={r.id} className="shadow-card hover:shadow-premium transition">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="font-semibold">{r.subject}</div>
                <Badge variant="outline" className={typeTone[r.type]}>{r.type}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{r.description || "—"}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><CalendarRange className="h-3.5 w-3.5" /> {r.from} → {r.to}</span>
                {r.document && <span className="flex items-center gap-1.5"><Paperclip className="h-3.5 w-3.5" /> {r.document}</span>}
                <span className="ml-auto font-mono">{r.id}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {!visible.length && (
          <Card className="shadow-card md:col-span-2">
            <CardContent className="p-10 text-center text-sm text-muted-foreground">
              No {filter === "all" ? "announcements" : `${filter.toLowerCase()}s`} yet.
            </CardContent>
          </Card>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Acknowledgement tracking
        </h2>
        <AcknowledgementsTab />
      </div>
    </div>
  );
}

