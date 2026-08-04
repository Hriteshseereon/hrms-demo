import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EMPLOYEE_OPTIONS, type Resignation } from "@/lib/hr-data";

/**
 * Shared resignation form.
 * - Org admin view: shows the employee selector.
 * - Employee portal view: pass `selfEmpId` to bind the form to the logged-in employee.
 */
export function ResignationFormDialog({
  selfEmpId,
  onSubmit,
}: {
  selfEmpId?: string;
  onSubmit: (r: Resignation) => void;
}) {
  const [emp, setEmp] = useState(selfEmpId ?? "");
  const [lastWorkingDay, setLastWorkingDay] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [document, setDocument] = useState("");

  const self = selfEmpId ? EMPLOYEE_OPTIONS.find((e) => e.id === selfEmpId) : undefined;
  const valid = emp && lastWorkingDay && reason.trim();

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>New Resignation</DialogTitle>
        <DialogDescription>
          {selfEmpId
            ? "Submit your resignation for HR review."
            : "Record a resignation on behalf of an employee."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-2">
        {selfEmpId ? (
          <div className="rounded-lg border border-border bg-muted/40 px-3 py-2">
            <div className="text-xs text-muted-foreground">Employee</div>
            <div className="text-sm font-semibold">{self?.name ?? selfEmpId} · {selfEmpId}</div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Employee name *</Label>
            <Select value={emp} onValueChange={setEmp}>
              <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {EMPLOYEE_OPTIONS.map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Last working date *</Label>
          <Input type="date" value={lastWorkingDay} onChange={(e) => setLastWorkingDay(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Reason *</Label>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Better opportunity" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Description</Label>
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Additional context, handover notes…" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Document</Label>
          <Input type="file" onChange={(e) => setDocument(e.target.files?.[0]?.name ?? "")} />
          {document && <p className="text-xs text-muted-foreground">{document}</p>}
        </div>
      </div>

      <DialogFooter>
        <Button
          disabled={!valid}
          className="bg-gradient-emerald text-white shadow-premium"
          onClick={() => {
            const e = EMPLOYEE_OPTIONS.find((x) => x.id === emp);
            onSubmit({
              id: `RSG-${Math.floor(Math.random() * 9000) + 1000}`,
              employee: e?.name ?? emp,
              empId: emp,
              designation: e?.designation ?? "—",
              office: e?.office ?? "—",
              appliedOn: new Date().toISOString().slice(0, 10),
              lastWorkingDay,
              reason: reason.trim(),
              description: description.trim() || undefined,
              document: document || undefined,
              status: "Pending",
            });
          }}
        >
          Submit Resignation
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
