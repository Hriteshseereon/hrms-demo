import { useState } from "react";
import { MapPinned, Plus, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { useSharedList } from "@/lib/shared-list";
import { GEOFENCE_RULES, type GeofenceRule } from "@/lib/master-data";
import { archiveRecord } from "@/lib/archive-data";
import { exportReportPdf } from "@/lib/export-utils";

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}

export function GeofencingTab() {
  const [rows, setRows] = useSharedList<GeofenceRule>("geofence-rules", GEOFENCE_RULES);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "", address: "", latitude: "", longitude: "", radius: "150",
    appliesTo: "All employees", enforced: true, allowOverrideWithReason: true,
  });

  const patch = (p: Partial<typeof form>) => setForm((f) => ({ ...f, ...p }));
  const valid = form.name.trim() && form.address.trim() && Number(form.radius) > 0;

  function submit() {
    setRows((p) => [
      {
        id: `GEO-${String(p.length + 1).padStart(2, "0")}`,
        name: form.name.trim(),
        address: form.address.trim(),
        latitude: form.latitude.trim() || "—",
        longitude: form.longitude.trim() || "—",
        radius: Number(form.radius),
        appliesTo: form.appliesTo,
        enforced: form.enforced,
        allowOverrideWithReason: form.allowOverrideWithReason,
        active: true,
      },
      ...p,
    ]);
    setOpen(false);
    toast.success(`Geofence "${form.name.trim()}" created — attendance is now bound to this location`);
    setForm({ name: "", address: "", latitude: "", longitude: "", radius: "150", appliesTo: "All employees", enforced: true, allowOverrideWithReason: true });
  }

  function remove(r: GeofenceRule) {
    archiveRecord({
      module: "Master Data",
      recordId: r.id,
      title: `Geofence — ${r.name}`,
      summary: `${r.address} · ${r.radius} m radius`,
      reason: "Geofence removed from Master Data",
      payload: r,
    });
    setRows((p) => p.filter((x) => x.id !== r.id));
    toast.success(`${r.name} archived — restore it from Archive & Retention`);
  }

  function downloadPdf() {
    const ok = exportReportPdf({
      title: "Geofencing Configuration",
      subtitle: "Attendance location fences — Seereon Consulting & IT Services",
      summary: [
        { label: "Fences", value: String(rows.length) },
        { label: "Enforced", value: String(rows.filter((r) => r.enforced).length) },
        { label: "Active", value: String(rows.filter((r) => r.active).length) },
      ],
      columns: ["ID", "Fence", "Address", "Latitude", "Longitude", "Radius (m)", "Applies to", "Enforced", "Override", "Status"],
      rows: rows.map((r) => [
        r.id, r.name, r.address, r.latitude, r.longitude, r.radius, r.appliesTo,
        r.enforced ? "Yes" : "No", r.allowOverrideWithReason ? "With reason" : "Blocked",
        r.active ? "Active" : "Inactive",
      ]),
    });
    toast[ok ? "success" : "error"](ok ? "Geofencing report ready — save as PDF" : "Allow pop-ups to download the report");
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><MapPinned className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">Geofencing</div>
            <div className="text-xs text-muted-foreground">
              Bind attendance marking to approved Seereon offices and client sites, with a radius per location
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={downloadPdf}><Download className="h-4 w-4" /> Download PDF</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Geofence</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Add a geofence</DialogTitle>
                <DialogDescription>Employees can punch attendance only when they are inside an enforced fence.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-2 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Location name" required>
                    <Input value={form.name} onChange={(e) => patch({ name: e.target.value })} placeholder="e.g. Seereon Hyderabad Office" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Address" required>
                    <Input value={form.address} onChange={(e) => patch({ address: e.target.value })} placeholder="Building, area, city, PIN" />
                  </Field>
                </div>
                <Field label="Latitude"><Input value={form.latitude} onChange={(e) => patch({ latitude: e.target.value })} placeholder="17.4400" /></Field>
                <Field label="Longitude"><Input value={form.longitude} onChange={(e) => patch({ longitude: e.target.value })} placeholder="78.3800" /></Field>
                <Field label="Radius (metres)" required>
                  <Input type="number" min={10} value={form.radius} onChange={(e) => patch({ radius: e.target.value })} />
                </Field>
                <Field label="Applies to"><Input value={form.appliesTo} onChange={(e) => patch({ appliesTo: e.target.value })} /></Field>
                <div className="sm:col-span-2 space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                    <div>
                      <div className="text-sm font-medium">Enforce fence</div>
                      <div className="text-xs text-muted-foreground">Block punches made outside the radius</div>
                    </div>
                    <Switch checked={form.enforced} onCheckedChange={(v) => patch({ enforced: v })} />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                    <div>
                      <div className="text-sm font-medium">Allow override with reason</div>
                      <div className="text-xs text-muted-foreground">Employee may punch outside, flagged for HR review</div>
                    </div>
                    <Switch checked={form.allowOverrideWithReason} onCheckedChange={(v) => patch({ allowOverrideWithReason: v })} />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Save geofence</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Location</th>
              <th className="p-3 text-left">Coordinates</th>
              <th className="p-3 text-right">Radius</th>
              <th className="p-3 text-left">Applies to</th>
              <th className="p-3 text-left">Enforced</th>
              <th className="p-3 text-left">Active</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30 align-top">
                <td className="p-3">
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{r.address}</div>
                  {r.allowOverrideWithReason && (
                    <Badge variant="outline" className="mt-1 border-gold/40 bg-gold/10 text-[oklch(0.35_0.08_85)]">Override with reason</Badge>
                  )}
                </td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.latitude}, {r.longitude}</td>
                <td className="p-3 text-right font-semibold">{r.radius ? `${r.radius} m` : "—"}</td>
                <td className="p-3 text-muted-foreground">{r.appliesTo}</td>
                <td className="p-3">
                  <Switch
                    checked={r.enforced}
                    onCheckedChange={(v) => {
                      setRows((p) => p.map((x) => (x.id === r.id ? { ...x, enforced: v } : x)));
                      toast.success(`${r.name} — enforcement ${v ? "enabled" : "disabled"}`);
                    }}
                  />
                </td>
                <td className="p-3">
                  <Switch
                    checked={r.active}
                    onCheckedChange={(v) => {
                      setRows((p) => p.map((x) => (x.id === r.id ? { ...x, active: v } : x)));
                      toast.success(`${r.name} is now ${v ? "active" : "inactive"}`);
                    }}
                  />
                </td>
                <td className="p-3 text-right">
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`Delete ${r.name}`} onClick={() => remove(r)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">No geofences configured.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </CardContent></Card>
  );
}
