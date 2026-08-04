import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { INTEGRATIONS } from "@/lib/catalog";
import { Plus, Search, Plug, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/integrations")({
  head: () => ({ meta: [{ title: "Integrations — SeerHR" }, { name: "description", content: "Marketplace of integrations available to every SeerHR organization." }] }),
  component: IntegrationsPage,
});

const CATEGORIES = ["All","Communication","Payments","Identity","Productivity","AI","Payroll","Storage","HRIS"] as const;

function IntegrationsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const filtered = INTEGRATIONS.filter(i =>
    (cat === "All" || i.category === cat) &&
    i.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations Marketplace</h1>
          <p className="text-sm text-muted-foreground mt-1">Enable integrations centrally, then choose which ones each organization can activate.</p>
        </div>
        <Button className="bg-gradient-emerald text-white shadow-premium"><Plus className="h-4 w-4 mr-2" />Add Integration</Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search integrations…" className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(c => (
              <button key={c} onClick={()=>setCat(c)}
                className={cn("px-3 py-1.5 text-xs font-medium rounded-full border transition",
                  cat===c ? "bg-gradient-emerald text-white border-transparent shadow-premium"
                          : "border-border bg-card hover:border-primary/40")}>
                {c}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(i => (
          <Card key={i.key} className="shadow-card hover:shadow-premium transition group relative overflow-hidden">
            {i.popular && <div className="absolute top-3 right-3 rounded-full bg-gold/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[oklch(0.2_0.02_85)] flex items-center gap-1"><Sparkles className="h-2.5 w-2.5"/>Popular</div>}
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-emerald text-white shadow-premium shrink-0">
                  <i.icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{i.name}</div>
                  <Badge variant="outline" className="mt-1 text-[10px] bg-muted/50">{i.category}</Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3 line-clamp-2 min-h-[32px]">{i.description}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">Configure</Button>
                <Button size="sm" className="flex-1 bg-gradient-emerald text-white"><Plug className="h-3 w-3 mr-1"/>Enable</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}