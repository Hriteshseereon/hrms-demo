import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Users, Search, Filter, Download, Plus, MoreVertical, Mail, Phone,
  User, Briefcase, FileText, Landmark, Building2, Upload, Trash2,
  IdCard, GraduationCap, Link2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { PromotionsTab } from "@/components/employees/PromotionsTab";
import { TransfersTab } from "@/components/employees/TransfersTab";
import { ResignationsTab } from "@/components/employees/ResignationsTab";
import { TerminationsTab } from "@/components/employees/TerminationsTab";
import { WarningsTab } from "@/components/employees/WarningsTab";
import { ComplaintsTab } from "@/components/employees/ComplaintsTab";
import { ReferralsTab } from "@/components/employees/ReferralsTab";
import { InsuranceTab } from "@/components/employees/InsuranceTab";
import { DESIGNATIONS, OFFICES } from "@/lib/hr-data";
import { PAY_COMPONENTS } from "@/lib/master-data";
import { EMPLOYEES, type Employee } from "@/lib/employee-directory";
import { SEEREON_USERS } from "@/lib/auth-session";
import { hrPartnerOptions } from "@/lib/hr-partner";
import { EmployeeDetail } from "@/components/employees/EmployeeDetail";

export const Route = createFileRoute("/org/employees")({
  head: () => ({ meta: [{ title: "Employees — SeerHR" }, { name: "description", content: "Manage your organization's employees, profiles and lifecycle." }] }),
  component: Employees,
});

function Employees() {
  const [openAdd, setOpenAdd] = useState(false);
  const [selected, setSelected] = useState<Employee | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Employees</h1>
          <p className="text-sm text-muted-foreground mt-1">482 employees · 5 branches · 12 departments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export</Button>
          <Dialog open={openAdd} onOpenChange={setOpenAdd}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4" /> Add Employee</Button>
            </DialogTrigger>
            <AddEmployeeDialog onClose={() => setOpenAdd(false)} />
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="all">
        <ScrollTabsList>

          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="promotions">Promotions</TabsTrigger>
          <TabsTrigger value="transfers">Transfers</TabsTrigger>
          <TabsTrigger value="resignations">Resignations</TabsTrigger>
          <TabsTrigger value="terminations">Terminations</TabsTrigger>
          <TabsTrigger value="warnings">Warnings</TabsTrigger>
          <TabsTrigger value="complaints">Complaints</TabsTrigger>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
        </ScrollTabsList>


        <TabsContent value="all" className="pt-4 space-y-6">
          <Card className="shadow-card">
            <CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, ID, email…" className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
              </div>
              <Select>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Designation" /></SelectTrigger>
                <SelectContent>
                  {DESIGNATIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Office" /></SelectTrigger>
                <SelectContent>
                  {OFFICES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Input type="date" className="h-9 w-[150px]" aria-label="From date" />
                <span className="text-xs text-muted-foreground">to</span>
                <Input type="date" className="h-9 w-[150px]" aria-label="To date" />
              </div>
              <div className="ml-auto text-xs text-muted-foreground">Showing 8 of 482</div>
            </CardContent>
          </Card>

          <Card className="shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-left w-10"><Checkbox /></th>
                    <th className="p-3 text-left">Employee</th>
                    <th className="p-3 text-left">Contact</th>
                    <th className="p-3 text-left">Department</th>
                    <th className="p-3 text-left">Designation</th>
                    <th className="p-3 text-left">Office</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {EMPLOYEES.map((e) => (
                    <tr key={e.id} onClick={() => setSelected(e)} className="hover:bg-muted/30 transition cursor-pointer">
                      <td className="p-3" onClick={(ev) => ev.stopPropagation()}><Checkbox /></td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-gold/30">
                            <AvatarFallback className="bg-gradient-emerald text-white text-xs font-semibold">
                              {e.name.split(" ").map(n=>n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold">{e.name}</div>
                            <div className="text-xs text-muted-foreground">{e.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-xs flex items-center gap-1.5 text-muted-foreground"><Mail className="h-3 w-3" /> {e.email}</div>
                        <div className="text-xs flex items-center gap-1.5 text-muted-foreground mt-0.5"><Phone className="h-3 w-3" /> {e.phone}</div>
                      </td>
                      <td className="p-3">{e.dept}</td>
                      <td className="p-3">{e.role}</td>
                      <td className="p-3 text-muted-foreground">{e.branch}</td>
                      <td className="p-3">
                        <Badge variant="outline" className={
                          e.status === "Active" ? "border-primary/30 bg-primary/10 text-primary"
                          : e.status === "Notice" ? "border-destructive/30 bg-destructive/10 text-destructive"
                          : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"
                        }>{e.status}</Badge>
                      </td>
                      <td className="p-3"><Button variant="ghost" size="icon" onClick={(ev) => { ev.stopPropagation(); setSelected(e); }} aria-label={`View ${e.name}`}><MoreVertical className="h-4 w-4" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="promotions" className="pt-4">
          <PromotionsTab />
        </TabsContent>
        <TabsContent value="transfers" className="pt-4">
          <TransfersTab />
        </TabsContent>
        <TabsContent value="resignations" className="pt-4">
          <ResignationsTab />
        </TabsContent>
        <TabsContent value="terminations" className="pt-4">
          <TerminationsTab />
        </TabsContent>
        <TabsContent value="warnings" className="pt-4">
          <WarningsTab />
        </TabsContent>
        <TabsContent value="complaints" className="pt-4">
          <ComplaintsTab />
        </TabsContent>
        <TabsContent value="referrals" className="pt-4">
          <ReferralsTab />
        </TabsContent>
        <TabsContent value="insurance" className="pt-4">
          <InsuranceTab />
        </TabsContent>

      </Tabs>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-6xl max-h-[92vh] overflow-y-auto p-6">
          <DialogHeader className="sr-only">
            <DialogTitle>{selected?.name} — Employee record</DialogTitle>
            <DialogDescription>Complete employee profile, payroll, attendance, performance and training details.</DialogDescription>
          </DialogHeader>
          {selected && <EmployeeDetail employee={selected} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}



// ============================================================
// Add Employee — multi-tab premium form
// ============================================================

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>;
}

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

function FileUpload({ label, hint }: { label: string; hint?: string }) {
  const [file, setFile] = useState<string | null>(null);
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <label className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2.5 cursor-pointer hover:bg-muted/50 transition">
        <div className="flex items-center gap-2 min-w-0">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-gradient-emerald text-white shrink-0">
            <Upload className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{file ?? "Click to upload"}</div>
            <div className="text-[11px] text-muted-foreground">{hint ?? "PDF, JPG, PNG · max 5 MB"}</div>
          </div>
        </div>
        {file ? (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); setFile(null); }}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : (
          <Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">Upload</Badge>
        )}
        <input
          type="file"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)}
        />
      </label>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="flex items-center gap-3 pb-2">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-emerald text-white">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="font-semibold text-sm">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </div>
  );
}

function PrevEmploymentBlock({ index }: { index: number }) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Employer #{index}</div>
          <Button variant="ghost" size="sm" className="text-destructive"><Trash2 className="h-4 w-4" /> Remove</Button>
        </div>
        <FieldRow>
          <Field label="Company Name" required><Input placeholder="e.g. Infosys Ltd." /></Field>
          <Field label="Designation" required><Input placeholder="e.g. Senior Engineer" /></Field>
        </FieldRow>
        <FieldRow>
          <Field label="From"><Input type="month" /></Field>
          <Field label="To"><Input type="month" /></Field>
        </FieldRow>
        <FieldRow>
          <Field label="CTC (Annual)"><Input placeholder="₹ 12,00,000" /></Field>
          <Field label="Reason for Leaving"><Input placeholder="Career growth" /></Field>
        </FieldRow>
        <Separator />
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Documents</div>
        <div className="grid gap-3 md:grid-cols-2">
          <FileUpload label="Relieving Letter" />
          <FileUpload label="Experience / Service Letter" />
          <FileUpload label="Payslip — Last Month" />
          <FileUpload label="Payslip — 2 Months Ago" />
          <FileUpload label="Payslip — 3 Months Ago" />
          <FileUpload label="Form 16 (Optional)" />
        </div>
      </CardContent>
    </Card>
  );
}

function AddEmployeeDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState("personal");
  const [prevJobs, setPrevJobs] = useState([1]);

  const tabs = [
    { id: "personal", label: "Personal", icon: User },
    { id: "previous", label: "Previous Employment", icon: Briefcase },
    { id: "legal", label: "Legal & Documents", icon: FileText },
    { id: "bank", label: "Bank Details", icon: Landmark },
    { id: "job", label: "Job & Role", icon: Building2 },
  ];

  return (
    <DialogContent className="max-w-5xl max-h-[92vh] overflow-hidden flex flex-col p-0">
      <DialogHeader className="px-6 pt-6 pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-emerald text-white">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle className="text-xl">Add New Employee</DialogTitle>
            <DialogDescription>Onboard a new team member with complete personal, legal and job details.</DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 pt-4 border-b bg-muted/30 overflow-x-auto">
          <TabsList className="inline-flex w-max flex-nowrap gap-1 bg-transparent p-0 h-auto">
            {tabs.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-md gap-2"
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Personal */}
          <TabsContent value="personal" className="mt-0 space-y-6">
            <SectionTitle icon={User} title="Basic Information" desc="Legal name, contact details and identity" />
            <FieldRow>
              <Field label="First Name" required><Input placeholder="Ananya" /></Field>
              <Field label="Last Name" required><Input placeholder="Sharma" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Date of Birth" required><Input type="date" /></Field>
              <Field label="Gender">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="na">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Marital Status">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Blood Group">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Nationality"><Input placeholder="Indian" defaultValue="Indian" /></Field>
              <Field label="Religion (Optional)"><Input placeholder="—" /></Field>
            </FieldRow>

            <Separator />
            <SectionTitle icon={Phone} title="Contact" desc="How we reach the employee" />
            <FieldRow>
              <Field label="Personal Email" required><Input type="email" placeholder="ananya@gmail.com" /></Field>
              <Field label="Work Email"><Input type="email" placeholder="ananya.s@seereon.com" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Mobile Number" required><Input placeholder="+91 98450 12345" /></Field>
              <Field label="WhatsApp Number"><Input placeholder="+91 98450 12345" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Emergency Contact Name"><Input placeholder="Full name" /></Field>
              <Field label="Emergency Contact Number"><Input placeholder="+91 98450 00000" /></Field>
            </FieldRow>

            <Separator />
            <SectionTitle icon={Building2} title="Address" desc="Current and permanent addresses" />
            <Field label="Current Address"><Textarea placeholder="House / street / city / state / PIN" rows={2} /></Field>
            <Field label="Permanent Address"><Textarea placeholder="Same as current, or provide separately" rows={2} /></Field>

            <Separator />
            <SectionTitle icon={Link2} title="Social Profiles" desc="Optional — enrich the employee profile" />
            <FieldRow>
              <Field label="LinkedIn"><Input placeholder="linkedin.com/in/…" /></Field>
              <Field label="GitHub"><Input placeholder="github.com/…" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="X / Twitter"><Input placeholder="x.com/…" /></Field>
              <Field label="Personal Website"><Input placeholder="https://…" /></Field>
            </FieldRow>

            <div className="flex justify-end pt-2">
              <Button onClick={() => setTab("previous")} className="bg-gradient-emerald text-white">Continue → Previous Employment</Button>
            </div>
          </TabsContent>

          {/* Previous Employment */}
          <TabsContent value="previous" className="mt-0 space-y-4">
            <div className="flex items-center justify-between">
              <SectionTitle icon={Briefcase} title="Previous Employment" desc="History, tenure and supporting documents" />
              <Button variant="outline" size="sm" onClick={() => setPrevJobs([...prevJobs, prevJobs.length + 1])}>
                <Plus className="h-4 w-4" /> Add Employer
              </Button>
            </div>
            <div className="space-y-4">
              {prevJobs.map((n) => <PrevEmploymentBlock key={n} index={n} />)}
            </div>
            <Separator />
            <SectionTitle icon={GraduationCap} title="Education" desc="Highest qualification and certifications" />
            <FieldRow>
              <Field label="Highest Qualification"><Input placeholder="B.Tech — Computer Science" /></Field>
              <Field label="Institution"><Input placeholder="IIT Bombay" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Year of Passing"><Input placeholder="2019" /></Field>
              <Field label="Grade / CGPA"><Input placeholder="8.4" /></Field>
            </FieldRow>

            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setTab("personal")}>← Back</Button>
              <Button onClick={() => setTab("legal")} className="bg-gradient-emerald text-white">Continue → Legal & Documents</Button>
            </div>
          </TabsContent>

          {/* Legal & Documents */}
          <TabsContent value="legal" className="mt-0 space-y-6">
            <SectionTitle icon={IdCard} title="Government IDs" desc="Statutory identity documents (KYC)" />
            <FieldRow>
              <Field label="Aadhar Number" required><Input placeholder="1234 5678 9012" /></Field>
              <Field label="PAN Number" required><Input placeholder="ABCDE1234F" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Driving License No."><Input placeholder="KA01 20220001234" /></Field>
              <Field label="Passport No."><Input placeholder="M1234567" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="UAN (PF)"><Input placeholder="1000 1234 5678" /></Field>
              <Field label="ESI No."><Input placeholder="—" /></Field>
            </FieldRow>

            <Separator />
            <SectionTitle icon={FileText} title="Document Uploads" desc="Attach scanned copies — all files stored securely" />
            <div className="grid gap-3 md:grid-cols-2">
              <FileUpload label="Aadhar Card" />
              <FileUpload label="PAN Card" />
              <FileUpload label="Driving License" />
              <FileUpload label="Passport" />
              <FileUpload label="Resume / CV" />
              <FileUpload label="Offer Letter (Signed)" />
              <FileUpload label="Appointment Letter" />
              <FileUpload label="Educational Certificates" />
              <FileUpload label="Address Proof" />
              <FileUpload label="Cancelled Cheque / Passbook" />
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setTab("previous")}>← Back</Button>
              <Button onClick={() => setTab("bank")} className="bg-gradient-emerald text-white">Continue → Bank Details</Button>
            </div>
          </TabsContent>

          {/* Bank */}
          <TabsContent value="bank" className="mt-0 space-y-6">
            <SectionTitle icon={Landmark} title="Salary Account" desc="Primary bank account for payroll credit" />
            <FieldRow>
              <Field label="Account Holder Name" required><Input placeholder="As per bank records" /></Field>
              <Field label="Bank Name" required><Input placeholder="HDFC Bank" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Account Number" required><Input placeholder="50100XXXXXXXX" /></Field>
              <Field label="Re-enter Account Number" required><Input placeholder="Confirm" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="IFSC Code" required><Input placeholder="HDFC0001234" /></Field>
              <Field label="Branch"><Input placeholder="MG Road, Bengaluru" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Account Type">
                <Select defaultValue="savings">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="current">Current</SelectItem>
                    <SelectItem value="salary">Salary</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Payment Mode">
                <Select defaultValue="neft">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="neft">NEFT</SelectItem>
                    <SelectItem value="imps">IMPS</SelectItem>
                    <SelectItem value="rtgs">RTGS</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <Separator />
            <SectionTitle icon={Upload} title="Verification" desc="Cheque leaf / passbook for verification" />
            <FileUpload label="Cancelled Cheque / Passbook First Page" />

            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setTab("legal")}>← Back</Button>
              <Button onClick={() => setTab("job")} className="bg-gradient-emerald text-white">Continue → Job & Role</Button>
            </div>
          </TabsContent>

          {/* Job & Role */}
          <TabsContent value="job" className="mt-0 space-y-6">
            <SectionTitle icon={Building2} title="Placement" desc="Where the employee sits in the organization" />
            <FieldRow>
              <Field label="Employee ID" required><Input placeholder="SRN-0150 (auto)" /></Field>
              <Field label="Date of Joining" required><Input type="date" /></Field>
            </FieldRow>
            <FieldRow>
              <Field label="Branch" required>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blr">Bengaluru HQ</SelectItem>
                    <SelectItem value="mum">Mumbai</SelectItem>
                    <SelectItem value="pun">Pune</SelectItem>
                    <SelectItem value="chn">Chennai</SelectItem>
                    <SelectItem value="del">Delhi NCR</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Department" required>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eng">Engineering</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="ops">Operations</SelectItem>
                    <SelectItem value="hr">HR & Admin</SelectItem>
                    <SelectItem value="fin">Finance</SelectItem>
                    <SelectItem value="mkt">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Designation" required>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                  <SelectContent>
                    {["Associate","Senior Associate","Manager","Senior Manager","Director","VP"].map(d => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Role (Access)">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Employee" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="hr">HR Manager</SelectItem>
                    <SelectItem value="payroll">Payroll Admin</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Reporting Manager" required>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select reporting manager" /></SelectTrigger>
                  <SelectContent>
                    {SEEREON_USERS.filter((u) => u.role !== "Employee" && u.role !== "Admin").map((u) => (
                      <SelectItem key={u.id} value={u.id}>{u.name} — {u.designation}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Employment Type">
                <Select defaultValue="ft">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ft">Full-time</SelectItem>
                    <SelectItem value="pt">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="intern">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Assign HR Partner" required>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select HR business partner" /></SelectTrigger>
                  <SelectContent>
                    {hrPartnerOptions().map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name} — {p.designation}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  All HR approvals raised by this employee route to their HR partner.
                </p>
              </Field>
              <Field label="Notice Period">
                <Select defaultValue="60">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Work Location">
                <Select defaultValue="office">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office">On-site</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Shift">
                <Select defaultValue="gen">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gen">General (10:00 – 19:00)</SelectItem>
                    <SelectItem value="morn">Morning (06:00 – 14:00)</SelectItem>
                    <SelectItem value="eve">Evening (14:00 – 22:00)</SelectItem>
                    <SelectItem value="night">Night (22:00 – 06:00)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>

            <Separator />
            <SectionTitle icon={Landmark} title="Compensation" desc="Salary structure — components come from Payroll Configuration in Masters" />
            <FieldRow>
              <Field label="Annual CTC (₹)" required><Input placeholder="12,00,000" /></Field>
              <Field label="Probation Period">
                <Select defaultValue="3">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">None</SelectItem>
                    <SelectItem value="3">3 months</SelectItem>
                    <SelectItem value="6">6 months</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>
            <FieldRow>
              <Field label="Pay Frequency">
                <Select defaultValue="monthly">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Salary Grade">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                  <SelectContent>
                    {["G1","G2","G3","G4","G5","M1","M2","M3"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </FieldRow>

            {(["Earning", "Allowance", "Deduction", "Statutory"] as const).map((kind) => {
              const comps = PAY_COMPONENTS.filter((c) => c.showInEmployeeForm && c.kind === kind);
              if (!comps.length) return null;
              return (
                <div key={kind} className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {kind === "Statutory" ? "Statutory (PF / ESI)" : `${kind}s`}
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {comps.map((c) => (
                      <Field key={c.id} label={`${c.name} (${c.code}) · ${c.calculation}`}>
                        <Input placeholder={c.value} />
                      </Field>
                    ))}
                  </div>
                </div>
              );
            })}

            <Card className="shadow-card bg-muted/30">
              <CardContent className="p-4 grid gap-3 sm:grid-cols-3 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Gross (Monthly)</div>
                  <div className="text-lg font-bold">₹ 1,00,000</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Total Deductions</div>
                  <div className="text-lg font-bold text-destructive">₹ 6,850</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Net Take-home</div>
                  <div className="text-lg font-bold text-primary">₹ 93,150</div>
                </div>
              </CardContent>
            </Card>


            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setTab("bank")}>← Back</Button>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Checkbox id="notify" /> <Label htmlFor="notify">Send welcome email with credentials</Label>
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      <DialogFooter className="px-6 py-4 border-t bg-muted/30">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="outline">Save as Draft</Button>
        <Button className="bg-gradient-emerald text-white shadow-premium" onClick={onClose}>Create Employee</Button>
      </DialogFooter>
    </DialogContent>
  );
}