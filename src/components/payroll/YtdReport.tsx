import { Fragment, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Employee } from "@/lib/employee-directory";
import { REPORT_FYS, buildPfYtd, buildYtd, fyMonths, money, sliceYtd } from "@/lib/payroll-reports";
import { exportMatrixPdf } from "@/lib/export-utils";

function MonthRange({
  months, from, to, onFrom, onTo,
}: { months: string[]; from: number; to: number; onFrom: (i: number) => void; onTo: (i: number) => void }) {
  return (
    <>
      <Select value={String(from)} onValueChange={(v) => onFrom(Number(v))}>
        <SelectTrigger className="w-[140px]" aria-label="From month"><SelectValue /></SelectTrigger>
        <SelectContent>{months.map((m, i) => <SelectItem key={m} value={String(i)}>{m}</SelectItem>)}</SelectContent>
      </Select>
      <span className="text-xs text-muted-foreground">to</span>
      <Select value={String(to)} onValueChange={(v) => onTo(Number(v))}>
        <SelectTrigger className="w-[140px]" aria-label="To month"><SelectValue /></SelectTrigger>
        <SelectContent>{months.map((m, i) => <SelectItem key={m} value={String(i)}>{m}</SelectItem>)}</SelectContent>
      </Select>
    </>
  );
}

function DetailCard({ emp, fy }: { emp: Employee; fy: string }) {
  return (
    <div className="grid gap-x-8 gap-y-2 rounded-xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
      {([
        ["Employee", `${emp.name} (${emp.id})`],
        ["Designation", emp.role],
        ["Department", emp.dept],
        ["Location", emp.branch],
        ["Financial Year", fy],
        ["Status", emp.status],
      ] as [string, string][]).map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 border-b border-border/50 pb-1.5">
          <span className="text-muted-foreground">{k}</span>
          <span className="font-medium text-right">{v}</span>
        </div>
      ))}
    </div>
  );
}

/** Tab 1 — YTD summary grid (Apr to Mar). */
export function YtdSummary({ emp }: { emp: Employee }) {
  const [fy, setFy] = useState<string>(REPORT_FYS[0]);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(11);
  const allMonths = fyMonths(fy);
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const { months, groups, netTotal } = useMemo(
    () => sliceYtd(buildYtd(emp.id, fy), lo, hi),
    [emp.id, fy, lo, hi],
  );

  const download = () => {
    const ok = exportMatrixPdf({
      title: "YTD Summary",
      subtitle: `${fy} · ${months[0]} to ${months.at(-1)}`,
      details: [
        ["Employee", `${emp.name} (${emp.id})`],
        ["Designation", emp.role],
        ["Department", emp.dept],
        ["Location", emp.branch],
        ["Financial Year", fy],
        ["Period", `${months[0]} — ${months.at(-1)}`],
      ].map(([label, value]) => ({ label, value })),
      columns: months,
      totalLabel: "Total",
      groups: groups.map((g) => ({
        name: g.name,
        rows: g.rows.map((r) => ({ label: r.label, values: r.monthly.map(money), total: money(r.total), strong: r.strong })),
      })),
    });
    toast[ok ? "success" : "error"](ok ? "YTD summary opened — save as PDF" : "Allow pop-ups to download the report");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={fy} onValueChange={setFy}>
          <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
          <SelectContent>{REPORT_FYS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
        </Select>
        <MonthRange months={allMonths} from={from} to={to} onFrom={setFrom} onTo={setTo} />
        <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
          Net paid ₹ {money(netTotal)}
        </Badge>
        <Button variant="outline" size="sm" className="ml-auto" onClick={download}>
          <Download className="h-4 w-4" /> Download
        </Button>
      </div>

      <DetailCard emp={emp} fy={fy} />

      <Card className="shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-xs">
              <thead>
                <tr className="bg-muted/60 text-left">
                  <th className="sticky left-0 z-10 bg-muted px-3 py-2.5 font-semibold">YTD Summary</th>
                  {months.map((m) => (
                    <th key={m} className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">{m}</th>
                  ))}
                  <th className="px-3 py-2.5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <Fragment key={g.name}>
                    <tr className="bg-primary/5">
                      <td colSpan={months.length + 2} className="px-3 py-2 font-semibold text-primary">{g.name}</td>
                    </tr>
                    {g.rows.map((r) => (
                      <tr key={g.name + r.label} className="border-t border-border/60">
                        <td className={cn("sticky left-0 z-10 bg-card px-3 py-2 whitespace-nowrap", r.strong && "font-semibold")}>{r.label}</td>
                        {r.monthly.map((v, i) => (
                          <td key={i} className={cn("px-3 py-2 text-right tabular-nums", r.strong && "font-semibold", v === 0 && "text-muted-foreground")}>
                            {money(v)}
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right font-semibold tabular-nums">{money(r.total)}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Tab 2 — PF YTD statement. */
export function PfYtdStatement({ emp }: { emp: Employee }) {
  const [fy, setFy] = useState<string>(REPORT_FYS[0]);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(11);
  const allMonths = fyMonths(fy);
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const built = buildPfYtd(emp.id, fy);
  const statutory = built.statutory;
  const rows = built.rows.filter((r) => {
    const i = allMonths.indexOf(r.month);
    return i >= lo && i <= hi;
  });
  const total = rows.reduce(
    (t, r) => ({
      earnings: t.earnings + r.earnings, employeePf: t.employeePf + r.employeePf, vpf: t.vpf + r.vpf,
      employerPf: t.employerPf + r.employerPf, pensionFund: t.pensionFund + r.pensionFund,
    }),
    { earnings: 0, employeePf: 0, vpf: 0, employerPf: 0, pensionFund: 0 },
  );

  const download = () => {
    const ok = exportMatrixPdf({
      title: "PF YTD Statement",
      subtitle: `${fy} · ${allMonths[lo]} to ${allMonths[hi]}`,
      details: [
        ["Name", emp.name], ["Employee ID", emp.id], ["PAN", statutory.pan], ["UAN", statutory.uan],
        ["PF Number", statutory.pfNo], ["ESI Number", statutory.esiNo],
      ].map(([label, value]) => ({ label, value })),
      columns: ["Earnings ₹", "Employee PF", "VPF", "Employer PF", "Pension Fund"],
      groups: [
        {
          rows: [
            ...rows.map((r) => ({
              label: r.month,
              values: [money(r.earnings), money(r.employeePf), money(r.vpf), money(r.employerPf), money(r.pensionFund)],
            })),
            {
              label: "Total",
              strong: true,
              values: [money(total.earnings), money(total.employeePf), money(total.vpf), money(total.employerPf), money(total.pensionFund)],
            },
          ],
        },
      ],
    });
    toast[ok ? "success" : "error"](ok ? "PF statement opened — save as PDF" : "Allow pop-ups to download the report");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={fy} onValueChange={setFy}>
          <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
          <SelectContent>{REPORT_FYS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
        </Select>
        <MonthRange months={allMonths} from={from} to={to} onFrom={setFrom} onTo={setTo} />
        <Button variant="outline" size="sm" className="ml-auto" onClick={download}>
          <Download className="h-4 w-4" /> Download
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-1">
          <CardContent className="p-4 space-y-2 text-sm">
            <h3 className="font-semibold">Employee details</h3>
            {([
              ["Name", emp.name],
              ["Employee ID", emp.id],
              ["PAN", statutory.pan],
              ["UAN", statutory.uan],
              ["PF Number", statutory.pfNo],
              ["ESI Number", statutory.esiNo],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-border/60 pb-1.5">
                <span className="text-muted-foreground">{k}</span><span className="font-medium text-right">{v}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-card lg:col-span-2">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs">
                <thead>
                  <tr className="bg-muted/60">
                    <th rowSpan={2} className="px-3 py-2 text-left font-semibold">Month</th>
                    <th rowSpan={2} className="px-3 py-2 text-right font-semibold">Earnings In ₹</th>
                    <th colSpan={2} className="border-l border-border px-3 py-2 text-center font-semibold">Employee Contribution</th>
                    <th colSpan={2} className="border-l border-border px-3 py-2 text-center font-semibold">Employer's Contribution</th>
                  </tr>
                  <tr className="bg-muted/40 text-[11px]">
                    <th className="border-l border-border px-3 py-1.5 text-right font-medium">PF</th>
                    <th className="px-3 py-1.5 text-right font-medium">VPF</th>
                    <th className="border-l border-border px-3 py-1.5 text-right font-medium">PF</th>
                    <th className="px-3 py-1.5 text-right font-medium">Pension Fund</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.month} className="border-t border-border/60">
                      <td className="px-3 py-2 whitespace-nowrap">{r.month}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{money(r.earnings)}</td>
                      <td className="border-l border-border/60 px-3 py-2 text-right tabular-nums">{money(r.employeePf)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{money(r.vpf)}</td>
                      <td className="border-l border-border/60 px-3 py-2 text-right tabular-nums">{money(r.employerPf)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{money(r.pensionFund)}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">No PF contributions for {fy} yet.</td></tr>
                  )}
                  <tr className="border-t-2 border-border bg-muted/40 font-semibold">
                    <td className="px-3 py-2">Total</td>
                    <td className="px-3 py-2 text-right tabular-nums">{money(total.earnings)}</td>
                    <td className="border-l border-border/60 px-3 py-2 text-right tabular-nums">{money(total.employeePf)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{money(total.vpf)}</td>
                    <td className="border-l border-border/60 px-3 py-2 text-right tabular-nums">{money(total.employerPf)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{money(total.pensionFund)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
