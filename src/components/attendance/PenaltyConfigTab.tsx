import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, ShieldAlert, Gift, SplitSquareHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { OFFICES } from "@/lib/hr-data";
import {
  PENALTY_RULES, OVERTIME_RULES, HALF_DAY_POLICY,
  type PenaltyRule, type OvertimeRule,
} from "@/lib/attendance-data";

const TRIGGERS: PenaltyRule["trigger"][] = ["Short Hours", "Late Arrival", "Half Day", "Absent", "Early Exit"];
const DEDUCTIONS: PenaltyRule["deductionType"][] = ["Fixed Amount", "% of Daily Wage", "Leave Deduction"];
const REWARDS: OvertimeRule["rewardType"][] = ["Multiplier of Hourly Rate", "Fixed Amount / hr", "Comp Off"];

export function PenaltyConfigTab() {
  const [penalties, setPenalties] = useSharedList<PenaltyRule>("penalty-rules", PENALTY_RULES);
  const [overtime, setOvertime] = useSharedList<OvertimeRule>("overtime-rules", OVERTIME_RULES);
  const [policy, setPolicy] = useState(HALF_DAY_POLICY);
  const [openP, setOpenP] = useState(false);
  const [openO, setOpenO] = useState(false);

  const [pf, setPf] = useState<Record<string, string>>({});
  const [of_, setOf] = useState<Record<string, string>>({});

  function addPenalty() {
    setPenalties((prev) => [{
      id: `PEN-${String(prev.length + 1).padStart(2, "0")}`,
      name: pf.name ?? "", trigger: (pf.trigger as PenaltyRule["trigger"]) ?? "Short Hours",
      threshold: pf.threshold ?? "", deductionType: (pf.deductionType as PenaltyRule["deductionType"]) ?? "Fixed Amount",
      deductionValue: pf.deductionValue ?? "", graceCount: Number(pf.graceCount ?? 0),
      appliesTo: pf.appliesTo ?? "All offices", active: true,
    }, ...prev]);
    setPf({}); setOpenP(false); toast.success("Penalty rule created");
  }

  function addOvertime() {
    setOvertime((prev) => [{
      id: `OTR-${String(prev.length + 1).padStart(2, "0")}`,
      name: of_.name ?? "", appliesAfter: of_.appliesAfter ?? "",
      rewardType: (of_.rewardType as OvertimeRule["rewardType"]) ?? "Multiplier of Hourly Rate",
      rewardValue: of_.rewardValue ?? "", requiresApproval: of_.requiresApproval !== "no",
      monthlyCap: of_.monthlyCap ?? "No cap", active: true,
    }, ...prev]);
    setOf({}); setOpenO(false); toast.success("Overtime rule created");
  }

  return (
    <div className="space-y-6">
      {/* Half day policy */}
      <Card className="shadow-card">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><SplitSquareHorizontal className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold">Half-Day & Work Hour Policy</div>
              <div className="text-xs text-muted-foreground">Defines when a day is treated as full, half or absent.</div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Minimum hours for a full day</Label>
              <Input type="number" step="0.25" value={policy.minHoursFullDay}
                onChange={(e) => setPolicy({ ...policy, minHoursFullDay: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Minimum hours for a half day</Label>
              <Input type="number" step="0.25" value={policy.minHoursHalfDay}
                onChange={(e) => setPolicy({ ...policy, minHoursHalfDay: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Max half-days per month</Label>
              <Input type="number" value={policy.maxPerMonth}
                onChange={(e) => setPolicy({ ...policy, maxPerMonth: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>First-half window</Label>
              <Input value={policy.firstHalfWindow} onChange={(e) => setPolicy({ ...policy, firstHalfWindow: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Second-half window</Label>
              <Input value={policy.secondHalfWindow} onChange={(e) => setPolicy({ ...policy, secondHalfWindow: e.target.value })} />
            </div>
            <div className="flex items-end gap-3 pb-1">
              <Switch checked={policy.countsAgainstLeave}
                onCheckedChange={(v) => setPolicy({ ...policy, countsAgainstLeave: v })} id="cal" />
              <Label htmlFor="cal" className="mb-0">Deduct half-day from leave balance</Label>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button className="bg-gradient-emerald text-white" onClick={() => toast.success("Work hour policy saved")}>Save Policy</Button>
          </div>
        </CardContent>
      </Card>

      {/* Penalty rules */}
      <Card className="shadow-card">
        <CardContent className="p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-destructive/10 text-destructive"><ShieldAlert className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">Penalty Configuration</div>
                <div className="text-xs text-muted-foreground">Deductions applied when work hours or timings are not met.</div>
              </div>
            </div>
            <Dialog open={openP} onOpenChange={setOpenP}>
              <DialogTrigger asChild><Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> New Penalty Rule</Button></DialogTrigger>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>New penalty rule</DialogTitle>
                  <DialogDescription>Configure the trigger and the deduction that follows.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Rule name</Label>
                    <Input value={pf.name ?? ""} onChange={(e) => setPf({ ...pf, name: e.target.value })} placeholder="Short work hours deduction" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Trigger</Label>
                    <Select value={pf.trigger} onValueChange={(v) => setPf({ ...pf, trigger: v })}>
                      <SelectTrigger><SelectValue placeholder="Select trigger" /></SelectTrigger>
                      <SelectContent>{TRIGGERS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Threshold</Label>
                    <Input value={pf.threshold ?? ""} onChange={(e) => setPf({ ...pf, threshold: e.target.value })} placeholder="< 7.5 hrs / day" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Deduction type</Label>
                    <Select value={pf.deductionType} onValueChange={(v) => setPf({ ...pf, deductionType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>{DEDUCTIONS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Deduction value</Label>
                    <Input value={pf.deductionValue ?? ""} onChange={(e) => setPf({ ...pf, deductionValue: e.target.value })} placeholder="25% or ₹ 250" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Grace count / month</Label>
                    <Input type="number" value={pf.graceCount ?? ""} onChange={(e) => setPf({ ...pf, graceCount: e.target.value })} placeholder="2" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Applies to</Label>
                    <Select value={pf.appliesTo} onValueChange={(v) => setPf({ ...pf, appliesTo: v })}>
                      <SelectTrigger><SelectValue placeholder="All offices" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All offices">All offices</SelectItem>
                        {OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenP(false)}>Cancel</Button>
                  <Button className="bg-gradient-emerald text-white" disabled={!pf.name} onClick={addPenalty}>Create Rule</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Rule</th><th className="p-3 text-left">Trigger</th>
                  <th className="p-3 text-left">Threshold</th><th className="p-3 text-left">Deduction</th>
                  <th className="p-3 text-left">Grace</th><th className="p-3 text-left">Applies To</th>
                  <th className="p-3 text-left">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {penalties.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition">
                    <td className="p-3"><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.id}</div></td>
                    <td className="p-3"><Badge variant="outline">{r.trigger}</Badge></td>
                    <td className="p-3 text-muted-foreground">{r.threshold}</td>
                    <td className="p-3"><span className="font-semibold text-destructive">{r.deductionValue}</span> <span className="text-xs text-muted-foreground">· {r.deductionType}</span></td>
                    <td className="p-3">{r.graceCount}</td>
                    <td className="p-3 text-muted-foreground">{r.appliesTo}</td>
                    <td className="p-3">
                      <Switch checked={r.active} onCheckedChange={(v) => setPenalties((p) => p.map((x) => x.id === r.id ? { ...x, active: v } : x))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Overtime rules */}
      <Card className="shadow-card">
        <CardContent className="p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gold/20 text-[oklch(0.35_0.08_85)]"><Gift className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">Overtime Rewards</div>
                <div className="text-xs text-muted-foreground">How extra hours are compensated back to employees.</div>
              </div>
            </div>
            <Dialog open={openO} onOpenChange={setOpenO}>
              <DialogTrigger asChild><Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> New Overtime Rule</Button></DialogTrigger>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>New overtime rule</DialogTitle>
                  <DialogDescription>Define when overtime kicks in and how it is rewarded.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Rule name</Label>
                    <Input value={of_.name ?? ""} onChange={(e) => setOf({ ...of_, name: e.target.value })} placeholder="Weekday overtime" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Applies after</Label>
                    <Input value={of_.appliesAfter ?? ""} onChange={(e) => setOf({ ...of_, appliesAfter: e.target.value })} placeholder="> 8.5 hrs / day" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Reward type</Label>
                    <Select value={of_.rewardType} onValueChange={(v) => setOf({ ...of_, rewardType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>{REWARDS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Reward value</Label>
                    <Input value={of_.rewardValue ?? ""} onChange={(e) => setOf({ ...of_, rewardValue: e.target.value })} placeholder="1.5× or ₹ 180" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Monthly cap</Label>
                    <Input value={of_.monthlyCap ?? ""} onChange={(e) => setOf({ ...of_, monthlyCap: e.target.value })} placeholder="30 hrs" />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Requires manager approval</Label>
                    <Select value={of_.requiresApproval ?? "yes"} onValueChange={(v) => setOf({ ...of_, requiresApproval: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpenO(false)}>Cancel</Button>
                  <Button className="bg-gradient-emerald text-white" disabled={!of_.name} onClick={addOvertime}>Create Rule</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Rule</th><th className="p-3 text-left">Applies After</th>
                  <th className="p-3 text-left">Reward</th><th className="p-3 text-left">Approval</th>
                  <th className="p-3 text-left">Monthly Cap</th><th className="p-3 text-left">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {overtime.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition">
                    <td className="p-3"><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.id}</div></td>
                    <td className="p-3 text-muted-foreground">{r.appliesAfter}</td>
                    <td className="p-3"><span className="font-semibold text-primary">{r.rewardValue}</span> <span className="text-xs text-muted-foreground">· {r.rewardType}</span></td>
                    <td className="p-3">{r.requiresApproval ? "Required" : "Automatic"}</td>
                    <td className="p-3">{r.monthlyCap}</td>
                    <td className="p-3">
                      <Switch checked={r.active} onCheckedChange={(v) => setOvertime((p) => p.map((x) => x.id === r.id ? { ...x, active: v } : x))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
