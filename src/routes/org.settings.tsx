import { createFileRoute } from "@tanstack/react-router";
import { Settings, Building2, Palette, ShieldCheck, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/org/settings")({
  head: () => ({ meta: [{ title: "Settings — SeerHR" }, { name: "description", content: "Configure your organization's workspace, branding and security." }] }),
  component: OrgSettings,
});

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-border last:border-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-muted-foreground mt-0.5">{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function OrgSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><Settings className="h-6 w-6 text-primary" /> Workspace Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your organization profile, branding, security and preferences.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general"><Building2 className="h-4 w-4" /> Organization</TabsTrigger>
          <TabsTrigger value="brand"><Palette className="h-4 w-4" /> Branding</TabsTrigger>
          <TabsTrigger value="security"><ShieldCheck className="h-4 w-4" /> Security</TabsTrigger>
          <TabsTrigger value="notify"><Bell className="h-4 w-4" /> Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="pt-4">
          <Card className="shadow-card">
            <CardHeader><CardTitle className="text-base">Organization Profile</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5"><Label>Legal Name</Label><Input defaultValue="Seereon Capital Pvt. Ltd." /></div>
              <div className="space-y-1.5"><Label>Display Name</Label><Input defaultValue="Seereon Capital" /></div>
              <div className="space-y-1.5"><Label>Registered Address</Label><Input defaultValue="10th Floor, UB City, Bengaluru" /></div>
              <div className="space-y-1.5"><Label>Country / Timezone</Label><Input defaultValue="India · Asia/Kolkata" /></div>
              <div className="space-y-1.5"><Label>Financial Year Start</Label><Input defaultValue="01 April" /></div>
              <div className="space-y-1.5"><Label>Default Currency</Label><Input defaultValue="INR — Indian Rupee" /></div>
              <div className="md:col-span-2 flex justify-end"><Button className="bg-gradient-emerald text-white">Save changes</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brand" className="pt-4">
          <Card className="shadow-card"><CardHeader><CardTitle className="text-base">Branding</CardTitle></CardHeader><CardContent>
            <Row label="Primary color" hint="Used for buttons and highlights."><Input defaultValue="#0F6B50" className="w-40" /></Row>
            <Row label="Accent color" hint="Used for badges and callouts."><Input defaultValue="#C8A951" className="w-40" /></Row>
            <Row label="Company logo" hint="Recommended 512×512 PNG"><Button variant="outline" size="sm">Upload</Button></Row>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="security" className="pt-4">
          <Card className="shadow-card"><CardHeader><CardTitle className="text-base">Security</CardTitle></CardHeader><CardContent>
            <Row label="Enforce MFA for admins" hint="Two-factor mandatory on every admin login."><Switch defaultChecked /></Row>
            <Row label="Session timeout" hint="Idle time before auto sign-out."><Input defaultValue="30 minutes" className="w-40" /></Row>
            <Row label="IP allow-list" hint="Restrict admin access to trusted networks."><Switch /></Row>
            <Row label="Single Sign-On (SSO)" hint="SAML / OIDC integration with your IdP."><Button variant="outline" size="sm">Configure</Button></Row>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="notify" className="pt-4">
          <Card className="shadow-card"><CardHeader><CardTitle className="text-base">Notification Channels</CardTitle></CardHeader><CardContent>
            <Row label="Email notifications" hint="Send transactional emails via SMTP."><Switch defaultChecked /></Row>
            <Row label="WhatsApp Business" hint="Payslips, OTPs and announcements."><Switch defaultChecked /></Row>
            <Row label="SMS gateway" hint="Fallback OTPs and reminders."><Switch /></Row>
            <Row label="In-app inbox" hint="Bell notifications for every user."><Switch defaultChecked /></Row>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}