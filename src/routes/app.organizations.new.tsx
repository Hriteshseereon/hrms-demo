import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronLeft, Building2, MapPin, User, CreditCard, ClipboardCheck, KeyRound, Boxes, Plug, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MODULES, INTEGRATIONS, PLANS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/organizations/new")({
  head: () => ({ meta: [{ title: "Add Organization — SeerHR" }, { name: "description", content: "Onboard a new organization to SeerHR." }] }),
  component: NewOrg,
});

const steps = [
  { n: 1, t: "Organization", i: Building2 },
  { n: 2, t: "Address", i: MapPin },
  { n: 3, t: "Contact & Login", i: User },
  { n: 4, t: "Modules", i: Boxes },
  { n: 5, t: "Integrations", i: Plug },
  { n: 6, t: "Subscription", i: CreditCard },
  { n: 7, t: "Review", i: ClipboardCheck },
];

function Field({ label, children, required }: { label: string; children: ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label} {required && <span className="text-destructive">*</span>}</Label>
      {children}
    </div>
  );
}

function NewOrg() {
  const [step, setStep] = useState(1);
  const [selectedModules, setSelectedModules] = useState<string[]>(["employee","attendance","leave","payroll"]);
  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(["whatsapp","google-oauth","gemini"]);
  const [planKey, setPlanKey] = useState("business");
  const plan = PLANS.find(p=>p.key===planKey)!;
  const [features, setFeatures] = useState(plan.features);

  function togglePlan(k: string) {
    setPlanKey(k);
    setFeatures(PLANS.find(p=>p.key===k)!.features);
  }
  function toggleFeature(id: string) {
    setFeatures(f => f.map(x => x.id===id ? {...x, enabled: !x.enabled} : x));
  }
  function toggleModule(k: string) {
    setSelectedModules(m => m.includes(k) ? m.filter(x=>x!==k) : [...m, k]);
  }
  function toggleIntegration(k: string) {
    setSelectedIntegrations(m => m.includes(k) ? m.filter(x=>x!==k) : [...m, k]);
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link to="/app/organizations"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Organization</h1>
          <p className="text-sm text-muted-foreground">Onboard a new organization in 5 quick steps.</p>
        </div>
      </div>

      <Card className="shadow-card p-2 md:p-3">
        <div className="flex items-center overflow-x-auto p-3">
          {steps.map((s, i) => {
            const active = step === s.n; const done = step > s.n; const Icon = s.i;
            return (
              <div key={s.n} className="flex items-center flex-1 min-w-max">
                <div className="flex items-center gap-3">
                  <div className={cn("grid h-10 w-10 place-items-center rounded-full border-2 transition",
                    done ? "bg-primary border-primary text-white" :
                    active ? "border-primary bg-primary/10 text-primary" :
                    "border-border bg-muted text-muted-foreground")}>
                    {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <div className="hidden md:block">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Step {s.n}</div>
                    <div className={cn("text-sm font-semibold", active && "text-primary")}>{s.t}</div>
                  </div>
                </div>
                {i < steps.length - 1 && <div className={cn("flex-1 h-0.5 mx-3", done ? "bg-primary" : "bg-border")} />}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="shadow-card p-6 md:p-8">
        {step === 1 && (
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Organization Name" required><Input placeholder="Acme Corporation" /></Field>
            <Field label="Legal Name" required><Input placeholder="Acme Corporation Pvt Ltd" /></Field>
            <Field label="Organization Code" required><Input placeholder="ACME-001" /></Field>
            <Field label="Display Name"><Input placeholder="Acme" /></Field>
            <Field label="Industry" required>
              <Select><SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                <SelectContent><SelectItem value="fs">Financial Services</SelectItem><SelectItem value="mfg">Manufacturing</SelectItem><SelectItem value="hlt">Healthcare</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field label="Business Type"><Input placeholder="Private Limited" /></Field>
            <Field label="Company Size"><Input placeholder="500 – 1000" /></Field>
            <Field label="Website"><Input placeholder="https://acme.com" /></Field>
            <Field label="Email"><Input placeholder="hello@acme.com" /></Field>
            <Field label="Phone"><Input placeholder="+91 98200 12345" /></Field>
            <Field label="GST Number"><Input placeholder="27AAECS1234E1Z5" /></Field>
            <Field label="PAN"><Input placeholder="AAECS1234E" /></Field>
            <Field label="Registration No."><Input placeholder="U74999MH2024PTC" /></Field>
            <Field label="TIN"><Input /></Field>
            <Field label="CIN"><Input /></Field>
            <Field label="Incorporation Date"><Input type="date" /></Field>
            <Field label="Fiscal Year"><Input placeholder="Apr – Mar" /></Field>
            <Field label="Timezone">
              <Select><SelectTrigger><SelectValue placeholder="Asia/Kolkata" /></SelectTrigger>
                <SelectContent><SelectItem value="ist">Asia/Kolkata</SelectItem><SelectItem value="utc">UTC</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field label="Currency"><Input placeholder="INR" /></Field>
            <Field label="Language"><Input placeholder="English" /></Field>
            <Field label="Date Format"><Input placeholder="DD/MM/YYYY" /></Field>
            <Field label="Brand Color"><Input type="color" defaultValue="#0F6B50" className="h-10 w-full" /></Field>
            <Field label="Logo Upload">
              <div className="rounded-lg border-2 border-dashed border-border p-4 text-center text-xs text-muted-foreground hover:border-primary/50 cursor-pointer">Drop logo or click to upload</div>
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Address Line 1" required><Input /></Field>
            <Field label="Address Line 2"><Input /></Field>
            <Field label="Area"><Input /></Field>
            <Field label="City" required><Input /></Field>
            <Field label="District"><Input /></Field>
            <Field label="State" required><Input /></Field>
            <Field label="Country" required><Input /></Field>
            <Field label="Postal Code" required><Input /></Field>
            <Field label="Latitude"><Input /></Field>
            <Field label="Longitude"><Input /></Field>
            <Field label="Geo-fence Radius (m)"><Input placeholder="150" /></Field>
            <div className="md:col-span-2 rounded-xl border border-border bg-muted/40 h-56 grid place-items-center text-sm text-muted-foreground">
              📍 Google Map preview
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-5">
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Primary Contact</div>
              <Field label="Full Name" required><Input /></Field>
              <Field label="Designation" required><Input /></Field>
              <Field label="Official Email" required><Input type="email" /></Field>
              <Field label="Mobile Number" required><Input /></Field>
              <Field label="Alternate Number"><Input /></Field>
              <Field label="Profile Photo">
                <div className="rounded-lg border-2 border-dashed border-border p-4 text-center text-xs text-muted-foreground">Upload photo</div>
              </Field>
            </div>
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                <KeyRound className="h-4 w-4 text-primary" /> Organization Login Credentials
              </div>
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4 text-xs text-muted-foreground">
                  These credentials are used by the Organization Admin to log in to their SeerHR workspace at <span className="font-mono text-primary">acme.seerhr.com</span>. They can rotate them after first login.
                </CardContent>
              </Card>
              <Field label="Organization ID / Subdomain" required>
                <div className="flex">
                  <Input placeholder="acme" className="rounded-r-none" />
                  <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-input bg-muted text-xs text-muted-foreground">.seerhr.com</span>
                </div>
              </Field>
              <Field label="Admin Login Email" required><Input type="email" placeholder="admin@acme.com" /></Field>
              <Field label="Temporary Password" required><Input type="password" placeholder="Auto-generate or set" /></Field>
              <Field label="Confirm Password" required><Input type="password" /></Field>
              <div className="flex items-center gap-2 text-xs">
                <Checkbox id="force" defaultChecked />
                <label htmlFor="force">Force password reset on first login</label>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Checkbox id="welcome" defaultChecked />
                <label htmlFor="welcome">Send welcome email with credentials</label>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Modules, Sub-modules & Permissions</div>
                <p className="text-xs text-muted-foreground mt-1">The organization will only see modules and screens enabled here. Roles & Permissions inside the org are auto-scoped to this selection.</p>
              </div>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">{selectedModules.length} of {MODULES.length} selected</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {MODULES.map(m => {
                const on = selectedModules.includes(m.key);
                return (
                  <div key={m.key} onClick={()=>toggleModule(m.key)}
                    className={cn("rounded-xl border p-4 cursor-pointer transition",
                      on ? "border-primary bg-primary/5 shadow-premium" : "border-border hover:border-primary/40")}>
                    <div className="flex items-start gap-3">
                      <div className={cn("grid h-10 w-10 place-items-center rounded-lg shrink-0",
                        on ? "bg-gradient-emerald text-white" : "bg-muted text-muted-foreground")}>
                        <m.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-sm">{m.name}</div>
                          <Checkbox checked={on} className="ml-auto" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{m.description}</p>
                      </div>
                    </div>
                    {on && (
                      <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                        <div>
                          <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1.5">Sub-modules</div>
                          <div className="flex flex-wrap gap-1">
                            {m.submodules.map(s=><Badge key={s} variant="outline" className="text-[10px] bg-card">{s}</Badge>)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1.5">Default Permissions</div>
                          <div className="flex flex-wrap gap-1">
                            {m.permissions.map(p=><Badge key={p} className="bg-primary/10 text-primary border border-primary/20 text-[10px]" variant="outline">{p}</Badge>)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Integrations for this Organization</div>
              <p className="text-xs text-muted-foreground mt-1">Pre-provision integrations the organization can enable from Day 1.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {INTEGRATIONS.map(i => {
                const on = selectedIntegrations.includes(i.key);
                return (
                  <div key={i.key} onClick={()=>toggleIntegration(i.key)}
                    className={cn("rounded-xl border p-4 cursor-pointer transition relative",
                      on ? "border-primary bg-primary/5 shadow-premium" : "border-border hover:border-primary/40")}>
                    {i.popular && <div className="absolute top-2 right-2 rounded-full bg-gold/90 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[oklch(0.2_0.02_85)]">Popular</div>}
                    <div className="flex items-start gap-3">
                      <div className={cn("grid h-10 w-10 place-items-center rounded-lg shrink-0",
                        on ? "bg-gradient-emerald text-white" : "bg-muted text-muted-foreground")}>
                        <i.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">{i.name}</div>
                        <Badge variant="outline" className="mt-1 text-[10px] bg-card">{i.category}</Badge>
                      </div>
                      <Checkbox checked={on} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{i.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6">
            <div>
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Choose & Customize Plan</div>
              <p className="text-xs text-muted-foreground mt-1">Select a base plan, then toggle individual features on or off to build the perfect subscription for this organization.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {PLANS.map(p => (
                <div key={p.key} onClick={()=>togglePlan(p.key)}
                  className={cn("rounded-2xl border p-5 cursor-pointer transition relative",
                    planKey===p.key ? "border-primary bg-primary/5 shadow-premium" : "border-border hover:border-primary/40",
                    p.featured && planKey!==p.key && "border-gold/40")}>
                  {p.featured && <div className="absolute -top-3 left-4 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[oklch(0.2_0.02_85)]">Recommended</div>}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-lg font-bold">{p.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{p.tagline}</div>
                    </div>
                    <Checkbox checked={planKey===p.key} />
                  </div>
                  <div className="mt-3"><span className="text-3xl font-bold text-primary">{p.price}</span><span className="text-xs text-muted-foreground">{p.period}</span></div>
                  <div className="mt-4 space-y-1.5 text-xs">
                    <div className="flex justify-between"><span className="text-muted-foreground">Employees</span><span className="font-medium">{p.limits.employees}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Storage</span><span className="font-medium">{p.limits.storage}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Modules</span><span className="font-medium">{p.limits.modules}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Support</span><span className="font-medium">{p.limits.support}</span></div>
                  </div>
                </div>
              ))}
            </div>

            <Card className="shadow-card">
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm">Customize {plan.name} plan features</div>
                    <div className="text-xs text-muted-foreground">Toggle features to build a bespoke subscription for this organization.</div>
                  </div>
                  <Button variant="outline" size="sm"><Plus className="h-3 w-3 mr-1" />Add custom feature</Button>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  {features.map(f=>(
                    <div key={f.id} onClick={()=>toggleFeature(f.id)}
                      className={cn("flex items-center justify-between rounded-lg border p-3 cursor-pointer transition",
                        f.enabled ? "border-primary/40 bg-primary/5" : "border-border")}>
                      <div className="flex items-center gap-2 text-sm">
                        <Check className={cn("h-4 w-4", f.enabled ? "text-primary" : "text-muted-foreground/40")} />
                        <span className={cn(!f.enabled && "text-muted-foreground line-through")}>{f.label}</span>
                      </div>
                      <Checkbox checked={f.enabled} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-5 md:grid-cols-3">
              <Field label="License Count"><Input type="number" defaultValue={500} /></Field>
              <Field label="Employee Limit"><Input type="number" defaultValue={500} /></Field>
              <Field label="Storage (GB)"><Input type="number" defaultValue={50} /></Field>
              <Field label="Start Date"><Input type="date" /></Field>
              <Field label="Billing Cycle">
                <Select defaultValue="annual"><SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem><SelectItem value="annual">Annual</SelectItem></SelectContent>
                </Select>
              </Field>
              <Field label="Renewal Date"><Input type="date" /></Field>
              <Field label="Custom Discount (%)"><Input type="number" placeholder="0" /></Field>
              <Field label="PO Number"><Input /></Field>
              <Field label="Auto-renew"><Select defaultValue="yes"><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="yes">Yes</SelectItem><SelectItem value="no">No</SelectItem></SelectContent></Select></Field>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border p-5">
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Organization</div>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div><div className="text-xs text-muted-foreground">Name</div><div className="font-semibold">Acme Corporation</div></div>
                <div><div className="text-xs text-muted-foreground">Industry</div><div className="font-semibold">Financial Services</div></div>
                <div><div className="text-xs text-muted-foreground">Code</div><div className="font-semibold">ACME-001</div></div>
              </div>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2"><KeyRound className="h-4 w-4"/>Login Credentials</div>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div><div className="text-xs text-muted-foreground">Workspace URL</div><div className="font-semibold font-mono text-primary">acme.seerhr.com</div></div>
                <div><div className="text-xs text-muted-foreground">Admin Email</div><div className="font-semibold">admin@acme.com</div></div>
                <div><div className="text-xs text-muted-foreground">Password</div><div className="font-semibold">••••••••••</div></div>
              </div>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2"><Boxes className="h-4 w-4"/>Modules ({selectedModules.length})</div>
                <Button variant="ghost" size="sm" onClick={()=>setStep(4)}>Edit</Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedModules.map(k=>{
                  const m = MODULES.find(x=>x.key===k)!;
                  return <Badge key={k} variant="outline" className="bg-primary/10 text-primary border-primary/20"><m.icon className="h-3 w-3 mr-1"/>{m.name}</Badge>;
                })}
              </div>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2"><Plug className="h-4 w-4"/>Integrations ({selectedIntegrations.length})</div>
                <Button variant="ghost" size="sm" onClick={()=>setStep(5)}>Edit</Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedIntegrations.map(k=>{
                  const i = INTEGRATIONS.find(x=>x.key===k)!;
                  return <Badge key={k} variant="outline" className="bg-muted/50"><i.icon className="h-3 w-3 mr-1"/>{i.name}</Badge>;
                })}
              </div>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Subscription</div>
                <Button variant="ghost" size="sm" onClick={()=>setStep(6)}>Edit</Button>
              </div>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div><div className="text-xs text-muted-foreground">Plan</div><div className="font-semibold">{plan.name}</div></div>
                <div><div className="text-xs text-muted-foreground">Licenses</div><div className="font-semibold">500</div></div>
                <div><div className="text-xs text-muted-foreground">Storage</div><div className="font-semibold">50 GB</div></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {features.filter(f=>f.enabled).map(f=>(
                  <Badge key={f.id} variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                    <Check className="h-3 w-3 mr-1" />{f.label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 mt-8 pt-6 border-t border-border">
          <Button variant="ghost" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>Back</Button>
          <div className="flex gap-2">
            <Button variant="outline">Save Draft</Button>
            {step < steps.length ? (
              <Button onClick={() => setStep(step + 1)} className="bg-gradient-emerald text-white">Continue</Button>
            ) : (
              <Button asChild className="bg-gradient-emerald text-white"><Link to="/app/organizations">Create Organization</Link></Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}