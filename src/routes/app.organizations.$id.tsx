import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, Building2, Globe, Mail, Phone, MapPin, Users, Database, MoreVertical, KeyRound, Plug, Check, Plus, Boxes } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { MODULES, INTEGRATIONS, PLANS } from "@/lib/catalog";

export const Route = createFileRoute("/app/organizations/$id")({
  head: () => ({ meta: [{ title: "Organization Details — SeerHR" }, { name: "description", content: "Manage organization details, branches, policies and subscription." }] }),
  component: OrgDetail,
});

function OrgDetail() {
  const { id } = Route.useParams();
  const tabs = ["overview","modules","roles","users","integrations","subscription","branches","policies","documents","audit","settings"];
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="ghost" size="icon" className="mt-1"><Link to="/app/organizations"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div className="flex-1">
          <div className="flex flex-wrap items-start gap-4 justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-emerald text-white text-2xl font-bold shadow-premium">A</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight">Seereon Capital</h1>
                  <Badge className="bg-primary/10 text-primary border border-primary/20" variant="outline">Active</Badge>
                  <Badge variant="outline" className="border-gold/40 text-[oklch(0.35_0.08_85)] bg-gold/10">Enterprise</Badge>
                </div>
                <div className="text-sm text-muted-foreground mt-1">{id} · Financial Services · India</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm">Impersonate Admin</Button>
              <Button variant="outline" size="sm">Suspend</Button>
              <Button size="sm" className="bg-gradient-emerald text-white">Edit Organization</Button>
              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { i: Users, l: "Employees", v: "812", s: "of 850 licenses" },
          { i: Building2, l: "Branches", v: "24", s: "across 6 countries" },
          { i: Database, l: "Storage", v: "82 GB", s: "of 200 GB" },
          { i: Globe, l: "Modules", v: "12", s: "enabled" },
        ].map((s, i) => (
          <Card key={i} className="shadow-card">
            <CardContent className="p-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><s.i className="h-5 w-5" /></div>
              <div className="mt-3 text-2xl font-bold">{s.v}</div>
              <div className="text-xs text-muted-foreground">{s.l} · {s.s}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex flex-wrap h-auto bg-card border border-border p-1 rounded-xl shadow-card">
          {tabs.map((t) => (
            <TabsTrigger key={t} value={t} className="capitalize data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">
              {t.replace(/-/g, " ")}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 shadow-card">
              <CardHeader><CardTitle className="text-base">Organization Information</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                {[
                  ["Legal Name", "Seereon Capital Pvt Ltd"],
                  ["Organization Code", "ORG-1042"],
                  ["Industry", "Financial Services"],
                  ["Business Type", "Private Limited"],
                  ["GST", "27AAECS1234E1Z5"],
                  ["PAN", "AAECS1234E"],
                  ["Incorporation", "12 Mar 2016"],
                  ["Fiscal Year", "Apr – Mar"],
                  ["Timezone", "Asia/Kolkata (UTC+05:30)"],
                  ["Currency", "INR (₹)"],
                ].map(([k, v]) => (
                  <div key={k} className="border-b border-border/60 pb-3">
                    <div className="text-xs text-muted-foreground">{k}</div>
                    <div className="font-semibold mt-0.5">{v}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader><CardTitle className="text-base">Primary Contact</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="font-semibold text-base">Priya Menon</div>
                <div className="text-xs text-muted-foreground">Chief People Officer</div>
                <div className="flex items-center gap-2 pt-2"><Mail className="h-4 w-4 text-muted-foreground" /> priya@seereon.io</div>
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> +91 98200 12345</div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /> Mumbai, India</div>
                <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" /> seereon.io</div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3 shadow-card">
              <CardHeader><CardTitle className="text-base">Subscription Utilization</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-6">
                {[
                  { l: "Employees", v: 812, m: 850, unit: "" },
                  { l: "Storage", v: 82, m: 200, unit: " GB" },
                  { l: "Active Modules", v: 12, m: 14, unit: "" },
                ].map((u) => (
                  <div key={u.l}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium">{u.l}</span>
                      <span className="text-muted-foreground">{u.v}{u.unit} / {u.m}{u.unit}</span>
                    </div>
                    <Progress value={(u.v / u.m) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="modules" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold">Enabled Modules</div>
                <p className="text-xs text-muted-foreground">Toggle modules and sub-modules the organization can access.</p>
              </div>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">{MODULES.length} available</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {MODULES.map((m,i)=>(
                <div key={m.key} className="rounded-xl border border-border p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-emerald text-white shrink-0"><m.icon className="h-5 w-5"/></div>
                    <div className="flex-1"><div className="font-semibold text-sm">{m.name}</div><p className="text-xs text-muted-foreground mt-0.5">{m.description}</p></div>
                    <Switch defaultChecked={i<8} />
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {m.submodules.map(s=><Badge key={s} variant="outline" className="text-[10px] bg-muted/50">{s}</Badge>)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold flex items-center gap-2"><KeyRound className="h-4 w-4 text-primary"/>Roles & Permissions</div>
                <p className="text-xs text-muted-foreground">Managed inside the organization by its own admin. Permissions are scoped to the modules enabled above.</p>
              </div>
              <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-3 w-3 mr-1"/>Create Role</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>{["Role","Members","Scope","Modules","Actions"].map(h=><th key={h} className="text-left font-semibold px-4 py-3">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {[
                    { r:"Organization Admin", m:2, s:"All", n:MODULES.length, badge:"Built-in" },
                    { r:"HR Manager", m:8, s:"HR modules", n:6, badge:"Built-in" },
                    { r:"Payroll Officer", m:3, s:"Payroll only", n:2, badge:"Built-in" },
                    { r:"Manager", m:42, s:"Team scope", n:5, badge:"Built-in" },
                    { r:"Employee", m:760, s:"Self-service", n:4, badge:"Built-in" },
                    { r:"Auditor", m:1, s:"Read-only all", n:MODULES.length, badge:"Custom" },
                  ].map(r=>(
                    <tr key={r.r} className="border-t border-border hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{r.r} <Badge variant="outline" className="ml-2 text-[10px] bg-muted/50">{r.badge}</Badge></td>
                      <td className="px-4 py-3">{r.m}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.s}</td>
                      <td className="px-4 py-3"><Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">{r.n} modules</Badge></td>
                      <td className="px-4 py-3"><Button variant="ghost" size="sm">Edit</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div><div className="font-semibold">Organization Users</div><p className="text-xs text-muted-foreground">Users of this organization are managed by the Organization Admin.</p></div>
              <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-3 w-3 mr-1"/>Invite User</Button>
            </div>
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>{["User","Email","Role","Status","Last Active"].map(h=><th key={h} className="text-left font-semibold px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody>
                {[
                  { n:"Priya Menon", e:"priya@seereon.io", r:"Organization Admin", s:"Active", l:"2m ago" },
                  { n:"Rohan Kapoor", e:"rohan@seereon.io", r:"HR Manager", s:"Active", l:"14m ago" },
                  { n:"Sana Iqbal", e:"sana@seereon.io", r:"Payroll Officer", s:"Active", l:"1h ago" },
                  { n:"Ankit Verma", e:"ankit@seereon.io", r:"Manager", s:"Active", l:"3h ago" },
                  { n:"Meera Shah", e:"meera@seereon.io", r:"Employee", s:"Invited", l:"—" },
                ].map(u=>(
                  <tr key={u.e} className="border-t border-border hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{u.n}</td>
                    <td className="px-4 py-3 text-muted-foreground">{u.e}</td>
                    <td className="px-4 py-3">{u.r}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className={u.s==="Active"?"bg-primary/10 text-primary border-primary/20":"bg-muted text-muted-foreground border-border"}>{u.s}</Badge></td>
                    <td className="px-4 py-3 text-muted-foreground">{u.l}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><div className="font-semibold flex items-center gap-2"><Plug className="h-4 w-4 text-primary"/>Integrations for this Organization</div>
                <p className="text-xs text-muted-foreground">Enable or disable integrations available to this organization.</p></div>
              <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1"/>Provision new</Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {INTEGRATIONS.slice(0,12).map((i,idx)=>(
                <div key={i.key} className="rounded-xl border border-border p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-emerald text-white shrink-0"><i.icon className="h-5 w-5"/></div>
                    <div className="flex-1 min-w-0"><div className="font-semibold text-sm truncate">{i.name}</div><Badge variant="outline" className="mt-1 text-[10px] bg-muted/50">{i.category}</Badge></div>
                    <Switch defaultChecked={idx<5} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{i.description}</p>
                </div>
              ))}
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="subscription" className="mt-6 space-y-6">
          <Card className="shadow-card"><CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div><div className="font-semibold">Change Plan</div><p className="text-xs text-muted-foreground">Move this organization to a different subscription tier at any time.</p></div>
              <Badge className="bg-primary/10 text-primary border border-primary/20" variant="outline">Current: Enterprise</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {PLANS.map(p=>(
                <div key={p.key} className={`rounded-2xl border p-5 cursor-pointer transition ${p.key==="enterprise"?"border-primary bg-primary/5 shadow-premium":"border-border hover:border-primary/40"}`}>
                  <div className="text-lg font-bold">{p.name}</div>
                  <div className="text-2xl font-bold text-primary mt-2">{p.price}<span className="text-xs text-muted-foreground font-normal">{p.period}</span></div>
                  <ul className="mt-4 space-y-1.5 text-xs">
                    <li className="flex justify-between"><span className="text-muted-foreground">Employees</span><span>{p.limits.employees}</span></li>
                    <li className="flex justify-between"><span className="text-muted-foreground">Storage</span><span>{p.limits.storage}</span></li>
                    <li className="flex justify-between"><span className="text-muted-foreground">Support</span><span>{p.limits.support}</span></li>
                  </ul>
                </div>
              ))}
            </div>
          </CardContent></Card>

          <Card className="shadow-card"><CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><div className="font-semibold flex items-center gap-2"><Boxes className="h-4 w-4 text-primary"/>Customize Enterprise Features</div>
                <p className="text-xs text-muted-foreground">Fine-tune what this organization gets in their subscription.</p></div>
              <Button variant="outline" size="sm"><Plus className="h-3 w-3 mr-1"/>Add-on</Button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              {PLANS[2].features.map(f=>(
                <div key={f.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary"/>{f.label}</div>
                  <Switch defaultChecked={f.enabled} />
                </div>
              ))}
            </div>
          </CardContent></Card>
        </TabsContent>

        {tabs.filter(t => !["overview","modules","roles","users","integrations","subscription"].includes(t)).map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-6">
            <Card className="shadow-card">
              <CardContent className="p-12 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary mb-4">
                  <Building2 className="h-7 w-7" />
                </div>
                <div className="text-lg font-semibold capitalize">{tab.replace(/-/g, " ")}</div>
                <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                  Manage {tab.replace(/-/g, " ")} for this organization with enterprise controls, imports and audit-ready history.
                </p>
                <Button className="mt-6 bg-gradient-emerald text-white capitalize">Add {tab.replace(/-/g, " ")}</Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}