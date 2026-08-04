import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MODULES } from "@/lib/catalog";
import { Search, Plus, Package, Settings as Cog } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "System Settings — SeerHR" }, { name: "description", content: "Configure the modules and features SeerHR offers to organizations." }] }),
  component: SystemSettings,
});

function SystemSettings() {
  const [q, setQ] = useState("");
  const filtered = MODULES.filter(m => m.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">The master catalog of modules, sub-modules and features SeerHR ships to every organization.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Cog className="h-4 w-4 mr-2" />Platform Settings</Button>
          <Button className="bg-gradient-emerald text-white"><Plus className="h-4 w-4 mr-2" />Add Module</Button>
        </div>
      </div>

      <Tabs defaultValue="modules">
        <TabsList className="bg-card border border-border rounded-xl p-1 shadow-card">
          <TabsTrigger value="modules" className="data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">Modules Catalog</TabsTrigger>
          <TabsTrigger value="branding" className="data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">Branding</TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">Security</TabsTrigger>
          <TabsTrigger value="localization" className="data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">Localization</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search modules…" className="pl-9" />
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5"><Package className="h-3 w-3 mr-1" />{MODULES.length} modules</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((m) => (
              <Card key={m.key} className="shadow-card hover:shadow-premium transition">
                <CardHeader className="flex-row items-start gap-3 space-y-0">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-emerald text-white shadow-premium">
                    <m.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-base">{m.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">{m.description}</p>
                  </div>
                  <Switch defaultChecked />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-2">Sub-modules</div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.submodules.map((s) => (
                        <Badge key={s} variant="outline" className="text-xs bg-muted/50">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-2">Permissions</div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.permissions.map((p) => (
                        <Badge key={p} className="bg-primary/10 text-primary border border-primary/20 text-xs" variant="outline">{p}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="branding" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 grid gap-4 md:grid-cols-2">
            <div><div className="text-xs text-muted-foreground mb-1">Platform name</div><Input defaultValue="SeerHR" /></div>
            <div><div className="text-xs text-muted-foreground mb-1">Support email</div><Input defaultValue="support@seerhr.com" /></div>
            <div><div className="text-xs text-muted-foreground mb-1">Primary color</div><Input type="color" defaultValue="#0F6B50" className="h-10" /></div>
            <div><div className="text-xs text-muted-foreground mb-1">Accent (Gold)</div><Input type="color" defaultValue="#C8A951" className="h-10" /></div>
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="security" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 space-y-4">
            {["Enforce MFA for admins","Password rotation every 90 days","IP allowlisting","Session timeout after 30 min"].map(l => (
              <div key={l} className="flex items-center justify-between border-b border-border pb-3"><span className="text-sm">{l}</span><Switch defaultChecked /></div>
            ))}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="localization" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-6 grid gap-4 md:grid-cols-3">
            <div><div className="text-xs text-muted-foreground mb-1">Default timezone</div><Input defaultValue="Asia/Kolkata" /></div>
            <div><div className="text-xs text-muted-foreground mb-1">Default currency</div><Input defaultValue="INR" /></div>
            <div><div className="text-xs text-muted-foreground mb-1">Default language</div><Input defaultValue="English" /></div>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}