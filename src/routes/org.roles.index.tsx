import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Plus, Users, MonitorSmartphone, Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { PermissionMatrixTab } from "@/components/users/PermissionMatrixTab";
import { UserAssignmentTab } from "@/components/users/UserAssignmentTab";
import { BranchAccessTab } from "@/components/users/BranchAccessTab";
import { TemporaryAccessTab } from "@/components/users/TemporaryAccessTab";
import { SubstitutesTab } from "@/components/users/SubstitutesTab";
import { ROLES } from "@/lib/rbac";

export const Route = createFileRoute("/org/roles/")({
  head: () => ({
    meta: [
      { title: "Roles & Permissions — SeerHR" },
      { name: "description", content: "Roles, permission matrix, user assignments, temporary access, substitutes and branch access in one module." },
      { property: "og:title", content: "Roles & Permissions — SeerHR" },
      { property: "og:description", content: "Manage roles, permissions and user access across every branch." },
    ],
  }),
  component: RolesHub,
});

function RolesHub() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" /> Roles &amp; Permissions
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Roles, permissions and user access — all in one module.
          </p>
        </div>
        <Button asChild size="sm" className="bg-gradient-emerald text-white shadow-premium">
          <Link to="/org/roles/new"><Plus className="h-4 w-4" /> Create Role</Link>
        </Button>
      </div>

      <Tabs defaultValue="roles">
        <ScrollTabsList>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="matrix">Permission Matrix</TabsTrigger>
          <TabsTrigger value="assignment">User Assignment</TabsTrigger>
          <TabsTrigger value="temp">Temporary Access</TabsTrigger>
          <TabsTrigger value="subs">Substitute Management</TabsTrigger>
          <TabsTrigger value="branches">Branch Access</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="roles" className="pt-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ROLES.map((r) => (
              <Card key={r.id} className="shadow-card">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.id} · updated {r.updated}</div>
                    </div>
                    <Badge variant="outline" className={r.status === "Active"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"}>{r.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {r.users} users</span>
                    <span className="flex items-center gap-1.5"><MonitorSmartphone className="h-3.5 w-3.5" /> {r.screens} screens</span>
                    <Button asChild variant="ghost" size="sm" className="ml-auto">
                      <Link to="/org/roles/new"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="matrix" className="pt-4"><PermissionMatrixTab /></TabsContent>
        <TabsContent value="assignment" className="pt-4"><UserAssignmentTab /></TabsContent>
        <TabsContent value="temp" className="pt-4"><TemporaryAccessTab /></TabsContent>
        <TabsContent value="subs" className="pt-4"><SubstitutesTab /></TabsContent>
        <TabsContent value="branches" className="pt-4"><BranchAccessTab /></TabsContent>
      </Tabs>
    </div>
  );
}
