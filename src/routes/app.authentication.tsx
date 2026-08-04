import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Smartphone, ShieldCheck, KeyRound, LifeBuoy, Clock } from "lucide-react";

export const Route = createFileRoute("/app/authentication")({
  head: () => ({ meta: [{ title: "My Security — SeerHR" }, { name: "description", content: "Manage login history, devices, MFA and security questions." }] }),
  component: Security,
});

function Security() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Security</h1>
        <p className="text-sm text-muted-foreground mt-1">Login history, active devices, MFA and recovery codes.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Login History</CardTitle></CardHeader>
          <CardContent className="divide-y divide-border">
            {[
              { d: "Today, 09:42", l: "Mumbai, IN", ip: "103.24.11.5", ok: true },
              { d: "Yesterday, 18:20", l: "Mumbai, IN", ip: "103.24.11.5", ok: true },
              { d: "23 Nov, 14:04", l: "Bengaluru, IN", ip: "49.207.55.12", ok: true },
              { d: "22 Nov, 22:11", l: "Unknown", ip: "185.220.101.4", ok: false },
            ].map((r, i) => (
              <div key={i} className="flex items-center gap-4 py-3 text-sm">
                <div className={`h-2 w-2 rounded-full ${r.ok ? "bg-primary" : "bg-destructive"}`} />
                <div className="flex-1">
                  <div className="font-medium">{r.d}</div>
                  <div className="text-xs text-muted-foreground">{r.l} · {r.ip}</div>
                </div>
                <Badge variant="outline" className={r.ok ? "border-primary/30 text-primary bg-primary/10" : "border-destructive/30 text-destructive bg-destructive/10"}>
                  {r.ok ? "Success" : "Blocked"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Multi-Factor Auth</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="font-semibold text-primary">Enabled</div>
              <div className="text-xs text-muted-foreground mt-1">Authenticator app + SMS backup</div>
            </div>
            <Button variant="outline" className="w-full">Reconfigure MFA</Button>
            <Button variant="outline" className="w-full"><KeyRound className="h-4 w-4" /> View recovery codes</Button>
            <Button variant="outline" className="w-full"><LifeBuoy className="h-4 w-4" /> Security questions</Button>
          </CardContent>
        </Card>

        <Card className="shadow-card lg:col-span-3">
          <CardHeader><CardTitle className="text-base">Active Devices & Sessions</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-3">
            {[
              { i: Monitor, n: "MacBook Pro · Chrome", l: "Mumbai, IN · This device", current: true },
              { i: Smartphone, n: "iPhone 15 · SeerHR App", l: "Mumbai, IN · 2 hours ago" },
              { i: Monitor, n: "Windows · Edge", l: "Bengaluru, IN · 3 days ago" },
            ].map((d, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-border p-4">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted"><d.i className="h-4 w-4" /></div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{d.n}</div>
                  <div className="text-xs text-muted-foreground">{d.l}</div>
                </div>
                {d.current ? <Badge className="bg-primary/10 text-primary border border-primary/20" variant="outline">Current</Badge>
                  : <Button variant="ghost" size="sm" className="text-destructive">Sign out</Button>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}