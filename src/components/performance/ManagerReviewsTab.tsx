import { useMemo, useState } from "react";
import { ClipboardCheck, EyeOff, FileDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { teamReviewStore } from "@/lib/manager-data";
import { REVIEW_CYCLE_ROWS } from "@/lib/performance-data";
import { exportReportPdf } from "@/lib/export-utils";

/** HR / admin view of manager-run reviews. Never surfaced to the reviewed employee. */
export function ManagerReviewsTab() {
  const reviews = teamReviewStore.use();
  const [cycle, setCycle] = useState("all");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return reviews.filter((r) =>
      (cycle === "all" || r.cycle === cycle) &&
      (!term || `${r.employee} ${r.manager} ${r.cycle} ${r.rating}`.toLowerCase().includes(term)));
  }, [reviews, cycle, q]);

  function exportPdf() {
    const ok = exportReportPdf({
      title: "Manager Performance Reviews (Confidential)",
      subtitle: "Feedback recorded by reporting managers — restricted to HR and administrators",
      filters: [{ label: "Cycle", value: cycle === "all" ? "All cycles" : cycle }],
      summary: [
        { label: "Reviews", value: String(rows.length) },
        { label: "Completed", value: String(rows.filter((r) => r.status === "Completed").length) },
        { label: "In progress", value: String(rows.filter((r) => r.status !== "Completed").length) },
      ],
      columns: ["Ref", "Employee", "Manager", "Cycle", "Date", "Rating", "Status", "Strengths", "Areas to improve", "Remarks"],
      rows: rows.map((r) => [r.id, r.employee, r.manager, r.cycle, r.date, r.rating || "—", r.status,
        r.strengths || "—", r.improvements || "—", r.remarks || "—"]),
    });
    if (ok) toast.success("Confidential review report ready"); else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><ClipboardCheck className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">Manager Reviews</div>
            <div className="text-xs text-muted-foreground">Reviews written by reporting managers in the employee portal</div>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={exportPdf}><FileDown className="h-4 w-4" /> Export PDF</Button>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 p-3 text-sm">
        <EyeOff className="h-4 w-4 shrink-0" />
        Confidential — manager feedback is visible to HR and administrators only, never to the reviewed employee.
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Review cycle</Label>
          <Select value={cycle} onValueChange={setCycle}>
            <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cycles</SelectItem>
              {REVIEW_CYCLE_ROWS.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <Label className="text-xs text-muted-foreground">Search</Label>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Employee, manager, rating…" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Ref</th><th className="p-3 text-left">Employee</th>
              <th className="p-3 text-left">Manager</th><th className="p-3 text-left">Cycle</th>
              <th className="p-3 text-left">Date</th><th className="p-3 text-left">Rating</th>
              <th className="p-3 text-left">Feedback</th><th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30 align-top">
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                <td className="p-3 font-medium">{r.employee}<div className="text-xs font-normal text-muted-foreground">{r.empId}</div></td>
                <td className="p-3 text-muted-foreground">{r.manager}</td>
                <td className="p-3 text-muted-foreground">{r.cycle}</td>
                <td className="p-3 text-muted-foreground">{r.date}</td>
                <td className="p-3">{r.rating || "—"}</td>
                <td className="p-3 text-xs text-muted-foreground max-w-[320px]">
                  {r.strengths && <div><span className="font-medium text-foreground">Strengths:</span> {r.strengths}</div>}
                  {r.improvements && <div><span className="font-medium text-foreground">Improve:</span> {r.improvements}</div>}
                  {r.remarks && <div><span className="font-medium text-foreground">Remarks:</span> {r.remarks}</div>}
                  {!r.strengths && !r.improvements && !r.remarks && "Awaiting manager feedback"}
                </td>
                <td className="p-3">
                  <Badge variant="outline" className={r.status === "Completed"
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{r.status}</Badge>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">No manager reviews recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}
