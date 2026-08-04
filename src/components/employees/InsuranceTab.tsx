import { useState } from "react";
import { Plus, ShieldPlus, FileDown } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { EMPLOYEES } from "@/lib/employee-directory";
import { inr } from "@/lib/store";
import { exportReportPdf } from "@/lib/export-utils";
import {
  insuranceStore, insuranceTypeStore, insuranceCategoryStore, addInsurance, insuranceDeductionFor,
  INSURERS, type InsuranceAssignment,
} from "@/lib/claims-data";

const RELATIONS = ["Spouse", "Parent", "Child", "Sibling", "Other"];

function F({ label, required, children, full }: { label: string; required?: boolean; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <Label className="text-xs text-muted-foreground">{label} {required && <span className="text-destructive">*</span>}</Label>
      {children}
    </div>
  );
}

export function InsuranceTab() {
  const rows = insuranceStore.use();
  const types = insuranceTypeStore.use();
  const categories = insuranceCategoryStore.use();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<InsuranceAssignment | null>(null);

  const [empId, setEmpId] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [contact, setContact] = useState("");
  const [insurer, setInsurer] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [tpa, setTpa] = useState("");
  const [insurerContact, setInsurerContact] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [roomRentLimit, setRoomRentLimit] = useState("");
  const [copay, setCopay] = useState("");
  const [nominee, setNominee] = useState("");
  const [nomineeRelation, setNomineeRelation] = useState("");
  const [dependents, setDependents] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");
  const [premium, setPremium] = useState("");
  const [deduction, setDeduction] = useState("");
  const [documents, setDocuments] = useState<string[]>([]);
  const [remarks, setRemarks] = useState("");

  const emp = EMPLOYEES.find((e) => e.id === empId);
  const valid = !!(empId && insurer && policyNumber && type && amount && validFrom && validTo);

  function reset() {
    setEmpId(""); setDateOfBirth(""); setContact(""); setInsurer(""); setPolicyNumber(""); setTpa("");
    setInsurerContact(""); setType(""); setCategory(""); setAmount(""); setRoomRentLimit(""); setCopay("");
    setNominee(""); setNomineeRelation(""); setDependents(""); setValidFrom(""); setValidTo("");
    setPremium(""); setDeduction(""); setDocuments([]); setRemarks("");
  }

  function submit() {
    if (!emp) return;
    addInsurance({
      empId, employee: emp.name, department: emp.dept, designation: emp.role, branch: emp.branch,
      dateOfBirth, contact: contact || emp.phone,
      insurer, policyNumber, tpa, insurerContact,
      type, category: category || "Employee Only", amount: Number(amount),
      roomRentLimit, copay, nominee, nomineeRelation, dependents,
      validFrom, validTo, premium: Number(premium || 0), deduction: Number(deduction || 0),
      documents, remarks,
    });
    toast.success(`Insurance assigned to ${emp.name} — ${inr(Number(deduction || 0))}/month added to payroll deductions`);
    setOpen(false); reset();
  }

  function exportPolicies() {
    exportReportPdf({
      title: "Employee Insurance Register",
      subtitle: `${rows.length} policies`,
      summary: [
        { label: "Policies", value: String(rows.length) },
        { label: "Total cover", value: inr(rows.reduce((s, r) => s + r.amount, 0)) },
        { label: "Monthly deduction", value: inr(rows.reduce((s, r) => s + r.deduction, 0)) },
      ],
      columns: ["Policy", "Employee", "Insurer", "Policy no.", "Type", "Category", "Cover", "Validity", "Deduction", "Status"],
      rows: rows.map((r) => [r.id, `${r.employee} (${r.empId})`, r.insurer, r.policyNumber, r.type, r.category,
        inr(r.amount), `${r.validFrom} → ${r.validTo}`, inr(r.deduction), r.status]),
    });
  }

  return (
    <Card className="shadow-card"><CardContent className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><ShieldPlus className="h-5 w-5" /></div>
          <div>
            <div className="font-semibold">Employee Insurance</div>
            <div className="text-xs text-muted-foreground">Employee, insurer and cover details — the monthly premium flows into payroll deductions</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={exportPolicies}><FileDown className="h-4 w-4" /> Export PDF</Button>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Assign Insurance</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Assign insurance</DialogTitle>
                <DialogDescription>Capture the employee, the insurer and the full cover details. Types and categories come from Master Data.</DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Employee details</div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <F label="Employee" required full>
                      <Select value={empId} onValueChange={(v) => {
                        setEmpId(v);
                        const e = EMPLOYEES.find((x) => x.id === v);
                        if (e) setContact(e.phone);
                      }}>
                        <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                        <SelectContent>
                          {EMPLOYEES.map((e) => <SelectItem key={e.id} value={e.id}>{e.name} · {e.id}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </F>
                    <F label="Department"><Input value={emp?.dept ?? ""} readOnly placeholder="Auto-filled" /></F>
                    <F label="Designation"><Input value={emp?.role ?? ""} readOnly placeholder="Auto-filled" /></F>
                    <F label="Branch"><Input value={emp?.branch ?? ""} readOnly placeholder="Auto-filled" /></F>
                    <F label="Contact number"><Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+91 …" /></F>
                    <F label="Date of birth"><Input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} /></F>
                  </div>
                </div>

                <Separator />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Insurer details</div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <F label="Insurer" required>
                      <Select value={insurer} onValueChange={setInsurer}>
                        <SelectTrigger><SelectValue placeholder="Select insurer" /></SelectTrigger>
                        <SelectContent>{INSURERS.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                      </Select>
                    </F>
                    <F label="Policy number" required>
                      <Input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} placeholder="GHI/2026/AVN/0142" />
                    </F>
                    <F label="TPA / administrator"><Input value={tpa} onChange={(e) => setTpa(e.target.value)} placeholder="Medi Assist" /></F>
                    <F label="Insurer helpline"><Input value={insurerContact} onChange={(e) => setInsurerContact(e.target.value)} placeholder="1800 …" /></F>
                  </div>
                </div>

                <Separator />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Insurance cover</div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <F label="Insurance type" required>
                      <Select value={type} onValueChange={setType}>
                        <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                        <SelectContent>{types.map((t) => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </F>
                    <F label="Category">
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                        <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </F>
                    <F label="Sum insured (cover)" required>
                      <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="800000" />
                    </F>
                    <F label="Annual premium"><Input type="number" value={premium} onChange={(e) => setPremium(e.target.value)} placeholder="21400" /></F>
                    <F label="Room rent limit"><Input value={roomRentLimit} onChange={(e) => setRoomRentLimit(e.target.value)} placeholder="1% of sum insured / day" /></F>
                    <F label="Co-pay"><Input value={copay} onChange={(e) => setCopay(e.target.value)} placeholder="Nil / 10%" /></F>
                    <F label="Nominee"><Input value={nominee} onChange={(e) => setNominee(e.target.value)} placeholder="Full name" /></F>
                    <F label="Nominee relation">
                      <Select value={nomineeRelation} onValueChange={setNomineeRelation}>
                        <SelectTrigger><SelectValue placeholder="Select relation" /></SelectTrigger>
                        <SelectContent>{RELATIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                      </Select>
                    </F>
                    <F label="Dependents covered" full>
                      <Input value={dependents} onChange={(e) => setDependents(e.target.value)} placeholder="Spouse, 2 children, parents" />
                    </F>
                    <F label="Valid from" required><Input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} /></F>
                    <F label="Valid to" required><Input type="date" value={validTo} onChange={(e) => setValidTo(e.target.value)} /></F>
                    <F label="Monthly payroll deduction" full>
                      <Input type="number" value={deduction} onChange={(e) => setDeduction(e.target.value)} placeholder="1250" />
                    </F>
                  </div>
                </div>

                <Separator />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Documents & notes</div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <F label="Upload documents (policy schedule, e-card, endorsements)" full>
                      <Input type="file" multiple onChange={(e) =>
                        setDocuments(Array.from(e.target.files ?? []).map((f) => f.name))} />
                      {documents.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {documents.map((d) => <Badge key={d} variant="outline" className="border-border text-muted-foreground">{d}</Badge>)}
                        </div>
                      )}
                    </F>
                    <F label="Remarks" full><Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} /></F>
                  </div>
                </div>

                {empId && (
                  <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                    Existing insurance deductions for this employee:{" "}
                    <span className="font-semibold">{inr(insuranceDeductionFor(rows, empId))}</span> / month
                    {deduction && <> · after this policy: <span className="font-semibold">{inr(insuranceDeductionFor(rows, empId) + Number(deduction || 0))}</span> / month</>}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={!valid} className="bg-gradient-emerald text-white" onClick={submit}>Assign</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3 text-left">Policy</th><th className="p-3 text-left">Employee</th>
              <th className="p-3 text-left">Insurer</th>
              <th className="p-3 text-left">Type</th><th className="p-3 text-left">Category</th>
              <th className="p-3 text-right">Cover</th><th className="p-3 text-left">Validity</th>
              <th className="p-3 text-right">Payroll deduction</th><th className="p-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => setDetail(r)}>
                <td className="p-3 font-mono text-xs text-muted-foreground">{r.id}</td>
                <td className="p-3 font-medium">{r.employee}<div className="text-xs font-normal text-muted-foreground">{r.empId} · {r.department}</div></td>
                <td className="p-3 text-muted-foreground">{r.insurer}<div className="text-xs">{r.policyNumber}</div></td>
                <td className="p-3 text-muted-foreground">{r.type}</td>
                <td className="p-3 text-muted-foreground">{r.category}</td>
                <td className="p-3 text-right">{inr(r.amount)}</td>
                <td className="p-3 text-muted-foreground">{r.validFrom} → {r.validTo}</td>
                <td className="p-3 text-right font-semibold">{inr(r.deduction)}</td>
                <td className="p-3"><Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{r.status}</Badge></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={9} className="p-10 text-center text-muted-foreground">No insurance assigned yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{detail?.type} — {detail?.employee}</DialogTitle>
            <DialogDescription>{detail?.insurer} · Policy {detail?.policyNumber}</DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              {[
                ["Employee", `${detail.employee} (${detail.empId})`], ["Department", detail.department],
                ["Designation", detail.designation], ["Branch", detail.branch],
                ["Contact", detail.contact], ["Date of birth", detail.dateOfBirth],
                ["Insurer", detail.insurer], ["Policy number", detail.policyNumber],
                ["TPA", detail.tpa], ["Helpline", detail.insurerContact],
                ["Category", detail.category], ["Sum insured", inr(detail.amount)],
                ["Annual premium", inr(detail.premium)], ["Monthly deduction", inr(detail.deduction)],
                ["Room rent limit", detail.roomRentLimit], ["Co-pay", detail.copay],
                ["Nominee", `${detail.nominee || "—"} ${detail.nomineeRelation ? `(${detail.nomineeRelation})` : ""}`],
                ["Dependents", detail.dependents], ["Validity", `${detail.validFrom} → ${detail.validTo}`],
                ["Documents", detail.documents.join(", ") || "—"], ["Remarks", detail.remarks],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-lg border border-border bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">{k}</div>
                  <div className="font-medium">{(v as string) || "—"}</div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </CardContent></Card>
  );
}
