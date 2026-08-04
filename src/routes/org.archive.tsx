import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Archive, RotateCcw, Trash2, Download, ShieldAlert, Timer } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  daysArchived, daysUntilPurge, purgeAll, purgeExpired, purgeRecord, restoreRecord,
  setArchiveConfig, useArchive, useArchiveConfig,
} from "@/lib/archive-data";
import { exportReportPdf, exportCsv } from "@/lib/export-utils";

export const Route = createFileRoute("/org/archive")({
  head: () => ({ meta: [
    { title: "Archive & Retention — SeerHR" },
    { name: "description", content: "Every deleted record across Seereon lands here, with a configurable auto-purge window, restore and permanent-delete controls." },
    { property: "og:title", content: "Archive & Retention — SeerHR" },
    { property: "og:description", content: "Restore or permanently purge archived HR records, and set the auto-delete retention period." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: ArchivePage,
});

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN");

function ArchivePage() {
  const rows = useArchive();
  const cfg = useArchiveConfig();
  const [module, setModule] = useState("all");
  const [q, setQ] = useState("");
  const [days, setDays] = useState(String(cfg.autoDeleteDays));

  // Retention enforcement runs whenever an admin opens the screen.
  useEffect(() => {
    const removed = purgeExpired();
    if (removed > 0) toast.success(`${removed} archived record(s) auto-deleted past the ${cfg.autoDeleteDays}-day retention window`);
     
  }, []);

  const modules = useMemo(() => [...new Set(rows.map((r) => r.module))].sort(), [rows]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (module === "all" || r.module === module) &&
        (!term || `${r.title} ${r.summary} ${r.recordId} ${r.archivedBy}`.toLowerCase().includes(term)),
    );
  }, [rows, module, q]);

  const expiringSoon = rows.filter((r) => {
    const left = daysUntilPurge(r, cfg);
    return left !== Infinity && left <= cfg.notifyBeforeDays;
  }).length;

  const tableRows = filtered.map((r) => {
    const left = daysUntilPurge(r, cfg);
    return [
      r.module, r.recordId, r.title, r.summary || "—", r.reason,
      r.archivedBy, fmt(r.archivedOn), `${daysArchived(r)} d`,
      left === Infinity ? "Never" : `${Math.max(0, left)} d`,
    ];
  });

  const columns = ["Module", "Record ID", "Title", "Details", "Reason", "Archived by", "Archived on", "Age", "Purge in"];

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Archive & Retention Register",
      subtitle: "All records archived from Seereon HRMS modules",
      filters: [
        { label: "Module", value: module === "all" ? "All modules" : module },
        { label: "Search", value: q.trim() || "—" },
        { label: "Retention", value: cfg.autoDeleteEnabled ? `Auto-delete after ${cfg.autoDeleteDays} days` : "Auto-delete disabled" },
      ],
      summary: [
        { label: "Archived records", value: String(rows.length) },
        { label: "In this view", value: String(filtered.length) },
        { label: "Purging soon", value: String(expiringSoon) },
      ],
      columns,
      rows: tableRows,
    });
    toast[ok ? "success" : "error"](ok ? "Archive register ready — save as PDF" : "Allow pop-ups to download the register");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Archive className="h-6 w-6 text-primary" /> Archive &amp; Retention
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Deleting a record anywhere in SeerHR moves it here instead of destroying it. Restore it, purge it, or let the
          retention policy remove it automatically.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Archived records", String(rows.length), "Across all modules", Archive],
          ["Modules affected", String(modules.length), "Distinct sources", ShieldAlert],
          ["Purging soon", String(expiringSoon), `Within ${cfg.notifyBeforeDays} days`, Timer],
          ["Retention window", cfg.autoDeleteEnabled ? `${cfg.autoDeleteDays} days` : "Off", cfg.autoDeleteEnabled ? "Auto-delete active" : "Records kept forever", Timer],
        ].map(([label, value, sub, Icon]) => {
          const I = Icon as typeof Archive;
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

      <Card className="shadow-card">
        <CardContent className="p-5 space-y-4">
          <div>
            <h2 className="font-semibold">Retention policy</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Archived records are permanently deleted once they exceed the retention window. Enforcement runs each time
              this screen is opened.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/40 px-4 py-2.5">
              <div>
                <div className="text-sm font-medium">Auto-delete archived records</div>
                <div className="text-xs text-muted-foreground">Turn off to keep archived data indefinitely</div>
              </div>
              <Switch
                checked={cfg.autoDeleteEnabled}
                onCheckedChange={(v) => {
                  setArchiveConfig({ autoDeleteEnabled: v });
                  toast.success(v ? `Auto-delete enabled — ${cfg.autoDeleteDays} day window` : "Auto-delete disabled");
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="days" className="text-xs text-muted-foreground">Delete after (days)</Label>
              <Input id="days" type="number" min={1} max={3650} value={days} onChange={(e) => setDays(e.target.value)} className="h-9 w-[140px]" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notify" className="text-xs text-muted-foreground">Warn before (days)</Label>
              <Input
                id="notify" type="number" min={0} max={90} value={cfg.notifyBeforeDays}
                onChange={(e) => setArchiveConfig({ notifyBeforeDays: Math.max(0, Number(e.target.value) || 0) })}
                className="h-9 w-[140px]"
              />
            </div>
            <Button
              className="bg-gradient-emerald text-white"
              onClick={() => {
                const n = Math.max(1, Number(days) || 1);
                setArchiveConfig({ autoDeleteDays: n });
                setDays(String(n));
                const removed = purgeExpired();
                toast.success(`Retention set to ${n} days${removed ? ` — ${removed} record(s) purged immediately` : ""}`);
              }}
            >
              Save retention policy
            </Button>
            <Button variant="outline" onClick={() => {
              const removed = purgeExpired();
              toast[removed ? "success" : "info"](removed ? `${removed} expired record(s) purged` : "Nothing has passed the retention window yet");
            }}>
              Run purge now
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Module</Label>
            <Select value={module} onValueChange={setModule}>
              <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All modules</SelectItem>
                {modules.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="q" className="text-xs text-muted-foreground">Search</Label>
            <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, record ID, person…" className="h-9 w-[260px]" />
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              exportCsv("seereon-archive-register", columns, tableRows);
              toast.success("Archive register exported as CSV");
            }}>
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={downloadPdf}><Download className="h-4 w-4" /> PDF</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={filtered.length === 0}>
                  <Trash2 className="h-4 w-4" /> Empty {module === "all" ? "archive" : module}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Permanently delete these records?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {filtered.length} archived record(s) will be destroyed. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => {
                    const n = filtered.length;
                    purgeAll(module === "all" ? undefined : module);
                    toast.success(`${n} record(s) permanently deleted`);
                  }}>
                    Delete permanently
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Module</th>
                <th className="p-3 text-left">Record</th>
                <th className="p-3 text-left">Archived</th>
                <th className="p-3 text-left">Retention</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((r) => {
                const left = daysUntilPurge(r, cfg);
                const soon = left !== Infinity && left <= cfg.notifyBeforeDays;
                return (
                  <tr key={r.id} className="hover:bg-muted/30 align-top">
                    <td className="p-3"><Badge variant="outline">{r.module}</Badge></td>
                    <td className="p-3">
                      <div className="font-medium">{r.title}</div>
                      <div className="text-xs text-muted-foreground">{r.recordId}{r.summary ? ` · ${r.summary}` : ""}</div>
                      <div className="text-xs text-muted-foreground italic">{r.reason}</div>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      <div>{fmt(r.archivedOn)}</div>
                      <div className="text-xs">by {r.archivedBy} · {daysArchived(r)} day(s) ago</div>
                    </td>
                    <td className="p-3">
                      {left === Infinity ? (
                        <Badge variant="outline">Kept indefinitely</Badge>
                      ) : (
                        <Badge variant="outline" className={soon
                          ? "border-destructive/30 bg-destructive/10 text-destructive"
                          : "border-primary/30 bg-primary/10 text-primary"}>
                          Purges in {Math.max(0, left)} d
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <Button size="sm" variant="ghost" onClick={() => {
                        const rec = restoreRecord(r.id);
                        toast.success(rec ? `${rec.title} restored to ${rec.module}` : "Record no longer in the archive");
                      }}>
                        <RotateCcw className="h-4 w-4 text-primary" /> Restore
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => {
                        purgeRecord(r.id);
                        toast.success(`${r.title} permanently deleted`);
                      }}>
                        <Trash2 className="h-4 w-4" /> Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="p-12 text-center text-muted-foreground">
                  Nothing archived yet. Deleting a record from any module will place it here.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
