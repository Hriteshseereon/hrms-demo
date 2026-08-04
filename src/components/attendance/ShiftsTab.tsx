import { useState } from "react";
import { useSharedList } from "@/lib/shared-list";
import { Plus, Clock, Coffee } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { OFFICES } from "@/lib/hr-data";
import { SHIFTS, type Shift } from "@/lib/attendance-data";

export function ShiftsTab() {
  const [rows, setRows] = useSharedList<Shift>("shifts", SHIFTS);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="text-sm text-muted-foreground">
            {rows.length} shifts configured · {rows.filter((s) => s.breakEnabled).length} with scheduled breaks
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> New Shift
              </Button>
            </DialogTrigger>
            <NewShiftDialog
              onSubmit={(s) => { setRows((r) => [s, ...r]); setOpen(false); toast.success(`Shift "${s.name}" created`); }}
            />
          </Dialog>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((s) => (
          <Card key={s.id} className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.id} · {s.office}</div>
                </div>
                <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                  {s.employees} staff
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-primary" />
                <span className="font-medium">{s.start} — {s.end}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Coffee className="h-4 w-4" />
                {s.breakEnabled ? `Break ${s.breakStart} — ${s.breakEnd}` : "No scheduled break"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function NewShiftDialog({ onSubmit }: { onSubmit: (s: Shift) => void }) {
  const [name, setName] = useState("");
  const [office, setOffice] = useState("");
  const [start, setStart] = useState("09:30");
  const [end, setEnd] = useState("18:30");
  const [breakEnabled, setBreakEnabled] = useState(true);
  const [breakStart, setBreakStart] = useState("13:00");
  const [breakEnd, setBreakEnd] = useState("13:45");

  const valid = name.trim() && office && start && end && (!breakEnabled || (breakStart && breakEnd));

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Create Shift</DialogTitle>
        <DialogDescription>Define shift timings and an optional break window.</DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Shift name *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Evening Shift" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Office *</Label>
          <Select value={office} onValueChange={setOffice}>
            <SelectTrigger><SelectValue placeholder="Select office" /></SelectTrigger>
            <SelectContent>{OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Start time *</Label>
            <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">End time *</Label>
            <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>

        <div className="rounded-lg border border-border p-3 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Break time</div>
              <div className="text-xs text-muted-foreground">Add a break window in between the shift</div>
            </div>
            <Switch checked={breakEnabled} onCheckedChange={setBreakEnabled} />
          </div>
          {breakEnabled && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Break start</Label>
                <Input type="time" value={breakStart} onChange={(e) => setBreakStart(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Break end</Label>
                <Input type="time" value={breakEnd} onChange={(e) => setBreakEnd(e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white shadow-premium"
          onClick={() =>
            onSubmit({
              id: `SHF-${String(Math.floor(Math.random() * 90) + 10)}`,
              name: name.trim(), office, start, end,
              breakEnabled, breakStart: breakEnabled ? breakStart : "", breakEnd: breakEnabled ? breakEnd : "",
              employees: 0,
            })
          }
        >
          Create Shift
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
