import { createFileRoute } from "@tanstack/react-router";
import { useSharedList } from "@/lib/shared-list";
import { useState } from "react";
import { CalendarDays, Plus, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { HOLIDAYS, HOLIDAY_TYPES, type Holiday } from "@/lib/leave-data";
import { HolidayCalendar } from "@/components/holidays/HolidayCalendar";


export const Route = createFileRoute("/org/holidays")({
  head: () => ({
    meta: [
      { title: "Holiday Calendar — SeerHR" },
      { name: "description", content: "Create and manage the organization's holiday calendar with paid and unpaid holidays." },
      { property: "og:title", content: "Holiday Calendar — SeerHR" },
      { property: "og:description", content: "Create and manage the organization's holiday calendar with paid and unpaid holidays." },
    ],
  }),
  component: HolidaysPage,
});

function HolidaysPage() {
  const [rows, setRows] = useSharedList<Holiday>("holidays", HOLIDAYS);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = rows.filter((h) => h.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-primary" /> Holiday Calendar
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Regional, national and optional holidays with paid/unpaid classification.
        </p>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search holidays…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="ml-auto bg-gradient-emerald text-white shadow-premium">
                <Plus className="h-4 w-4" /> Add Holiday
              </Button>
            </DialogTrigger>
            <NewHolidayDialog
              onSubmit={(h) => { setRows((r) => [h, ...r]); setOpen(false); toast.success(`"${h.name}" added to the calendar`); }}
            />
          </Dialog>
        </CardContent>
      </Card>

      <HolidayCalendar holidays={filtered} />

      <Card className="shadow-card overflow-hidden">

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Reference</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Date Range</th>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((h) => (
                <tr key={h.id} className="hover:bg-muted/30 transition align-top">
                  <td className="p-3 font-medium">{h.id}</td>
                  <td className="p-3 font-semibold">{h.name}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {h.from === h.to ? h.from : `${h.from} → ${h.to}`}
                  </td>
                  <td className="p-3">{h.type}</td>
                  <td className="p-3 text-muted-foreground max-w-[360px]">{h.description}</td>
                  <td className="p-3">
                    <Badge variant="outline" className={h.paid
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-muted text-muted-foreground"}>
                      {h.paid ? "Paid" : "Unpaid"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function NewHolidayDialog({ onSubmit }: { onSubmit: (h: Holiday) => void }) {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [paid, setPaid] = useState(true);

  const valid = name.trim() && from && to && type;

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Add Holiday</DialogTitle>
        <DialogDescription>Create an entry in the organization holiday calendar.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Name *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Republic Day" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">From *</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">To *</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Type *</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue placeholder="Select holiday type" /></SelectTrigger>
            <SelectContent>{HOLIDAY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Description</Label>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Applicable offices, notes…" />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <div className="text-sm font-medium">Paid holiday</div>
            <div className="text-xs text-muted-foreground">Turn off for unpaid or optional holidays</div>
          </div>
          <Switch checked={paid} onCheckedChange={setPaid} />
        </div>
      </div>
      <DialogFooter>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white shadow-premium"
          onClick={() => onSubmit({
            id: `HOL-${String(Math.floor(Math.random() * 90) + 10)}`,
            name: name.trim(), from, to, type, description: description.trim(), paid,
          })}
        >
          Add Holiday
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
