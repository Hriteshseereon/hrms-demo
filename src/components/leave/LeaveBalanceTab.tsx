import { useMemo, useState } from "react";
import { Search, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { LEAVE_BALANCES } from "@/lib/leave-data";

const TYPES = ["Casual Leave", "Sick Leave", "Earned Leave"];

export function LeaveBalanceTab() {
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () => LEAVE_BALANCES.filter((b) =>
      b.employee.toLowerCase().includes(query.toLowerCase()) ||
      b.empId.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employee…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <div className="ml-auto text-xs text-muted-foreground flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5" /> Balances for calendar year 2026
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Employee</th>
                <th className="p-3 text-left">Office</th>
                {TYPES.map((t) => <th key={t} className="p-3 text-left">{t}</th>)}
                <th className="p-3 text-left">Total Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((b) => {
                const remaining = TYPES.reduce((s, t) => s + (b.balances[t].total - b.balances[t].used), 0);
                return (
                  <tr key={b.empId} className="hover:bg-muted/30 transition align-top">
                    <td className="p-3">
                      <div className="font-semibold">{b.employee}</div>
                      <div className="text-xs text-muted-foreground">{b.empId} · {b.designation}</div>
                    </td>
                    <td className="p-3 text-muted-foreground">{b.office}</td>
                    {TYPES.map((t) => {
                      const { used, total } = b.balances[t];
                      const left = total - used;
                      return (
                        <td key={t} className="p-3 min-w-[150px]">
                          <div className="text-xs font-medium mb-1">
                            {left} left <span className="text-muted-foreground">/ {total}</span>
                          </div>
                          <Progress value={(used / total) * 100} className="h-1.5" />
                          <div className="text-[11px] text-muted-foreground mt-1">{used} used</div>
                        </td>
                      );
                    })}
                    <td className="p-3 font-semibold text-primary">{remaining} days</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
