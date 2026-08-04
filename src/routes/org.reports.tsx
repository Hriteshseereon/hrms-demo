import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart3, Download, FileSpreadsheet, FileText, Search } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useReports, REPORT_CATEGORIES, reportsForRole } from "@/lib/reports";
import { FINANCIAL_YEARS } from "@/lib/exec-reports";
import { useCurrentUser } from "@/lib/auth-session";
import { exportCsv, exportExcel, exportReportPdf } from "@/lib/export-utils";

export const Route = createFileRoute("/org/reports")({
  head: () => ({ meta: [
    { title: "Reports — SeerHR" },
    { name: "description", content: "Dynamic reports across attendance, leave, payroll, appraisals, timesheets, claims and recruitment with PDF and Excel export." },
    { property: "og:title", content: "Reports — SeerHR" },
    { property: "og:description", content: "Filter by date range, month and year, then export a branded PDF or Excel file." },
  ]}),
  component: ReportsPage,
});

const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const YEARS = ["2024", "2025", "2026", "2027"];

function ReportsPage() {
  const me = useCurrentUser();
  const [fy, setFy] = useState<string>("FY 2026-27");
  const all = useReports(fy);
  const reports = useMemo(() => reportsForRole(all, me.role), [all, me.role]);
  const [category, setCategory] = useState("all");
  const [active, setActive] = useState(reports[0]?.key ?? "");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [month, setMonth] = useState("all");
  const [year, setYear] = useState("all");

  const categories = useMemo(
    () => REPORT_CATEGORIES.filter((c) => reports.some((r) => r.category === c)),
    [reports],
  );
  const visible = useMemo(
    () => reports.filter((r) => category === "all" || r.category === category),
    [reports, category],
  );
  const report = visible.find((r) => r.key === active) ?? visible[0] ?? reports[0];
  const dateCol = report.dateColumn;

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return report.rows.filter((r) => {
      if (term && !r.some((c) => String(c).toLowerCase().includes(term))) return false;
      if (dateCol === undefined) return true;
      const raw = String(r[dateCol] ?? "");
      const iso = raw.match(/\d{4}-\d{2}-\d{2}/)?.[0];
      if (!iso) return !(from || to || month !== "all" || year !== "all");
      if (from && iso < from) return false;
      if (to && iso > to) return false;
      if (year !== "all" && iso.slice(0, 4) !== year) return false;
      if (month !== "all" && iso.slice(5, 7) !== String(MONTHS.indexOf(month) + 1).padStart(2, "0")) return false;
      return true;
    });
  }, [report, q, from, to, month, year, dateCol]);

  const filterMeta = [
    { label: "Category", value: report.category },
    { label: "Financial year", value: fy },
    { label: "Date range", value: from || to ? `${from || "start"} → ${to || "today"}` : "All dates" },
    { label: "Month", value: month === "all" ? "All months" : month },
    { label: "Year", value: year === "all" ? "All years" : year },
    { label: "Search", value: q.trim() || "—" },
  ];

  const resetFilters = () => { setFrom(""); setTo(""); setMonth("all"); setYear("all"); setQ(""); };

  function downloadPdf() {
    const ok = exportReportPdf({
      title: report.name,
      subtitle: `${report.description} · Prepared for ${me.name} (${me.role})`,
      filters: filterMeta,
      summary: report.summary,
      columns: report.columns,
      rows,
    });
    if (ok) toast.success(`${report.name} — PDF ready in the print dialog`);
    else toast.error("Allow pop-ups to generate the PDF");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><BarChart3 className="h-6 w-6 text-primary" /> Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {reports.length} reports available to your {me.role} role — filter by financial year, date, month, then export a branded PDF or Excel workbook.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => { exportCsv(report.key, report.columns, rows); toast.success("CSV exported"); }}>
            <Download className="h-4 w-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" onClick={() => { exportExcel(report.key, report.name, report.columns, rows, filterMeta); toast.success("Excel exported"); }}>
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
          <Button size="sm" className="bg-gradient-emerald text-white shadow-premium" onClick={downloadPdf}>
            <FileText className="h-4 w-4" /> Export PDF
          </Button>
        </div>
      </div>

      <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Category</Label>
          <Select value={category} onValueChange={(v) => { setCategory(v); const first = reports.find((r) => v === "all" || r.category === v); if (first) setActive(first.key); }}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Financial year</Label>
          <Select value={fy} onValueChange={setFy}>
            <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {FINANCIAL_YEARS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">From</Label>
          <Input type="date" className="w-[150px]" value={from} onChange={(e) => setFrom(e.target.value)} disabled={dateCol === undefined} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">To</Label>
          <Input type="date" className="w-[150px]" value={to} onChange={(e) => setTo(e.target.value)} disabled={dateCol === undefined} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Month</Label>
          <Select value={month} onValueChange={setMonth} disabled={dateCol === undefined}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All months</SelectItem>
              {MONTHS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Year</Label>
          <Select value={year} onValueChange={setYear} disabled={dateCol === undefined}>
            <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All years</SelectItem>
              {YEARS.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 flex-1 min-w-[200px]">
          <Label className="text-xs text-muted-foreground">Search within report</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Employee, status, department…" />
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={resetFilters}>Reset</Button>
      </CardContent></Card>

      {dateCol === undefined && (
        <div className="text-xs text-muted-foreground">This report has no date column — date, month and year filters are disabled for it.</div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="shadow-card h-fit"><CardContent className="p-3 space-y-1 max-h-[70vh] overflow-y-auto">
          {visible.map((r) => (
            <button
              key={r.key}
              onClick={() => setActive(r.key)}
              className={cn(
                "w-full rounded-lg px-3 py-2 text-left text-sm transition",
                r.key === report.key ? "bg-gradient-emerald text-white shadow-sm" : "hover:bg-muted",
              )}
            >
              <div className="font-medium">{r.name}</div>
              <div className={cn("text-xs", r.key === report.key ? "text-white/70" : "text-muted-foreground")}>{r.category} · {r.rows.length} rows</div>
            </button>
          ))}
        </CardContent></Card>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {report.summary.map((s) => (
              <Card key={s.label} className="shadow-card"><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="text-xl font-bold">{s.value}</div>
              </CardContent></Card>
            ))}
          </div>

          <Card className="shadow-card overflow-hidden">
            <CardContent className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold">{report.name}</div>
                <div className="text-xs text-muted-foreground">{report.description}</div>
              </div>
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{rows.length} rows</Badge>
            </CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>{report.columns.map((c) => <th key={c} className="p-3 text-left whitespace-nowrap">{c}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r, i) => (
                    <tr key={i} className="hover:bg-muted/30">
                      {r.map((c, j) => (
                        <td key={j} className={cn("p-3", j === 1 ? "font-medium" : "text-muted-foreground")}>{String(c) || "—"}</td>
                      ))}
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={report.columns.length} className="p-10 text-center text-muted-foreground">Nothing matches your filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
