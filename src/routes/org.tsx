import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { OrgSidebar } from "@/components/shell/OrgSidebar";
import { OrgTopbar } from "@/components/shell/OrgTopbar";
import { AIAssistant } from "@/components/shell/AIAssistant";
import { AccessDenied } from "@/components/shell/AccessDenied";
import { canOpenPath, useCurrentUser } from "@/lib/auth-session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/org")({
  component: OrgShell,
});

function OrgShell() {
  const [collapsed, setCollapsed] = useState(false);
  const me = useCurrentUser();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  // Role-based screen guard: admin-portal screens outside the role's scope are blocked.
  const allowed = pathname === "/org" || canOpenPath(me.role, pathname);
  return (
    <div className="min-h-screen bg-background">
      <OrgSidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <div className={cn("transition-all duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]")}>
        <OrgTopbar onMenu={() => setCollapsed((v) => !v)} />
        <main className="p-4 md:p-6 lg:p-8">
          {allowed ? <Outlet /> : <AccessDenied role={me.role} homeTo={me.role === "Employee" ? "/emp/dashboard" : "/org/dashboard"} />}
        </main>
      </div>
      <AIAssistant />
    </div>
  );
}