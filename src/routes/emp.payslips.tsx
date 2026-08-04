import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FileText, Download, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getEmployeeProfile } from "@/lib/employee-directory";
import { useCurrentEmployee } from "@/lib/emp-session";
import { inr } from "@/lib/finance-data";
import { exportPayslipPdf } from "@/lib/export-utils";

export const Route = createFileRoute("/emp/payslips")({
  head: () => ({ meta: [
    { title: "My Payslips & Salary Structure — Seereon HR" },
    { name: "description", content: "View your salary structure card and every payslip since your date of joining, filtered by a custom date range." },
    { property: "og:title", content: "My Payslips & Salary Structure — Seereon HR" },
    { property: "og:description", content: "Salary structure and full payslip history with date-range filters." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: EmpPayslips,
});

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const toDate = (period: string) => {
  const [m, y] = period.split(" ");
  return new Date(Number(y), MONTHS.indexOf(m.slice(0, 3)), 1);
};

function EmpPayslips() {
  const me = useCurrentEmployee();
  const p = getEmployeeProfile(me.id);
  const pay = p.payroll;

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const totalEarn = pay.earnings.reduce((s, e) => s + e.amount, 0);
  const totalDed = pay.deductions.reduce((s, e) => s + e.amount, 0);

  const slips = useMemo(() => {
    return pay.payslips.filter((s) => {
      const d = toDate(s.period);
      if (from && d < new Date(from)) return false;
      if (to && d > new Date(to)) return false;
      return true;
    });
  }, [pay.payslips, from, to]);

  const paidTotal = slips.reduce((s, x) => s + x.net, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary" /> Payslips
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your current salary structure and every payslip issued since {p.job.dateOfJoining}.
        </p>
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="bg-gradient-emerald px-5 py-4 text-white">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-gold">Salary Structure</div>
          <div className="mt-1 text-lg font-bold">{me.name} · {me.role}</div>
          <div className="text-xs text-white/70">{me.id} · {me.dept} · {me.branch}</div>
        </div>
        <CardContent className="p-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Annual CTC", inr(pay.ctc)],
              ["Monthly gross", inr(pay.monthlyGross)],
              ["Monthly deductions", inr(totalDed)],
              ["Monthly net", inr(totalEarn - totalDed)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{k}</div>
                <div className="mt-1 text-xl font-bold tracking-tight">{v}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border p-4">
              <h2 className="text-sm font-semibold mb-3">Earnings</h2>
              {pay.earnings.map((e) => (
                <div key={e.label} className="flex justify-between text-sm border-b border-border/60 py-1.5">
                  <span className="text-muted-foreground">{e.label}</span>
                  <span className="font-medium">{inr(e.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-sm font-semibold">
                <span>Total earnings</span><span>{inr(totalEarn)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-border p-4">
              <h2 className="text-sm font-semibold mb-3">Deductions</h2>
              {pay.deductions.map((e) => (
                <div key={e.label} className="flex justify-between text-sm border-b border-border/60 py-1.5">
                  <span className="text-muted-foreground">{e.label}</span>
                  <span className="font-medium">{inr(e.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-sm font-semibold">
                <span>Total deductions</span><span>{inr(totalDed)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border p-4">
            <h2 className="text-sm font-semibold mb-3">Bank &amp; statutory</h2>
            <div className="grid gap-x-8 sm:grid-cols-2">
              {([
                ["Bank", `${pay.bank.bankName} · ${pay.bank.accountNo}`],
                ["IFSC", pay.bank.ifsc],
                ["Payment mode", pay.bank.mode],
                ["PAN", pay.statutory.pan],
                ["UAN", pay.statutory.uan],
                ["PF number", pay.statutory.pfNo],
                ["ESI number", pay.statutory.esiNo],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border/60 py-1.5 text-sm">
                  <span className="text-muted-foreground">{k}</span><span className="font-medium text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <h2 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Payslip history</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{slips.length} payslips · net paid {inr(paidTotal)}</p>
            </div>
            <div className="ml-auto flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label htmlFor="from" className="text-xs">From</Label>
                <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-[150px]" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="to" className="text-xs">To</Label>
                <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-[150px]" />
              </div>
              <Button variant="outline" size="sm" onClick={() => { setFrom(""); setTo(""); }}>Reset</Button>
            </div>
          </div>

          <div className="space-y-2">
            {slips.map((s) => (
              <div key={s.period} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
                <div>
                  <div className="text-sm font-medium">{s.period}</div>
                  <div className="text-xs text-muted-foreground">
                    Gross {inr(s.gross)} · Deductions {inr(s.deductions)}
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <span className="text-sm font-semibold">{inr(s.net)}</span>
                  <Badge variant="outline" className={s.status === "Paid"
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{s.status}</Badge>
                  <Button size="sm" variant="outline" onClick={() => {
                    const ok = exportPayslipPdf({
                      employee: { name: me.name, id: me.id, role: me.role, dept: me.dept, branch: me.branch },
                      statutory: [
                        { label: "PAN", value: pay.statutory.pan },
                        { label: "UAN", value: pay.statutory.uan },
                        { label: "Bank", value: `${pay.bank.bankName} · ${pay.bank.accountNo}` },
                      ],
                      period: s.period,
                      earnings: pay.earnings,
                      deductions: pay.deductions,
                      net: s.net,
                      status: s.status,
                    });
                    toast[ok ? "success" : "error"](ok ? `Payslip for ${s.period} ready — save as PDF` : "Allow pop-ups to download the payslip");
                  }}>
                    <Download className="h-4 w-4" /> Payslip
                  </Button>
                </div>
              </div>
            ))}
            {slips.length === 0 && <p className="text-sm text-muted-foreground">No payslips in this date range.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
