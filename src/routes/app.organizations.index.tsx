import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Plus, Search, Filter, Download, Upload, MoreHorizontal, Eye, Pencil, PowerOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/app/organizations/")({
  head: () => ({ meta: [{ title: "Organizations — SeerHR" }, { name: "description", content: "Manage every organization onboarded to SeerHR." }] }),
  component: OrgList,
});

const ORGS = [
  { code: "ORG-1042", name: "Seereon Capital", industry: "Financial Services", contact: "Priya Menon", email: "priya@seereon.io", country: "India", plan: "Enterprise", licenses: 850, employees: 812, storage: "82 GB", created: "12 Mar 2024", status: "Active" },
  { code: "ORG-1043", name: "Solvex Manufacturing", industry: "Manufacturing", contact: "Rahul Iyer", email: "rahul@solvex.co", country: "India", plan: "Business", licenses: 320, employees: 298, storage: "34 GB", created: "02 Apr 2024", status: "Active" },
  { code: "ORG-1044", name: "NorthPeak Health", industry: "Healthcare", contact: "Dr. Sana Ali", email: "sana@northpeak.health", country: "UAE", plan: "Enterprise", licenses: 1200, employees: 1102, storage: "156 GB", created: "18 May 2024", status: "Active" },
  { code: "ORG-1045", name: "Kestrel Logistics", industry: "Logistics", contact: "Miguel Santos", email: "m.santos@kestrel.co", country: "Singapore", plan: "Growth", licenses: 120, employees: 108, storage: "12 GB", created: "22 Jun 2024", status: "Trial" },
  { code: "ORG-1046", name: "Lumen Media", industry: "Media", contact: "Elena Rossi", email: "elena@lumen.tv", country: "Italy", plan: "Business", licenses: 240, employees: 210, storage: "48 GB", created: "01 Jul 2024", status: "Active" },
  { code: "ORG-1047", name: "Havenstone Realty", industry: "Real Estate", contact: "Jacob Levine", email: "jl@havenstone.com", country: "USA", plan: "Enterprise", licenses: 640, employees: 604, storage: "72 GB", created: "10 Jul 2024", status: "Suspended" },
  { code: "ORG-1048", name: "Aurora Retail", industry: "Retail", contact: "Sofia Larsen", email: "s.larsen@aurora.se", country: "Sweden", plan: "Growth", licenses: 80, employees: 74, storage: "6 GB", created: "12 Aug 2024", status: "Inactive" },
  { code: "ORG-1049", name: "Meridian Energy", industry: "Energy", contact: "Amara Okafor", email: "a.okafor@meridian.ng", country: "Nigeria", plan: "Enterprise", licenses: 980, employees: 942, storage: "128 GB", created: "20 Aug 2024", status: "Active" },
];

const statusColor: Record<string, string> = {
  Active: "bg-primary/10 text-primary border-primary/20",
  Trial: "bg-gold/15 text-[oklch(0.35_0.08_85)] border-gold/30",
  Suspended: "bg-destructive/10 text-destructive border-destructive/20",
  Inactive: "bg-muted text-muted-foreground border-border",
};

function OrgList() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage every organization onboarded to SeerHR.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm"><Upload className="h-4 w-4" /> Import</Button>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export</Button>
          <Button asChild size="sm" className="bg-gradient-emerald text-white shadow-premium">
            <Link to="/app/organizations/new"><Plus className="h-4 w-4" /> Add Organization</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[
          { l: "Total", v: "1,284", tone: "emerald" },
          { l: "Active", v: "1,156", tone: "emerald" },
          { l: "Trial", v: "84", tone: "gold" },
          { l: "Enterprise", v: "312", tone: "gold" },
        ].map((s) => (
          <Card key={s.l} className="shadow-card">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`grid h-11 w-11 place-items-center rounded-xl ${s.tone === "gold" ? "bg-gold/15 text-gold" : "bg-primary/10 text-primary"}`}>
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
                <div className="text-xl font-bold">{s.v}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="shadow-card">
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-border">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search organization, code, contact…" className="pl-9 h-10" />
          </div>
          <Select><SelectTrigger className="w-[150px] h-10"><SelectValue placeholder="Industry" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Industries</SelectItem><SelectItem value="fs">Financial Services</SelectItem><SelectItem value="mfg">Manufacturing</SelectItem><SelectItem value="hlt">Healthcare</SelectItem></SelectContent>
          </Select>
          <Select><SelectTrigger className="w-[130px] h-10"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="a">Active</SelectItem><SelectItem value="t">Trial</SelectItem><SelectItem value="s">Suspended</SelectItem></SelectContent>
          </Select>
          <Select><SelectTrigger className="w-[130px] h-10"><SelectValue placeholder="Plan" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Plans</SelectItem><SelectItem value="e">Enterprise</SelectItem><SelectItem value="b">Business</SelectItem><SelectItem value="g">Growth</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" size="sm"><Filter className="h-4 w-4" /> More filters</Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left w-8"><Checkbox /></th>
                <th className="px-4 py-3 text-left">Organization</th>
                <th className="px-4 py-3 text-left">Industry</th>
                <th className="px-4 py-3 text-left">Primary Contact</th>
                <th className="px-4 py-3 text-left">Country</th>
                <th className="px-4 py-3 text-left">Plan</th>
                <th className="px-4 py-3 text-right">Licenses</th>
                <th className="px-4 py-3 text-right">Employees</th>
                <th className="px-4 py-3 text-left">Storage</th>
                <th className="px-4 py-3 text-left">Created</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ORGS.map((o) => (
                <tr key={o.code} className="hover:bg-muted/30 transition">
                  <td className="px-4 py-3"><Checkbox /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-emerald text-white text-xs font-bold shrink-0">{o.name[0]}</div>
                      <div className="min-w-0">
                        <Link to="/app/organizations/$id" params={{ id: o.code }} className="font-semibold hover:text-primary block truncate">{o.name}</Link>
                        <div className="text-xs text-muted-foreground">{o.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{o.industry}</td>
                  <td className="px-4 py-3">
                    <div className="whitespace-nowrap">{o.contact}</div>
                    <div className="text-xs text-muted-foreground">{o.email}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{o.country}</td>
                  <td className="px-4 py-3"><Badge variant="outline" className="border-gold/40 text-[oklch(0.35_0.08_85)] bg-gold/10">{o.plan}</Badge></td>
                  <td className="px-4 py-3 text-right font-medium">{o.licenses}</td>
                  <td className="px-4 py-3 text-right font-medium">{o.employees}</td>
                  <td className="px-4 py-3 text-muted-foreground">{o.storage}</td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{o.created}</td>
                  <td className="px-4 py-3"><Badge className={`border ${statusColor[o.status]}`} variant="outline">{o.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link to="/app/organizations/$id" params={{ id: o.code }}><Eye className="h-4 w-4" /> View</Link></DropdownMenuItem>
                        <DropdownMenuItem><Pencil className="h-4 w-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem>Manage Subscription</DropdownMenuItem>
                        <DropdownMenuItem>Impersonate Admin</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive"><PowerOff className="h-4 w-4" /> Deactivate</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between p-4 border-t border-border text-sm">
          <div className="text-muted-foreground">Showing 1 – 8 of 1,284</div>
          <div className="flex gap-1">
            <Button variant="outline" size="sm">Previous</Button>
            <Button size="sm" className="bg-primary text-white">1</Button>
            <Button variant="outline" size="sm">2</Button>
            <Button variant="outline" size="sm">3</Button>
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}