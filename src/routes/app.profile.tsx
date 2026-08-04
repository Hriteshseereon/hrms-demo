import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, Mail, Phone, ShieldCheck, KeyRound } from "lucide-react";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "My Profile — SeerHR" }, { name: "description", content: "Manage your SeerHR profile, preferences and security." }] }),
  component: Profile,
});

function Profile() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your personal information, preferences and security.</p>
      </div>

      <Card className="shadow-card overflow-hidden">
        <div className="h-24 bg-gradient-emerald" />
        <CardContent className="p-6 -mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="relative">
                <div className="grid h-24 w-24 place-items-center rounded-2xl bg-card border-4 border-card text-2xl font-bold shadow-premium bg-gradient-emerald text-white">AS</div>
                <button className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-gold text-[oklch(0.2_0.02_85)] shadow-premium"><Camera className="h-4 w-4" /></button>
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">Arjun Sharma</h2>
                  <Badge className="bg-primary/10 text-primary border border-primary/20" variant="outline">Super Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground">arjun@seerhr.com · Member since Jan 2024</p>
              </div>
            </div>
            <Button className="bg-gradient-emerald text-white">Save changes</Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="personal">
        <TabsList className="bg-card border border-border rounded-xl p-1 shadow-card">
          {["personal","preferences","security","sessions"].map(t=>(
            <TabsTrigger key={t} value={t} className="capitalize data-[state=active]:bg-gradient-emerald data-[state=active]:text-white">{t}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="personal" className="mt-6">
          <Card className="shadow-card"><CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div><Label className="text-xs">Full Name</Label><Input defaultValue="Arjun Sharma" /></div>
              <div><Label className="text-xs">Display Name</Label><Input defaultValue="Arjun" /></div>
              <div><Label className="text-xs">Email</Label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input defaultValue="arjun@seerhr.com" className="pl-9"/></div></div>
              <div><Label className="text-xs">Phone</Label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><Input defaultValue="+91 98200 12345" className="pl-9"/></div></div>
              <div><Label className="text-xs">Designation</Label><Input defaultValue="Head of Platform" /></div>
              <div><Label className="text-xs">Location</Label><Input defaultValue="Mumbai, India" /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="mt-6">
          <Card className="shadow-card"><CardHeader><CardTitle className="text-base">Preferences</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div><Label className="text-xs">Language</Label>
                <Select defaultValue="en"><SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">हिंदी</SelectItem></SelectContent>
                </Select></div>
              <div><Label className="text-xs">Timezone</Label><Input defaultValue="Asia/Kolkata (UTC+05:30)" /></div>
              <div><Label className="text-xs">Date Format</Label><Input defaultValue="DD/MM/YYYY" /></div>
              <div><Label className="text-xs">Theme</Label>
                <Select defaultValue="light"><SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">System</SelectItem></SelectContent>
                </Select></div>
              <div className="md:col-span-2 space-y-3 pt-2">
                {["Email notifications","Weekly digest","AI daily summary","Product announcements"].map(l=>(
                  <div key={l} className="flex items-center justify-between border-b border-border pb-2"><span className="text-sm">{l}</span><Switch defaultChecked/></div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="shadow-card"><CardHeader><CardTitle className="text-base flex items-center gap-2"><KeyRound className="h-4 w-4"/>Change Password</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label className="text-xs">Current password</Label><Input type="password" /></div>
                <div><Label className="text-xs">New password</Label><Input type="password" /></div>
                <div><Label className="text-xs">Confirm new password</Label><Input type="password" /></div>
                <Button className="bg-gradient-emerald text-white">Update password</Button>
              </CardContent>
            </Card>
            <Card className="shadow-card"><CardHeader><CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4"/>Two-factor Authentication</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-sm">Authenticator App</span><Switch defaultChecked/></div>
                <div className="flex items-center justify-between"><span className="text-sm">SMS backup</span><Switch/></div>
                <div className="flex items-center justify-between"><span className="text-sm">Recovery codes generated</span><Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">10 remaining</Badge></div>
                <Button variant="outline" className="w-full">Regenerate recovery codes</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="mt-6">
          <Card className="shadow-card"><CardContent className="p-0 divide-y divide-border">
            {[
              { d:"MacBook Pro · Chrome", loc:"Mumbai, IN", now:true, when:"Active now" },
              { d:"iPhone 15 · SeerHR iOS", loc:"Mumbai, IN", now:false, when:"2h ago" },
              { d:"Windows · Edge", loc:"Bengaluru, IN", now:false, when:"Yesterday" },
            ].map(s=>(
              <div key={s.d} className="flex items-center justify-between p-4">
                <div><div className="font-medium text-sm">{s.d}</div><div className="text-xs text-muted-foreground">{s.loc} · {s.when}</div></div>
                {s.now ? <Badge className="bg-primary/10 text-primary border border-primary/20" variant="outline">Current</Badge>
                       : <Button variant="outline" size="sm">Sign out</Button>}
              </div>
            ))}
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}