import { useMemo, useState } from "react";
import { CheckCircle2, Clock, AlertTriangle, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ANNOUNCEMENTS, type Announcement } from "@/lib/announcement-data";
import { useSharedList } from "@/lib/shared-list";
import { rollup, useAcks } from "@/lib/ack-data";
import { exportCsv, exportReportPdf } from "@/lib/export-utils";

/** Admin view of who has acknowledged each circular / notice. */
export function AcknowledgementsTab() {
  const [announcements] = useSharedList<Announcement>("announcements", ANNOUNCEMENTS);
  const acks = useAcks();
  const [id, setId] = useState(announcements[0]?.id ?? "");

  const selected = announcements.find((a) => a.id === id) ?? announcements[0];
  const data = useMemo(
    () => (selected ? rollup(selected.id, selected.to, acks) : { acknowledged: [], pending: [], overdue: [] }),
    [selected, acks],
  );

  if (!selected) {
    return <Card className="shadow-card"><CardContent className="p-10 text-center text-muted-foreground">
      Publish an announcement to start tracking acknowledgements.
    </CardContent></Card>;
  }

  const columns = ["Emp ID", "Employee", "Status", "Detail"];
  const reportRows: (string | number)[][] = [
    ...data.acknowledged.map((a) => [a.empId, a.employee, "Acknowledged", a.acknowledgedAt]),
    ...data.pending.map((p) => [p.empId, p.employee, "Pending", "Awaiting acknowledgement"]),
    ...data.overdue.map((p) => [p.empId, p.employee, "Overdue", `Past due ${selected.to}`]),
  ];

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Acknowledgement Tracker",
      subtitle: `${selected.type} · ${selected.subject}`,
      filters: [
        { label: "Announcement", value: selected.id },
        { label: "Due by", value: selected.to },
      ],
      summary: [
        { label: "Acknowledged", value: String(data.acknowledged.length) },
        { label: "Pending", value: String(data.pending.length) },
        { label: "Overdue", value: String(data.overdue.length) },
      ],
      columns,
      rows: reportRows,
    });
    if (ok) toast.success("Acknowledgement report ready in the print dialog");
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5 flex-1 min-w-[260px]">
          <Label className="text-xs text-muted-foreground">Announcement</Label>
          <Select value={selected.id} onValueChange={setId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {announcements.map((a) => <SelectItem key={a.id} value={a.id}>{a.type} · {a.subject}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="text-xs text-muted-foreground pb-2">Acknowledgement due by {selected.to}</div>
        <div className="flex gap-2 pb-0.5">
          <Button size="sm" variant="outline" onClick={() => { exportCsv(`acknowledgements-${selected.id}`, columns, reportRows); toast.success("CSV exported"); }}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" onClick={downloadPdf}>
            <FileText className="h-4 w-4" /> Export PDF
          </Button>
        </div>
      </CardContent></Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Column
          title="Acknowledged" icon={CheckCircle2} tone="border-primary/30 bg-primary/10 text-primary"
          rows={data.acknowledged.map((a) => ({ key: a.empId, name: a.employee, meta: a.acknowledgedAt }))}
        />
        <Column
          title="Pending" icon={Clock} tone="border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]"
          rows={data.pending.map((p) => ({ key: p.empId, name: p.employee, meta: "Awaiting acknowledgement" }))}
        />
        <Column
          title="Overdue" icon={AlertTriangle} tone="border-destructive/30 bg-destructive/10 text-destructive"
          rows={data.overdue.map((p) => ({ key: p.empId, name: p.employee, meta: `Past due ${selected.to}` }))}
        />
      </div>
    </div>
  );
}

function Column({
  title, icon: Icon, tone, rows,
}: { title: string; icon: any; tone: string; rows: { key: string; name: string; meta: string }[] }) {
  return (
    <Card className="shadow-card"><CardContent className="p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        <span className="font-semibold">{title}</span>
        <Badge variant="outline" className={"ml-auto " + tone}>{rows.length}</Badge>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.key} className="rounded-lg border border-border p-3">
            <div className="text-sm font-medium">{r.name}</div>
            <div className="text-xs text-muted-foreground">{r.meta}</div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-xs text-muted-foreground">Nobody in this bucket.</p>}
      </div>
    </CardContent></Card>
  );
}
