import { useMemo, useState } from "react";
import { Download, Lock, Send, Save, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import type { Employee } from "@/lib/employee-directory";
import {
  DECLARATION_COMPONENTS, REPORT_FYS, buildItStatement, declarationTotal, getDeclaration, money,
  saveDeclaration, useDeclarations, withAddedField, withRemovedField,
  type Declaration, type DeclarationStatus,
} from "@/lib/payroll-reports";
import { exportMatrixPdf } from "@/lib/export-utils";

const statusTone = (s: DeclarationStatus) =>
  s === "Locked"
    ? "border-destructive/30 bg-destructive/10 text-destructive"
    : s === "Submitted"
      ? "border-primary/30 bg-primary/10 text-primary"
      : "border-gold/40 bg-gold/15 text-[oklch(0.35_0.08_85)]";

/** Sections A → R, accordion style. */
export function ItStatement({ emp }: { emp: Employee }) {
  const [fy, setFy] = useState<string>(REPORT_FYS[0]);
  const sections = useMemo(() => buildItStatement(emp.id, fy), [emp.id, fy]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={fy} onValueChange={setFy}>
          <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
          <SelectContent>{REPORT_FYS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
        </Select>
        <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
          {emp.name} · {emp.id}
        </Badge>
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => {
          const ok = exportMatrixPdf({
            title: "Income Tax Statement",
            subtitle: `${fy} · ${emp.name} (${emp.id})`,
            details: [
              { label: "Employee", value: `${emp.name} (${emp.id})` },
              { label: "Designation", value: emp.role },
              { label: "Department", value: emp.dept },
              { label: "Financial Year", value: fy },
            ],
            columns: ["Amount (₹)"],
            groups: sections.map((s) => ({
              rows: [
                { label: `${s.code}. ${s.label}`, values: [money(s.value)], strong: true },
                ...(s.children ?? []).map((c) => ({ label: `    ${c.label}`, values: [money(c.value)] })),
              ],
            })),
          });
          toast[ok ? "success" : "error"](ok ? `IT statement for ${fy} ready — save as PDF` : "Allow pop-ups to download the statement");
        }}>
          <Download className="h-4 w-4" /> Download statement
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-3 sm:p-5">
          <Accordion type="multiple" className="w-full">
            {sections.map((s) => (
              <AccordionItem key={s.code} value={s.code}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex w-full items-center gap-3 pr-3 text-left">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                      {s.code}
                    </span>
                    <span className="flex-1 text-sm font-medium">{s.label}</span>
                    <span className="text-sm font-semibold tabular-nums">₹ {money(s.value)}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {s.children?.length ? (
                    <div className="rounded-lg border border-border">
                      {s.children.map((c) => (
                        <div key={c.label} className="flex justify-between border-b border-border/60 px-3 py-2 text-sm last:border-0">
                          <span className="text-muted-foreground">{c.label}</span>
                          <span className="font-medium tabular-nums">₹ {money(c.value)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="px-1 text-sm text-muted-foreground">
                      {s.computed ? "Computed from the sections above." : "No components recorded for this section."}
                    </p>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

/** Form 12BB declaration — editable when not locked. */
export function ItDeclaration({ emp, readOnly = false }: { emp: Employee; readOnly?: boolean }) {
  useDeclarations();
  const [fy, setFy] = useState<string>(REPORT_FYS[0]);
  const stored = getDeclaration(emp.id, fy);
  const [draft, setDraft] = useState<Declaration>(stored);

  // Re-sync when employee or FY changes.
  const key = `${emp.id}|${fy}`;
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) { setLastKey(key); setDraft(getDeclaration(emp.id, fy)); }

  const locked = readOnly || draft.status === "Locked";
  const total = declarationTotal(draft.sections);
  const declaredRows = draft.sections.flatMap((s) =>
    s.fields
      .filter((f) => (Number(f.amount) || 0) > 0)
      .map((f) => ({ section: s.title, key: f.key, label: f.label, amount: Number(f.amount) || 0 })),
  );

  const sectionTitles = draft.sections.map((s) => s.title);
  const [addSection, setAddSection] = useState(sectionTitles[3] ?? sectionTitles[0]);
  const [addComponent, setAddComponent] = useState("__custom");
  const [customLabel, setCustomLabel] = useState("");
  const [basis, setBasis] = useState<"Annual" | "Monthly">("Annual");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const catalogue = DECLARATION_COMPONENTS.filter((c) => c.section === addSection);

  const addField = () => {
    const label = addComponent === "__custom" ? customLabel.trim() : addComponent;
    const value = Number(amount) || 0;
    if (!label) return toast.error("Give the component a name");
    if (value <= 0) return toast.error("Enter an amount greater than zero");
    const annual = basis === "Monthly" ? value * 12 : value;
    setDraft((d) => withAddedField(d, addSection, label, annual, note.trim() || undefined));
    setCustomLabel(""); setAmount(""); setNote("");
    toast.success(`${label} added — ₹ ${money(annual)} declared for ${fy}`);
  };

  const setFieldAmount = (sectionIdx: number, fieldIdx: number, value: string) =>
    setDraft((d) => {
      const sections = d.sections.map((s, i) =>
        i !== sectionIdx ? s : { ...s, fields: s.fields.map((f, j) => (j === fieldIdx ? { ...f, amount: Number(value) || 0 } : f)) },
      );
      return { ...d, sections };
    });

  const persist = (status: DeclarationStatus) => {
    const saved = saveDeclaration(draft, status);
    setDraft(saved);
    toast.success(status === "Submitted" ? `Declaration submitted for ${fy}` : `Draft saved for ${fy}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={fy} onValueChange={setFy}>
          <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
          <SelectContent>{REPORT_FYS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={draft.regime} onValueChange={(v) => setDraft((d) => ({ ...d, regime: v as Declaration["regime"] }))} disabled={locked}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Old Regime">Old Regime</SelectItem>
            <SelectItem value="New Regime">New Regime</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline" className={statusTone(draft.status)}>
          {draft.status === "Locked" && <Lock className="mr-1 h-3 w-3" />}
          {draft.status.toUpperCase()}
        </Badge>
        <span className="text-xs text-muted-foreground">Last updated {draft.updatedOn}</span>
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => {
          const ok = exportMatrixPdf({
            title: "Form 12BB — Details of claims and evidence thereof",
            subtitle: `${fy} · ${draft.regime} · ${draft.status}`,
            details: [
              { label: "Name of the employee", value: `${emp.name} (${emp.id})` },
              { label: "Designation", value: emp.role },
              { label: "Financial Year", value: fy },
              { label: "Tax regime", value: draft.regime },
              { label: "Total declared", value: `₹ ${money(total)}` },
            ],
            columns: ["Amount (₹)"],
            groups: draft.sections.map((s) => ({
              name: s.title,
              rows: [
                ...s.fields.map((f) => ({ label: f.label, values: [money(f.amount)] })),
                {
                  label: "Sub total",
                  strong: true,
                  values: [money(s.fields.reduce((t, f) => t + (Number(f.amount) || 0), 0))],
                },
              ],
            })),
            note: "Declared by the employee under Rule 26C of the Income-tax Rules, 1962. Supporting evidence to be produced on demand.",
          });
          toast[ok ? "success" : "error"](ok ? `Form 12BB for ${fy} ready — save as PDF` : "Allow pop-ups to download Form 12BB");
        }}>
          <FileSpreadsheet className="h-4 w-4" /> Download Form 12BB
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
          <span className="text-muted-foreground">Employee</span>
          <span className="font-medium">{emp.name} ({emp.id})</span>
          <span className="text-muted-foreground">Total declared</span>
          <span className="font-semibold">₹ {money(total)}</span>
        </div>
      </div>

      {!locked && (
        <Card className="shadow-card border-primary/30">
          <CardContent className="p-5 space-y-4">
            <div>
              <h3 className="font-semibold flex items-center gap-2"><Plus className="h-4 w-4 text-primary" /> Add a declaration component</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Declare an annual amount, or a monthly amount that is applied across all 12 months of {fy}.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Section</Label>
                <Select value={addSection} onValueChange={(v) => { setAddSection(v); setAddComponent("__custom"); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {sectionTitles.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Component</Label>
                <Select value={addComponent} onValueChange={setAddComponent}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {catalogue.map((c) => <SelectItem key={c.label} value={c.label}>{c.label}</SelectItem>)}
                    <SelectItem value="__custom">Other (type your own)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {addComponent === "__custom" && (
                <div className="space-y-1.5">
                  <Label className="text-xs" htmlFor="cl">Component name</Label>
                  <Input id="cl" value={customLabel} onChange={(e) => setCustomLabel(e.target.value)} placeholder="e.g. 80C - Sukanya Samriddhi" />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs">Basis</Label>
                <Select value={basis} onValueChange={(v) => setBasis(v as "Annual" | "Monthly")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Annual">Annual amount</SelectItem>
                    <SelectItem value="Monthly">Monthly × 12 (bulk)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs" htmlFor="amt">Amount (₹)</Label>
                <Input id="amt" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs" htmlFor="dt">Details / policy or receipt no.</Label>
                <Input id="dt" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button className="bg-gradient-emerald text-white" onClick={addField}>
                <Plus className="h-4 w-4" /> Add component
              </Button>
              {basis === "Monthly" && Number(amount) > 0 && (
                <span className="text-xs text-muted-foreground">
                  Will be declared as ₹ {money(Number(amount) * 12)} for the year.
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-card overflow-hidden">
        <div className="p-4 flex flex-wrap items-center gap-2 border-b border-border">
          <div>
            <div className="font-semibold text-sm">Declarations I have added</div>
            <div className="text-xs text-muted-foreground">Every component currently declared for {fy}</div>
          </div>
          <Badge variant="outline" className="ml-auto">{declaredRows.length} component(s) · ₹ {money(total)}</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Section</th>
                <th className="p-3 text-left">Component</th>
                <th className="p-3 text-right">Annual amount (₹)</th>
                <th className="p-3 text-right">Monthly (₹)</th>
                <th className="p-3 text-left">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {declaredRows.map((r) => (
                <tr key={`${r.section}-${r.key}`} className="hover:bg-muted/30">
                  <td className="p-3 text-muted-foreground">{r.section}</td>
                  <td className="p-3 font-medium">{r.label}</td>
                  <td className="p-3 text-right font-semibold tabular-nums">{money(r.amount)}</td>
                  <td className="p-3 text-right tabular-nums text-muted-foreground">{money(Math.round(r.amount / 12))}</td>
                  <td className="p-3">
                    <Badge variant="outline">{r.key.startsWith("custom.") ? "Added by me" : "Standard"}</Badge>
                  </td>
                </tr>
              ))}
              {declaredRows.length === 0 && (
                <tr><td colSpan={5} className="p-10 text-center text-muted-foreground">
                  Nothing declared yet — add a component above to start your {fy} declaration.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4">
        {draft.sections.map((s, si) => (
          <Card key={s.title} className="shadow-card">
            <CardContent className="p-5 space-y-3">
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                {s.note && <p className="text-xs text-muted-foreground mt-0.5">{s.note}</p>}
              </div>
              <div className="grid gap-2">
                {s.fields.map((f, fi) => (
                  <div key={f.key} className="flex flex-wrap items-center gap-3 border-b border-border/60 pb-2 last:border-0">
                    <span className="min-w-[220px] flex-1 text-sm text-muted-foreground">{f.label}</span>
                    {locked ? (
                      <span className="text-sm font-semibold tabular-nums">₹ {money(f.amount)}</span>
                    ) : (
                      <>
                        <Input
                          type="number"
                          min={0}
                          value={f.amount}
                          onChange={(e) => setFieldAmount(si, fi, e.target.value)}
                          className="h-9 w-[160px] text-right"
                        />
                        {f.key.startsWith("custom.") && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-9 w-9 text-destructive"
                            aria-label={`Remove ${f.label}`}
                            onClick={() => {
                              setDraft((d) => withRemovedField(d, s.title, f.key));
                              toast.success(`${f.label} removed`);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!locked && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => persist("Draft")}><Save className="h-4 w-4" /> Save draft</Button>
          <Button className="bg-gradient-emerald text-white" onClick={() => persist("Submitted")}>
            <Send className="h-4 w-4" /> Submit declaration
          </Button>
        </div>
      )}
      {draft.status === "Locked" && !readOnly && (
        <p className="text-sm text-muted-foreground">
          This declaration is locked by payroll for {fy}. Contact HR to reopen it.
        </p>
      )}

      {draft.history.length > 0 && (
        <Card className="shadow-card">
          <CardContent className="p-5 space-y-2">
            <h3 className="font-semibold text-sm">Declaration history</h3>
            {draft.history.map((h, i) => (
              <div key={i} className="flex justify-between border-b border-border/60 pb-1.5 text-sm last:border-0">
                <span className="text-muted-foreground">{h.action}</span>
                <span className="font-medium">{h.at}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
